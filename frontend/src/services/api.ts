import axios from 'axios'
import type {
  Forecast2026,
  PreprocessInfo,
  StockResponse,
  TrainConfig,
  TrainResult,
  EpochProgress,
  SSEMessage,
} from '@/types'

const http = axios.create({ baseURL: '/api', timeout: 30_000 })

export const stockApi = {
  getData: (refresh = false) =>
    http.get<StockResponse>('/stock/data', { params: { refresh } }).then((r) => r.data),
  getStatus: () =>
    http.get<{ cached: boolean }>('/stock/status').then((r) => r.data),
}

export const modelApi = {
  preprocess: (time_step: number, train_ratio: number) =>
    http
      .post<PreprocessInfo>('/model/preprocess', { time_step, train_ratio })
      .then((r) => r.data),

  getResults: () =>
    http.get<TrainResult>('/model/results').then((r) => r.data),

  /**
   * Start training via SSE. Returns a cleanup function.
   * onEpoch: called per epoch, onDone: called when training finishes,
   * onError: called on errors.
   */
  startTraining: (
    config: TrainConfig,
    callbacks: {
      onEpoch: (p: EpochProgress) => void
      onDone: (r: TrainResult) => void
      onError: (msg: string) => void
    }
  ): (() => void) => {
    const params = new URLSearchParams()
    Object.entries(config).forEach(([k, v]) => params.set(k, String(v)))

    // SSE requires a GET or POST via fetch; we POST then consume the stream
    const controller = new AbortController()

    fetch('/api/model/train/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          const txt = await res.text()
          callbacks.onError(txt)
          return
        }
        const reader = res.body!.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const parts = buffer.split('\n\n')
          buffer = parts.pop() ?? ''

          for (const part of parts) {
            const line = part.replace(/^data: /, '').trim()
            if (!line) continue
            try {
              const msg: SSEMessage = JSON.parse(line)
              if (msg.type === 'epoch') callbacks.onEpoch(msg as EpochProgress)
              else if (msg.type === 'done') callbacks.onDone(msg as TrainResult)
              else if (msg.type === 'error')
                callbacks.onError((msg as { type: 'error'; message: string }).message)
            } catch {
              // malformed chunk – ignore
            }
          }
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') callbacks.onError(String(err))
      })

    return () => controller.abort()
  },

  reset: () => http.delete('/model/reset').then((r) => r.data),
}

export const forecastApi = {
  get2026: () =>
    http.get<Forecast2026>('/model/forecast/2026').then((r) => r.data),

  regenerate: () =>
    http.post<Forecast2026>('/model/forecast/2026/regenerate').then((r) => r.data),
}
