import { create } from 'zustand'
import type {
  EpochProgress,
  Forecast2026,
  PreprocessInfo,
  StockData,
  StockStatistics,
  TrainConfig,
  TrainResult,
} from '@/types'

// Re-export default config from types for convenience
export { DEFAULT_TRAIN_CONFIG } from '@/types'

interface AppStore {
  // Stock data
  stockData: StockData | null
  statistics: StockStatistics | null
  isLoadingStock: boolean
  stockError: string | null
  setStockData: (data: StockData, stats: StockStatistics) => void
  setLoadingStock: (v: boolean) => void
  setStockError: (e: string | null) => void

  // Preprocessing
  preprocessInfo: PreprocessInfo | null
  setPreprocessInfo: (info: PreprocessInfo) => void

  // Training config
  trainConfig: TrainConfig
  setTrainConfig: (config: Partial<TrainConfig>) => void

  // Training state
  isTraining: boolean
  trainingProgress: EpochProgress[]
  trainResult: TrainResult | null
  trainingError: string | null
  setIsTraining: (v: boolean) => void
  addEpochProgress: (p: EpochProgress) => void
  setTrainResult: (r: TrainResult) => void
  setTrainingError: (e: string | null) => void
  resetTraining: () => void

  // Forecast 2026
  forecast2026: Forecast2026 | null
  isForecastLoading: boolean
  forecastError: string | null
  setForecast2026: (data: Forecast2026 | null) => void
  setForecastLoading: (v: boolean) => void
  setForecastError: (e: string | null) => void

  // UI
  activePage: string
  setActivePage: (page: string) => void
}

const DEFAULT_CONFIG: TrainConfig = {
  time_step: 60,
  train_ratio: 0.8,
  lstm_units: 50,
  dense_units: 25,
  epochs: 50,
  batch_size: 32,
  learning_rate: 0.001,
}

export const useStore = create<AppStore>((set) => ({
  stockData: null,
  statistics: null,
  isLoadingStock: false,
  stockError: null,
  setStockData: (data, stats) => set({ stockData: data, statistics: stats, stockError: null }),
  setLoadingStock: (v) => set({ isLoadingStock: v }),
  setStockError: (e) => set({ stockError: e, isLoadingStock: false }),

  preprocessInfo: null,
  setPreprocessInfo: (info) => set({ preprocessInfo: info }),

  trainConfig: DEFAULT_CONFIG,
  setTrainConfig: (config) =>
    set((s) => ({ trainConfig: { ...s.trainConfig, ...config } })),

  isTraining: false,
  trainingProgress: [],
  trainResult: null,
  trainingError: null,
  setIsTraining: (v) => set({ isTraining: v }),
  addEpochProgress: (p) =>
    set((s) => ({ trainingProgress: [...s.trainingProgress, p] })),
  setTrainResult: (r) => set({ trainResult: r, isTraining: false }),
  setTrainingError: (e) => set({ trainingError: e, isTraining: false }),
  resetTraining: () =>
    set({ trainingProgress: [], trainResult: null, trainingError: null }),

  forecast2026: null,
  isForecastLoading: false,
  forecastError: null,
  setForecast2026: (data) => set({ forecast2026: data, isForecastLoading: false, forecastError: null }),
  setForecastLoading: (v) => set({ isForecastLoading: v }),
  setForecastError: (e) => set({ forecastError: e, isForecastLoading: false }),

  activePage: 'home',
  setActivePage: (page) => set({ activePage: page }),
}))
