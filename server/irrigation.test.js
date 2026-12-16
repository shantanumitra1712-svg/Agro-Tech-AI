import test from "node:test";
import assert from "node:assert/strict";
import { recommendIrrigation } from "./irrigation.js";

const policy = {
  lowMoisturePercent: 30,
  adequateMoisturePercent: 55,
  highRainProbabilityPercent: 60,
  waterloggingMoisturePercent: 85,
};

function input(overrides = {}) {
  return {
    crop: "Tomato",
    growthStage: "Flowering",
    location: "Demo field",
    soilMoisture: 45,
    rainProbability: 10,
    ...overrides,
  };
}

test("asks for field moisture instead of guessing when it is missing", () => {
  const result = recommendIrrigation(input({ soilMoisture: "" }), policy);
  assert.equal(result.status, "check");
  assert.match(result.recommendation, /No soil-moisture value/);
  assert.equal(result.soilMoisture.source, "not provided");
});

test("advises waiting when forecast rain probability is high", () => {
  const result = recommendIrrigation(input({ rainProbability: 75 }), policy);
  assert.equal(result.status, "wait");
  assert.match(result.recommendation, /forecast rain/);
});

test("advises waiting when the entered moisture is adequate", () => {
  const result = recommendIrrigation(input({ soilMoisture: 62 }), policy);
  assert.equal(result.status, "wait");
  assert.match(result.recommendation, /configurable reference range/);
});

test("suggests checking irrigation needs when entered moisture is low", () => {
  const result = recommendIrrigation(input({ soilMoisture: 20 }), policy);
  assert.equal(result.status, "consider");
  assert.match(result.recommendation, /Consider checking/);
});

test("flags potential waterlogging when moisture and rain are both high", () => {
  const result = recommendIrrigation(input({ soilMoisture: 90, rainProbability: 45 }), policy);
  assert.equal(result.status, "avoid");
  assert.match(result.recommendation, /drainage/);
});

test("rejects out-of-range moisture values", () => {
  assert.throws(() => recommendIrrigation(input({ soilMoisture: 101 }), policy), /0 to 100/);
});
