import os

from fastapi import FastAPI, File, HTTPException, UploadFile

app = FastAPI(title="Agrotech AI disease detection", version="0.1.0")
model_path = os.getenv("DISEASE_MODEL_PATH", "")


@app.get("/health")
def health():
    model_available = bool(model_path and os.path.isfile(model_path))
    return {
        "service": "agrotech-disease-detection",
        "configured": model_available,
        "message": "A trained model is required before predictions are available.",
    }


@app.post("/predict")
async def predict(image: UploadFile = File(...)):
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=415, detail="Upload an image file.")
    if not model_path or not os.path.isfile(model_path):
        raise HTTPException(
            status_code=503,
            detail="Disease detection is not configured: no trained model weights are available. No prediction was made.",
        )
    raise HTTPException(
        status_code=503,
        detail="Model weights were found, but a compatible inference implementation is not configured. No prediction was made.",
    )
