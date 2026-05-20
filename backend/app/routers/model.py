from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.services.data_service import DataService
from app.services.lstm_service import LSTMService

router = APIRouter()
_data_svc = DataService()
_lstm_svc = LSTMService()


class PreprocessRequest(BaseModel):
    time_step: int = Field(default=60, ge=10, le=120)
    train_ratio: float = Field(default=0.8, ge=0.5, le=0.95)


class TrainRequest(BaseModel):
    time_step: int = Field(default=60, ge=10, le=120)
    train_ratio: float = Field(default=0.8, ge=0.5, le=0.95)
    lstm_units: int = Field(default=50, ge=16, le=256)
    dense_units: int = Field(default=25, ge=8, le=128)
    epochs: int = Field(default=50, ge=5, le=200)
    batch_size: int = Field(default=32, ge=8, le=128)
    learning_rate: float = Field(default=0.001, ge=0.0001, le=0.01)


@router.post("/preprocess")
def preprocess(req: PreprocessRequest):
    try:
        raw = _data_svc.fetch_data()
        processed = _lstm_svc.preprocess(
            raw["close"], time_step=req.time_step, train_ratio=req.train_ratio
        )
        # Remove heavy array data from response – client only needs metadata
        return {
            "time_step": processed["time_step"],
            "total_sequences": processed["total_sequences"],
            "train_size": processed["train_size"],
            "test_size": processed["test_size"],
            "split_idx": processed["split_idx"],
            "scaler_params": processed["scaler_params"],
            "normalized_preview": processed["normalized_preview"],
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.post("/train/stream")
def train_stream(req: TrainRequest):
    try:
        raw = _data_svc.fetch_data()
        processed = _lstm_svc.preprocess(
            raw["close"], time_step=req.time_step, train_ratio=req.train_ratio
        )
        config = {
            "lstm_units": req.lstm_units,
            "dense_units": req.dense_units,
            "epochs": req.epochs,
            "batch_size": req.batch_size,
            "learning_rate": req.learning_rate,
        }
        return StreamingResponse(
            _lstm_svc.train_stream(processed, config),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "X-Accel-Buffering": "no",
                "Connection": "keep-alive",
            },
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/results")
def get_results():
    results = _lstm_svc.load_results()
    if not results:
        raise HTTPException(status_code=404, detail="No results found. Train the model first.")
    return results


@router.get("/forecast/2026")
def get_forecast_2026():
    forecast = _lstm_svc.get_forecast_2026()
    if not forecast:
        raise HTTPException(
            status_code=404,
            detail="Prediksi 2026 belum tersedia. Latih model terlebih dahulu.",
        )
    return forecast


@router.post("/forecast/2026/regenerate")
def regenerate_forecast_2026():
    try:
        forecast = _lstm_svc.regenerate_forecast()
        return forecast
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.delete("/reset")
def reset_model():
    """Delete all saved artifacts (model, results, forecast) so the user can retrain."""
    _lstm_svc.reset_all()
    return {"message": "Reset berhasil. Silakan latih ulang model."}
