import { useEffect, useState } from 'react'
import { AlertCircle, BarChart2, CalendarDays, RefreshCw, RotateCcw } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { modelApi } from '@/services/api'
import { useStore } from '@/store'
import type { TrainResult } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PredictionChart } from '@/components/charts/PredictionChart'
import { LossChart } from '@/components/charts/LossChart'
import { formatIDR, formatNumber, getMapeLabel } from '@/lib/utils'

export function Results() {
  const navigate = useNavigate()
  const { stockData, trainResult, setTrainResult, setForecast2026 } = useStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isResetting, setIsResetting] = useState(false)

  const loadSaved = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await modelApi.getResults()
      setTrainResult(res)
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? String(err))
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async () => {
    setIsResetting(true)
    try {
      await modelApi.reset()
      setTrainResult({ type: 'done', y_actual: [], y_predicted: [], rmse: 0, mape: 0, mape_interpretation: '', loss_history: [], val_loss_history: [], config: { time_step: 60, train_ratio: 0.8, lstm_units: 50, dense_units: 25, epochs: 50, batch_size: 32, learning_rate: 0.001 }, model_summary: '', train_size: 0, test_size: 0, time_step: 60, split_idx: 0 })
      setForecast2026(null)
      navigate('/pipeline')
    } catch {
      setIsResetting(false)
    }
  }

  useEffect(() => {
    if (!trainResult) loadSaved()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground">Memuat hasil…</p>
      </div>
    )
  }

  if (!trainResult) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
          <BarChart2 className="w-6 h-6 text-muted-foreground" />
        </div>
        <div className="text-center max-w-sm">
          <p className="text-sm font-medium">Model belum dilatih</p>
          <p className="text-xs text-muted-foreground mt-1">
            Jalankan pipeline lengkap terlebih dahulu untuk melihat hasil prediksi.
          </p>
          {error && <p className="text-xs text-amber-400 mt-2">{error}</p>}
        </div>
        <div className="flex gap-2">
          <Link to="/pipeline">
            <Button size="sm">Ke Pipeline →</Button>
          </Link>
          <Button variant="outline" size="sm" onClick={loadSaved}>
            <RefreshCw className="w-3.5 h-3.5" /> Coba Muat Lagi
          </Button>
        </div>
      </div>
    )
  }

  const r = trainResult
  const mapeInfo = getMapeLabel(r.mape)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Hasil Prediksi LSTM</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Evaluasi model pada data pengujian 20% · SIDO.JK
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Link to="/forecast">
            <Button variant="outline" size="sm">
              <CalendarDays className="w-3.5 h-3.5" /> Prediksi 2026
            </Button>
          </Link>
          <Button variant="outline" size="sm" onClick={loadSaved} loading={loading}>
            <RefreshCw className="w-3.5 h-3.5" /> Muat Ulang
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            disabled={isResetting}
            className="border-rose-500/40 text-rose-400 hover:bg-rose-500/10"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isResetting ? 'Mereset…' : 'Latih Ulang'}
          </Button>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid sm:grid-cols-4 gap-4">
        <Card className="border-blue-500/30 glow-blue">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs text-muted-foreground">RMSE</p>
            <p className="text-3xl font-bold font-mono text-blue-400 mt-1">{r.rmse.toFixed(2)}</p>
            <p className="text-[11px] text-muted-foreground mt-1">Root Mean Square Error (IDR)</p>
          </CardContent>
        </Card>

        <Card className={`${mapeInfo.bg.replace('/10', '/20')} border-0`} style={{ border: '1px solid' }}>
          <CardContent className="pt-5 pb-4">
            <p className="text-xs text-muted-foreground">MAPE</p>
            <p className={`text-3xl font-bold font-mono mt-1 ${mapeInfo.color}`}>{r.mape.toFixed(2)}%</p>
            <Badge className={`mt-2 ${mapeInfo.bg} ${mapeInfo.color} border-0 text-[10px]`}>{mapeInfo.label}</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5 pb-4">
            <p className="text-xs text-muted-foreground">Data Training</p>
            <p className="text-3xl font-bold font-mono text-foreground mt-1">{r.train_size}</p>
            <p className="text-[11px] text-muted-foreground mt-1">sequences · 80%</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5 pb-4">
            <p className="text-xs text-muted-foreground">Data Testing</p>
            <p className="text-3xl font-bold font-mono text-foreground mt-1">{r.test_size}</p>
            <p className="text-[11px] text-muted-foreground mt-1">sequences · 20%</p>
          </CardContent>
        </Card>
      </div>

      {/* MAPE interpretation */}
      <Card className={`${mapeInfo.bg} border ${mapeInfo.color.replace('text-', 'border-').replace('400', '400/30')}`}>
        <CardContent className="py-3 px-5">
          <div className="flex items-start gap-3">
            <AlertCircle className={`w-4 h-4 mt-0.5 shrink-0 ${mapeInfo.color}`} />
            <div>
              <p className={`text-sm font-semibold ${mapeInfo.color}`}>
                Interpretasi MAPE: {r.mape_interpretation}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Berdasarkan kriteria Lewis (1982): MAPE &lt; 10% = Sangat Baik · &lt; 20% = Baik · &lt; 50% = Cukup · ≥ 50% = Kurang Baik
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Prediction chart */}
      {stockData && (
        <Card>
          <CardHeader>
            <CardTitle>Perbandingan Harga Aktual vs Prediksi LSTM</CardTitle>
            <CardDescription>
              Abu-abu = data historis training · Hijau = data aktual testing · Biru putus-putus = prediksi LSTM
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PredictionChart
              dates={stockData.dates}
              allClose={stockData.close}
              actual={r.y_actual}
              predicted={r.y_predicted}
              splitIdx={r.split_idx}
            />
          </CardContent>
        </Card>
      )}

      {/* Loss history */}
      <Card>
        <CardHeader>
          <CardTitle>Kurva Loss Pelatihan</CardTitle>
          <CardDescription>Nilai loss turun seiring bertambahnya epoch menunjukkan model belajar</CardDescription>
        </CardHeader>
        <CardContent>
          <LossChart
            lossHistory={r.loss_history}
            valLossHistory={r.val_loss_history}
            height={220}
          />
        </CardContent>
      </Card>

      {/* Config summary */}
      <Card>
        <CardHeader>
          <CardTitle>Konfigurasi Model yang Digunakan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {[
              ['LSTM Units', r.config.lstm_units],
              ['Dense Units', r.config.dense_units],
              ['Epochs', r.config.epochs],
              ['Batch Size', r.config.batch_size],
              ['Time Step', r.config.time_step],
              ['Learning Rate', r.config.learning_rate],
              ['Train Ratio', `${(r.config.train_ratio * 100).toFixed(0)}%`],
              ['Optimizer', 'Adam'],
            ].map(([k, v]) => (
              <div key={k} className="bg-muted/40 rounded-lg p-2.5">
                <p className="text-muted-foreground">{k}</p>
                <p className="font-mono font-semibold mt-0.5">{v}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Model summary */}
      {r.model_summary && (
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Arsitektur Model</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted/40 rounded-lg p-4 text-xs font-mono text-muted-foreground overflow-x-auto whitespace-pre-wrap">
              {r.model_summary}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* CTA — Forecast 2026 */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 py-5">
          <div>
            <p className="font-semibold text-foreground text-sm flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-primary" />
              Model siap! Lihat proyeksi harga sepanjang tahun 2026
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Prediksi rekursif untuk seluruh hari perdagangan 2026 dengan confidence band ±MAPE.
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link to="/forecast">
              <Button size="sm">
                <CalendarDays className="w-3.5 h-3.5" /> Lihat Prediksi 2026 →
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={isResetting}
              className="border-rose-500/40 text-rose-400 hover:bg-rose-500/10"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Latih Ulang
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
