import json
import os
from typing import Optional

import numpy as np
import pandas as pd
import yfinance as yf

from app.config import settings


class DataService:
    def __init__(self):
        self.cache_file = os.path.join(settings.data_dir, "stock_cache.json")

    def fetch_data(self, force_refresh: bool = False) -> dict:
        if not force_refresh and os.path.exists(self.cache_file):
            with open(self.cache_file, encoding="utf-8") as f:
                return json.load(f)

        ticker = yf.Ticker(settings.ticker)
        df = ticker.history(start=settings.start_date, end=settings.end_date)

        if df.empty:
            raise ValueError(f"No data found for {settings.ticker}")

        df = df.dropna(subset=["Close"])
        df.index = pd.DatetimeIndex(df.index).tz_localize(None)
        df = df.sort_index()

        data = {
            "ticker": settings.ticker,
            "start_date": settings.start_date,
            "end_date": settings.end_date,
            "total_records": len(df),
            "dates": df.index.strftime("%Y-%m-%d").tolist(),
            "open": [round(v, 2) for v in df["Open"].tolist()],
            "high": [round(v, 2) for v in df["High"].tolist()],
            "low": [round(v, 2) for v in df["Low"].tolist()],
            "close": [round(v, 2) for v in df["Close"].tolist()],
            "volume": [int(v) for v in df["Volume"].tolist()],
        }

        os.makedirs(settings.data_dir, exist_ok=True)
        with open(self.cache_file, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False)

        return data

    def get_statistics(self, data: dict) -> dict:
        close = np.array(data["close"])
        return {
            "count": int(len(close)),
            "mean": round(float(np.mean(close)), 2),
            "std": round(float(np.std(close)), 2),
            "min": round(float(np.min(close)), 2),
            "max": round(float(np.max(close)), 2),
            "median": round(float(np.median(close)), 2),
            "q25": round(float(np.percentile(close, 25)), 2),
            "q75": round(float(np.percentile(close, 75)), 2),
            "missing": int(np.sum(np.isnan(close))),
            "start_price": round(float(close[0]), 2),
            "end_price": round(float(close[-1]), 2),
            "price_change_pct": round(
                float((close[-1] - close[0]) / close[0] * 100), 2
            ),
        }

    def is_cached(self) -> bool:
        return os.path.exists(self.cache_file)
