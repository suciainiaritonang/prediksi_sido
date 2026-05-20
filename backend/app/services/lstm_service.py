import json
import os
import queue
import threading
from typing import Generator

import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler

from app.config import settings

MODEL_PATH = os.path.join(settings.models_dir, "lstm_model.keras")
FORECAST_FILE = os.path.join(settings.data_dir, "forecast_2026.json")


class LSTMService:
    def __init__(self):
        self.results_file = os.path.join(settings.data_dir, "model_results.json")

    # ------------------------------------------------------------------ #
    #  Preprocessing                                                       #
    # ------------------------------------------------------------------ #

    def preprocess(
        self, close_prices: list, time_step: int = 60, train_ratio: float = 0.8
    ) -> dict:
        data = np.array(close_prices, dtype=np.float32)

        scaler = MinMaxScaler(feature_range=(0, 1))
        scaled = scaler.fit_transform(data.reshape(-1, 1)).flatten()

        X, y = [], []
        for i in range(time_step, len(scaled)):
            X.append(scaled[i - time_step : i].tolist())
            y.append(float(scaled[i]))

        X = np.array(X, dtype=np.float32)
        y = np.array(y, dtype=np.float32)

        split = int(len(X) * train_ratio)
        X_train, X_test = X[:split], X[split:]
        y_train, y_test = y[:split], y[split:]

        scaler_params = {
            "min_": float(scaler.data_min_[0]),
            "max_": float(scaler.data_max_[0]),
            "scale_": float(scaler.scale_[0]),
            "min_val": float(scaler.min_[0]),
        }

        return {
            "X_train": X_train.tolist(),
            "y_train": y_train.tolist(),
            "X_test": X_test.tolist(),
            "y_test": y_test.tolist(),
            "split_idx": split + time_step,
            "scaler_params": scaler_params,
            "train_size": int(len(X_train)),
            "test_size": int(len(X_test)),
            "time_step": time_step,
            "total_sequences": int(len(X)),
            "normalized_preview": scaled[:10].tolist(),
            # keep full normalized series so forecast can use last N values
            "scaled_full": scaled.tolist(),
        }

    def _rebuild_scaler(self, scaler_params: dict) -> MinMaxScaler:
        scaler = MinMaxScaler(feature_range=(0, 1))
        scaler.data_min_ = np.array([scaler_params["min_"]])
        scaler.data_max_ = np.array([scaler_params["max_"]])
        scaler.scale_ = np.array([scaler_params["scale_"]])
        scaler.min_ = np.array([scaler_params["min_val"]])
        scaler.data_range_ = scaler.data_max_ - scaler.data_min_
        scaler.n_features_in_ = 1
        scaler.n_samples_seen_ = 1
        return scaler

    # ------------------------------------------------------------------ #
    #  Training — SSE stream                                               #
    # ------------------------------------------------------------------ #

    def train_stream(
        self, processed: dict, config: dict
    ) -> Generator[str, None, None]:
        """
        Yields SSE-formatted strings during training.
        Saves the trained model to disk for later forecast use.
        """
        from tensorflow.keras.callbacks import Callback
        from tensorflow.keras.layers import LSTM, Dense, Dropout
        from tensorflow.keras.models import Sequential
        from tensorflow.keras.optimizers import Adam

        time_step = processed["time_step"]
        X_train = np.array(processed["X_train"], dtype=np.float32).reshape(
            -1, time_step, 1
        )
        y_train = np.array(processed["y_train"], dtype=np.float32)

        progress_q: queue.Queue = queue.Queue()

        model = Sequential(
            [
                LSTM(config["lstm_units"], return_sequences=True, input_shape=(time_step, 1)),
                Dropout(0.2),
                LSTM(max(config["lstm_units"] // 2, 8), return_sequences=False),
                Dropout(0.2),
                Dense(config["dense_units"], activation="relu"),
                Dense(1),
            ]
        )
        model.compile(
            optimizer=Adam(learning_rate=config["learning_rate"]),
            loss="mse",
            metrics=["mae"],
        )

        summary_lines: list[str] = []
        model.summary(print_fn=lambda x: summary_lines.append(x))

        class ProgressCallback(Callback):
            def on_epoch_end(self, epoch, logs=None):
                progress_q.put(
                    {
                        "type": "epoch",
                        "epoch": epoch + 1,
                        "total_epochs": config["epochs"],
                        "loss": round(float(logs.get("loss", 0)), 6),
                        "val_loss": round(float(logs.get("val_loss", 0)), 6),
                        "mae": round(float(logs.get("mae", 0)), 6),
                    }
                )

        def _train():
            try:
                history = model.fit(
                    X_train, y_train,
                    epochs=config["epochs"],
                    batch_size=config["batch_size"],
                    validation_split=0.1,
                    shuffle=False,
                    callbacks=[ProgressCallback()],
                    verbose=0,
                )

                # Evaluate on test set
                X_test = np.array(processed["X_test"], dtype=np.float32).reshape(-1, time_step, 1)
                y_test = np.array(processed["y_test"], dtype=np.float32)

                scaler = self._rebuild_scaler(processed["scaler_params"])
                y_pred_scaled = model.predict(X_test, verbose=0).flatten()
                y_pred = scaler.inverse_transform(y_pred_scaled.reshape(-1, 1)).flatten()
                y_actual = scaler.inverse_transform(y_test.reshape(-1, 1)).flatten()

                rmse = float(np.sqrt(np.mean((y_actual - y_pred) ** 2)))
                mape = float(np.mean(np.abs((y_actual - y_pred) / y_actual)) * 100)

                # Save model to disk for forecast reuse
                os.makedirs(settings.models_dir, exist_ok=True)
                model.save(MODEL_PATH)

                results = {
                    "type": "done",
                    "y_actual": y_actual.round(2).tolist(),
                    "y_predicted": y_pred.round(2).tolist(),
                    "rmse": round(rmse, 4),
                    "mape": round(mape, 4),
                    "mape_interpretation": self._interpret_mape(mape),
                    "loss_history": [round(float(v), 6) for v in history.history["loss"]],
                    "val_loss_history": [round(float(v), 6) for v in history.history["val_loss"]],
                    "config": config,
                    "model_summary": "\n".join(summary_lines),
                    "train_size": processed["train_size"],
                    "test_size": processed["test_size"],
                    "time_step": time_step,
                    "split_idx": processed["split_idx"],
                    "scaler_params": processed["scaler_params"],
                    "last_sequence": processed["scaled_full"][-time_step:],
                }

                os.makedirs(settings.data_dir, exist_ok=True)
                with open(self.results_file, "w", encoding="utf-8") as f:
                    json.dump(results, f, ensure_ascii=False)

                # Auto-generate 2026 forecast immediately after training
                self._generate_forecast_2026(model, results)

                progress_q.put(results)
            except Exception as exc:
                progress_q.put({"type": "error", "message": str(exc)})

        thread = threading.Thread(target=_train, daemon=True)
        thread.start()

        while True:
            try:
                item = progress_q.get(timeout=60)
                yield f"data: {json.dumps(item)}\n\n"
                if item.get("type") in ("done", "error"):
                    break
            except queue.Empty:
                yield 'data: {"type":"ping"}\n\n'

        thread.join(timeout=5)

    # ------------------------------------------------------------------ #
    #  2026 Recursive Forecast                                             #
    # ------------------------------------------------------------------ #

    def _generate_forecast_2026(self, model, results: dict) -> dict:
        """
        Recursively predict SIDO.JK closing prices for all trading days in 2026.
        Uses the last `time_step` known closing prices as the seed window.
        """
        time_step = results["time_step"]
        scaler = self._rebuild_scaler(results["scaler_params"])

        # Seed: last known normalized prices (end of 2025)
        seed = np.array(results["last_sequence"], dtype=np.float32)
        current_seq = seed.copy()

        # Generate IDX trading days for 2026 (Mon–Fri, approximate)
        trading_days = pd.bdate_range("2026-01-01", "2026-12-31").strftime("%Y-%m-%d").tolist()
        n_days = len(trading_days)

        normalized_preds: list[float] = []
        for _ in range(n_days):
            x_input = current_seq.reshape(1, time_step, 1)
            pred_norm = float(model.predict(x_input, verbose=0)[0][0])
            normalized_preds.append(pred_norm)
            # Shift window: drop oldest, append new prediction
            current_seq = np.append(current_seq[1:], pred_norm).astype(np.float32)

        # Denormalize
        prices = scaler.inverse_transform(
            np.array(normalized_preds, dtype=np.float32).reshape(-1, 1)
        ).flatten()

        # Simple confidence band: ±MAPE% of predicted price
        mape_pct = results["mape"] / 100.0
        upper = (prices * (1 + mape_pct)).round(2).tolist()
        lower = (prices * (1 - mape_pct)).round(2).tolist()

        forecast = {
            "dates": trading_days,
            "prices": prices.round(2).tolist(),
            "upper_band": upper,
            "lower_band": lower,
            "n_days": n_days,
            "seed_date": "2025-12-31",
            "mape_used": results["mape"],
            "rmse": results["rmse"],
            "config": results["config"],
        }

        with open(FORECAST_FILE, "w", encoding="utf-8") as f:
            json.dump(forecast, f, ensure_ascii=False)

        return forecast

    def get_forecast_2026(self) -> dict | None:
        if os.path.exists(FORECAST_FILE):
            with open(FORECAST_FILE, encoding="utf-8") as f:
                return json.load(f)
        return None

    def regenerate_forecast(self) -> dict:
        """Reload saved model and rerun forecast without retraining."""
        from tensorflow.keras.models import load_model

        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError("Model belum dilatih. Jalankan pelatihan terlebih dahulu.")

        results = self.load_results()
        if not results:
            raise ValueError("Hasil pelatihan tidak ditemukan.")

        model = load_model(MODEL_PATH)
        return self._generate_forecast_2026(model, results)

    # ------------------------------------------------------------------ #
    #  Persistence helpers                                                 #
    # ------------------------------------------------------------------ #

    def load_results(self) -> dict | None:
        if os.path.exists(self.results_file):
            with open(self.results_file, encoding="utf-8") as f:
                return json.load(f)
        return None

    def reset_all(self):
        """Delete saved results, forecast, and model so user can retrain."""
        for path in [self.results_file, FORECAST_FILE, MODEL_PATH]:
            if os.path.exists(path):
                os.remove(path)

    @staticmethod
    def _interpret_mape(mape: float) -> str:
        if mape < 10:
            return "Sangat Baik (Highly Accurate)"
        if mape < 20:
            return "Baik (Good)"
        if mape < 50:
            return "Cukup (Reasonable)"
        return "Kurang Baik (Inaccurate)"
