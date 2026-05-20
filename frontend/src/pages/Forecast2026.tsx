import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  AlertTriangle,
  CalendarDays,
  RefreshCw,
  RotateCcw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { forecastApi, modelApi } from '@/services/api'
import { useStore } from '@/store'
import type { Forecast2026 as Forecast2026Type } from '@/types'

// ── helpers ────────────────────────────────────────────────────────────────────

function fmt(n: number) {
  return new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n)
}

function quarter(dateStr: string) {
  const m = new Date(dateStr).getMonth() // 0-indexed
  if (m < 3) return 'Q1'
  if (m < 6) return 'Q2'
  if (m < 9) return 'Q3'
  return 'Q4'
}

// ── custom tooltip ─────────────────────────────────────────────────────────────

function ForecastTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  return (
    <div className="rounded-lg border border-border bg-card/95 px-3 py-2.5 shadow-xl text-xs backdrop-blur-sm">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      <p className="text-primary font-mono">Prediksi: Rp {fmt(d?.price ?? 0)}</p>
      <p className="text-emerald-400 font-mono">Upper: Rp {fmt(d?.upper ?? 0)}</p>
      <p className="text-rose-400 font-mono">Lower: Rp {fmt(d?.lower ?? 0)}</p>
    </div>
  )
}

// ── disclaimer component ────────────────────────────────────────────────────────

function Disclaimer() {
  return (
    <div className="rounded-xl border border-amber-500/40 bg-amber-500/8 p-4 flex gap-3">
      <div className="shrink-0 mt-0.5">
        <AlertTriangle className="w-5 h-5 text-amber-400" />
      </div>
      <div className="space-y-1.5">
        <p className="text-sm font-semibold text-amber-300">⚠️ Disclaimer Penting</p>
        <p className="text-xs text-amber-200/80 leading-relaxed">
          Prediksi ini dihasilkan oleh model <strong>Long Short-Term Memory (LSTM)</strong> dan
          bersifat <strong>akademis semata</strong> sebagai bagian dari penelitian skripsi.
        </p>
        <p className="text-xs text-amber-200/80 leading-relaxed">
          <strong>BUKAN merupakan rekomendasi untuk membeli atau menjual saham.</strong> Harga
          saham dipengaruhi oleh banyak faktor yang tidak dapat diprediksi sepenuhnya oleh
          model ini, termasuk kondisi ekonomi makro, kebijakan perusahaan, dan sentimen pasar.
        </p>
        <p className="text-xs text-amber-200/60">
          Selalu lakukan riset mandiri dan konsultasikan dengan analis keuangan berlisensi
          sebelum mengambil keputusan investasi.
        </p>
      </div>
    </div>
  )
}

