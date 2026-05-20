from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    app_name: str = "SIDO LSTM API"
    version: str = "1.0.0"
    ticker: str = "SIDO.JK"
    start_date: str = "2020-01-01"
    end_date: str = "2025-12-31"
    data_dir: str = "data"
    models_dir: str = "saved_models"
    cors_origins: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ]

    class Config:
        env_file = ".env"


settings = Settings()
