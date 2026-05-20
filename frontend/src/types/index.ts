export interface StockData {
  ticker: string
  start_date: string
  end_date: string
  total_records: number
  dates: string[]
  open: number[]
  high: number[]
  low: number[]
  close: number[]
  volume: number[]
}

export interface StockStatistics {
  count: number
  mean: number
  std: number
  min: number
  max: number
  median: number
  q25: number
  q75: number
  missing: number
  start_price: number
  end_price: number
  price_change_pct: number
}

export interface StockResponse {
  data: StockData
  statistics: StockStatistics
}

export interface PreprocessInfo {
  time_step: number
  total_sequences: number
  train_size: number
  test_size: number
  split_idx: number
  scaler_params: {
    min_: number
    max_: number
    scale_: number
    min_val: number
  }
  normalized_preview: number[]
}

export interface TrainConfig {
  time_step: number
  train_ratio: number
  lstm_units: number
  dense_units: number
  epochs: number
  batch_size: number
  learning_rate: number
}

export interface EpochProgress {
  type: 'epoch'
  epoch: number
  total_epochs: number
  loss: number
  val_loss: number
  mae: number
}

export interface TrainResult {
  type: 'done'
  y_actual: number[]
  y_predicted: number[]
  rmse: number
  mape: number
  mape_interpretation: string
  loss_history: number[]
  val_loss_history: number[]
  config: TrainConfig
  model_summary: string
  train_size: number
  test_size: number
  time_step: number
  split_idx: number
}

export type SSEMessage = EpochProgress | TrainResult | { type: 'ping' } | { type: 'error'; message: string }

export interface Forecast2026 {
  dates: string[]
  prices: number[]
  upper_band: number[]
  lower_band: number[]
  n_days: number
  seed_date: string
  mape_used: number
  rmse: number
  config: TrainConfig
}

export type PipelineStepStatus = 'idle' | 'running' | 'done' | 'error'

export interface PipelineStep {
  id: number
  label: string
  description: string
  status: PipelineStepStatus
}

export const DEFAULT_TRAIN_CONFIG: TrainConfig = {
  time_step: 60,
  train_ratio: 0.8,
  lstm_units: 50,
  dense_units: 25,
  epochs: 50,
  batch_size: 32,
  learning_rate: 0.001,
}