// ── stats cards ────────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  trend,
}: {
  label: string
  value: string
  sub?: string
  trend?: 'up' | 'down' | 'neutral'
}) {
  return (
    <Card>
      <CardContent className="pt-4">
        <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{label}</p>
        <div className="flex items-end gap-2 mt-1">
          <p className="text-lg font-bold text-foreground font-mono">{value}</p>
          {trend === 'up' && <TrendingUp className="w-4 h-4 text-emerald-400 mb-0.5" />}
          {trend === 'down' && <TrendingDown className="w-4 h-4 text-rose-400 mb-0.5" />}
        </div>
        {sub && <p className="text-[11px] text-muted-foreground mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  )
}

// ── main page ──────────────────────────────────────────────────────────────────

export function Forecast2026() {
  const navigate = useNavigate()
  const { forecast2026, isForecastLoading, forecastError, setForecast2026, setForecastLoading, setForecastError } =
    useStore()

  const [isRegenerating, setIsRegenerating] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [activeQuarter, setActiveQuarter] = useState<string>('ALL')

  // ── load on mount ────────────────────────────────────────────────────────────
  const loadForecast = useCallback(async () => {
    setForecastLoading(true)
    try {
      const data = await forecastApi.get2026()
      setForecast2026(data)
    } catch (err: any) {
      const msg = err?.response?.data?.detail ?? String(err)
      setForecastError(msg)
    }
  }, [setForecast2026, setForecastLoading, setForecastError])

  useEffect(() => {
    if (!forecast2026) loadForecast()
  }, []) // eslint-disable-line

  // ── regenerate (no retrain) ──────────────────────────────────────────────────
  const handleRegenerate = async () => {
    setIsRegenerating(true)
    try {
      const data = await forecastApi.regenerate()
      setForecast2026(data)
    } catch (err: any) {
      const msg = err?.response?.data?.detail ?? String(err)
      setForecastError(msg)
    } finally {
      setIsRegenerating(false)
    }
  }

  // ── full reset → go to pipeline ──────────────────────────────────────────────
  const handleFullReset = async () => {
    setIsResetting(true)
    try {
      await modelApi.reset()
      setForecast2026(null)
      navigate('/pipeline')
    } catch {
      setIsResetting(false)
    }
  }

  // ── chart data ───────────────────────────────────────────────────────────────
  const chartData = forecast2026
    ? forecast2026.dates.map((d, i) => ({
        date: d,
        price: forecast2026.prices[i],
        upper: forecast2026.upper_band[i],
        lower: forecast2026.lower_band[i],
      }))
    : []

  const filtered =
    activeQuarter === 'ALL'
      ? chartData
      : chartData.filter((d) => quarter(d.date) === activeQuarter)

  // summary stats
  const prices = forecast2026?.prices ?? []
  const minPrice = prices.length ? Math.min(...prices) : 0
  const maxPrice = prices.length ? Math.max(...prices) : 0
  const lastPrice = prices.at(-1) ?? 0
  const firstPrice = prices[0] ?? 0
  const changePct = firstPrice ? (((lastPrice - firstPrice) / firstPrice) * 100).toFixed(2) : '0'

  // quarter summary
  const quarters = ['Q1', 'Q2', 'Q3', 'Q4']
  const quarterAvg = quarters.map((q) => {
    const qPrices = chartData
      .filter((d) => quarter(d.date) === q)
      .map((d) => d.price)
    const avg = qPrices.length ? qPrices.reduce((a, b) => a + b, 0) / qPrices.length : 0
    return { q, avg }
  })

  // ── states ───────────────────────────────────────────────────────────────────

  if (isForecastLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground">Memuat prediksi 2026…</p>
      </div>
    )
  }

  if (forecastError || !forecast2026) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-xl font-bold text-foreground">Prediksi Harga 2026</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            SIDO.JK · Sepanjang Tahun 2026 · Berbasis LSTM
          </p>
        </div>
        <Disclaimer />
        <Card className="border-dashed border-border/60">
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <CalendarDays className="w-12 h-12 text-muted-foreground/40" />
            <div>
              <p className="font-semibold text-foreground">Prediksi Belum Tersedia</p>
              <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                {forecastError ??
                  'Latih model terlebih dahulu melalui Alur Model, prediksi 2026 akan dibuat otomatis.'}
              </p>
            </div>
            <button
              onClick={() => navigate('/pipeline')}
              className="mt-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Ke Alur Model →
            </button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Prediksi Harga SIDO.JK — 2026</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {forecast2026.n_days} hari perdagangan · seed dari {forecast2026.seed_date} ·
            MAPE model {forecast2026.mape_used.toFixed(2)}%
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-secondary text-sm text-foreground hover:bg-secondary/80 transition-colors disabled:opacity-50"
            title="Hitung ulang prediksi tanpa melatih ulang model"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
            {isRegenerating ? 'Menghitung…' : 'Prediksi Ulang'}
          </button>
          <button
            onClick={handleFullReset}
            disabled={isResetting}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-rose-500/40 bg-rose-500/10 text-sm text-rose-400 hover:bg-rose-500/20 transition-colors disabled:opacity-50"
            title="Hapus semua hasil dan latih ulang dari awal"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
            {isResetting ? 'Mereset…' : 'Latih Ulang'}
          </button>
        </div>
      </div>

      {/* ── disclaimer ── */}
      <Disclaimer />

      {/* ── stat cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Harga Prediksi Awal" value={`Rp ${fmt(firstPrice)}`} sub="1 Jan 2026" />
        <StatCard
          label="Harga Prediksi Akhir"
          value={`Rp ${fmt(lastPrice)}`}
          sub="31 Des 2026"
          trend={lastPrice >= firstPrice ? 'up' : 'down'}
        />
        <StatCard
          label="Perubahan Sepanjang 2026"
          value={`${Number(changePct) >= 0 ? '+' : ''}${changePct}%`}
          trend={Number(changePct) >= 0 ? 'up' : 'down'}
        />
        <StatCard
          label="Rentang Prediksi"
          value={`${fmt(minPrice)} – ${fmt(maxPrice)}`}
          sub="Min – Max"
        />
      </div>

      {/* ── quarter filter ── */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Filter kuartal:</span>
        {['ALL', 'Q1', 'Q2', 'Q3', 'Q4'].map((q) => (
          <button
            key={q}
            onClick={() => setActiveQuarter(q)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              activeQuarter === q
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {q}
          </button>
        ))}
      </div>

      {/* ── main chart ── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-primary" />
            Proyeksi Harga Penutupan SIDO.JK — {activeQuarter === 'ALL' ? 'Seluruh 2026' : activeQuarter + ' 2026'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={380}>
            <AreaChart data={filtered} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradUpper" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradLower" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.4} />
              <XAxis
                dataKey="date"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                tickFormatter={(v: string) => {
                  const d = new Date(v)
                  return `${d.toLocaleString('id-ID', { month: 'short' })} '${String(d.getFullYear()).slice(2)}`
                }}
                tickLine={false}
                interval={activeQuarter === 'ALL' ? 19 : 4}
              />
              <YAxis
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                tickFormatter={(v) => `${fmt(v)}`}
                tickLine={false}
                axisLine={false}
                width={72}
              />
              <Tooltip content={<ForecastTooltip />} />
              {/* confidence band upper */}
              <Area
                type="monotone"
                dataKey="upper"
                stroke="#10b981"
                strokeWidth={1}
                strokeDasharray="4 2"
                fill="url(#gradUpper)"
                dot={false}
                name="Upper Band"
              />
              {/* main prediction */}
              <Area
                type="monotone"
                dataKey="price"
                stroke="#6366f1"
                strokeWidth={2}
                fill="url(#gradPrice)"
                dot={false}
                name="Prediksi"
              />
              {/* confidence band lower */}
              <Area
                type="monotone"
                dataKey="lower"
                stroke="#f43f5e"
                strokeWidth={1}
                strokeDasharray="4 2"
                fill="url(#gradLower)"
                dot={false}
                name="Lower Band"
              />
              {/* quarter markers */}
              {activeQuarter === 'ALL' && (
                <>
                  <ReferenceLine x="2026-04-01" stroke="hsl(var(--border))" strokeDasharray="4 4" label={{ value: 'Q2', fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <ReferenceLine x="2026-07-01" stroke="hsl(var(--border))" strokeDasharray="4 4" label={{ value: 'Q3', fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <ReferenceLine x="2026-10-01" stroke="hsl(var(--border))" strokeDasharray="4 4" label={{ value: 'Q4', fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                </>
              )}
            </AreaChart>
          </ResponsiveContainer>
          {/* legend */}
          <div className="flex items-center gap-5 mt-3 justify-center flex-wrap">
            {[
              { color: '#6366f1', label: 'Prediksi Harga' },
              { color: '#10b981', label: `Upper Band (+${forecast2026.mape_used.toFixed(1)}%)`, dashed: true },
              { color: '#f43f5e', label: `Lower Band (−${forecast2026.mape_used.toFixed(1)}%)`, dashed: true },
            ].map(({ color, label, dashed }) => (
              <div key={label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <svg width="24" height="2">
                  <line
                    x1="0" y1="1" x2="24" y2="1"
                    stroke={color}
                    strokeWidth={2}
                    strokeDasharray={dashed ? '4 2' : undefined}
                  />
                </svg>
                {label}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── quarterly breakdown ── */}
      <div className="grid sm:grid-cols-4 gap-4">
        {quarterAvg.map(({ q, avg }) => (
          <Card
            key={q}
            className={`cursor-pointer transition-colors ${
              activeQuarter === q ? 'border-primary/50 bg-primary/5' : ''
            }`}
            onClick={() => setActiveQuarter(activeQuarter === q ? 'ALL' : q)}
          >
            <CardContent className="pt-4">
              <div className="flex items-center justify-between mb-1">
                <Badge variant="outline" className="text-xs">{q} 2026</Badge>
              </div>
              <p className="text-base font-bold text-foreground font-mono">Rp {fmt(avg)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Rata-rata prediksi</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── model info ── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Informasi Model</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            {[
              ['RMSE Model', `${forecast2026.rmse.toFixed(4)}`],
              ['MAPE Model', `${forecast2026.mape_used.toFixed(4)}%`],
              ['LSTM Units', String(forecast2026.config.lstm_units)],
              ['Dense Units', String(forecast2026.config.dense_units)],
              ['Epochs', String(forecast2026.config.epochs)],
              ['Time Step', `${forecast2026.config.time_step} hari`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-border/50 bg-muted/20 px-3 py-2.5">
                <p className="text-muted-foreground">{k}</p>
                <p className="font-mono font-semibold text-foreground mt-0.5">{v}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── easy re-run CTA ── */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 py-5">
          <div>
            <p className="font-semibold text-foreground text-sm">Ingin mencoba hyperparameter berbeda?</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Reset semua hasil dan latih ulang model dari awal dengan konfigurasi baru.
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <button
              onClick={handleRegenerate}
              disabled={isRegenerating}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-secondary text-sm font-medium text-foreground hover:bg-secondary/80 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
              Prediksi Ulang Saja
            </button>
            <button
              onClick={handleFullReset}
              disabled={isResetting}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
              Latih Ulang Model
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
