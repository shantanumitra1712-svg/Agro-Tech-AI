const DEFAULT_POLICY = {
  lowMoisturePercent: 30,
  adequateMoisturePercent: 55,
  highRainProbabilityPercent: 60,
  waterloggingMoisturePercent: 85,
};

function getPolicy() {
  const readPercent = (name, fallback) => {
    const raw = process.env[name];
    if (raw === undefined || raw.trim() === "") return fallback;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      throw new Error(`${name} must be a percentage from 0 to 100.`);
    }
    return value;
  };
  const policy = {
    lowMoisturePercent: readPercent("IRRIGATION_LOW_MOISTURE_PERCENT", DEFAULT_POLICY.lowMoisturePercent),
    adequateMoisturePercent: readPercent("IRRIGATION_ADEQUATE_MOISTURE_PERCENT", DEFAULT_POLICY.adequateMoisturePercent),
    highRainProbabilityPercent: readPercent("IRRIGATION_HIGH_RAIN_PERCENT", DEFAULT_POLICY.highRainProbabilityPercent),
    waterloggingMoisturePercent: readPercent("IRRIGATION_WATERLOGGING_MOISTURE_PERCENT", DEFAULT_POLICY.waterloggingMoisturePercent),
  };
  if (policy.lowMoisturePercent >= policy.adequateMoisturePercent ||
      policy.waterloggingMoisturePercent < policy.adequateMoisturePercent) {
    throw new Error("Irrigation moisture thresholds are inconsistent. Low must be below adequate, and waterlogging must be at least adequate.");
  }
  return policy;
}

function validateInput(input) {
  if (!input || typeof input !== "object") return "Provide irrigation details.";
  if (!String(input.crop || "").trim()) return "Select or enter a crop.";
  if (!String(input.growthStage || "").trim()) return "Select the crop growth stage.";
  if (!String(input.location || "").trim()) return "Enter the field location.";
  if (input.soilMoisture !== "" && input.soilMoisture !== null && input.soilMoisture !== undefined) {
    const moisture = Number(input.soilMoisture);
    if (!Number.isFinite(moisture) || moisture < 0 || moisture > 100) {
      return "Soil moisture must be a percentage from 0 to 100.";
    }
  }
  if (input.rainProbability !== null && input.rainProbability !== undefined) {
    const probability = Number(input.rainProbability);
    if (!Number.isFinite(probability) || probability < 0 || probability > 100) {
      return "Rain probability must be a percentage from 0 to 100.";
    }
  }
  return null;
}

function recommendIrrigation(input, policy = getPolicy()) {
  const error = validateInput(input);
  if (error) {
    const validationError = new Error(error);
    validationError.status = 400;
    throw validationError;
  }

  const moisture = input.soilMoisture === "" || input.soilMoisture === null || input.soilMoisture === undefined
    ? null
    : Number(input.soilMoisture);
  const rain = input.rainProbability === null || input.rainProbability === undefined
    ? null
    : Number(input.rainProbability);
  const factors = [
    `Crop: ${input.crop}; growth stage: ${input.growthStage}.`,
    `Field location: ${input.location}.`,
    `Soil moisture: ${moisture === null ? "not provided" : `${moisture}% (manual farmer input)`}.`,
    `Forecast rain probability: ${rain === null ? "unavailable" : `${rain}%`}.`,
  ];
  if (input.soilType) factors.push(`Soil type: ${input.soilType}.`);
  if (input.irrigationMethod) factors.push(`Irrigation method: ${input.irrigationMethod}.`);

  let status = "check";
  let recommendation = "Check the field and local forecast before deciding. Moisture or forecast information is incomplete.";

  if (moisture !== null && moisture >= policy.waterloggingMoisturePercent && rain !== null && rain >= 40) {
    status = "avoid";
    recommendation = "Avoid adding water for now. The entered moisture is very high and rain is possible; check drainage and verify the reading at several spots.";
  } else if (rain !== null && rain >= policy.highRainProbabilityPercent) {
    status = "wait";
    recommendation = "Consider waiting and reassessing after the forecast rain. Check the crop and field first, especially if the soil drains quickly.";
  } else if (moisture === null) {
    status = "check";
    recommendation = "No soil-moisture value was provided. Check soil moisture in the root zone before deciding; this tool will not infer a sensor reading.";
  } else if (moisture >= policy.adequateMoisturePercent) {
    status = "wait";
    recommendation = "The entered moisture is above this prototype's configurable reference range. Recheck the root zone and crop needs before irrigating.";
  } else if (moisture <= policy.lowMoisturePercent) {
    status = "consider";
    recommendation = "The entered moisture is below this prototype's configurable reference range. Consider checking whether irrigation is needed for this crop, stage, and soil.";
  } else {
    status = "check";
    recommendation = "The entered moisture falls between this prototype's reference ranges. Recheck the field and consider crop stage and soil type.";
  }

  return {
    status,
    recommendation,
    factors,
    soilMoisture: { value: moisture, source: moisture === null ? "not provided" : "manual farmer input; no sensor connected" },
    disclaimer: "Prototype decision support only, not an irrigation prescription. Soil-moisture needs vary by crop, growth stage, soil, weather, and field conditions. Verify locally before acting.",
  };
}

export { recommendIrrigation, validateInput, DEFAULT_POLICY };
