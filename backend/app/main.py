from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import model, stock

app = FastAPI(
    title=settings.app_name,
    version=settings.version,
    description="REST API untuk prediksi harga saham SIDO.JK menggunakan LSTM",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(stock.router, prefix="/api/stock", tags=["Stock Data"])
app.include_router(model.router, prefix="/api/model", tags=["LSTM Model"])


@app.get("/api/health", tags=["Health"])
def health_check():
    return {"status": "ok", "app": settings.app_name, "version": settings.version}
