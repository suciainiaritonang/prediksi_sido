import { useEffect, useState } from 'react'
import { AlertCircle, Download, RefreshCw, TrendingDown, TrendingUp } from 'lucide-react'
import { stockApi } from '@/services/api'
import { useStore } from '@/store'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StockChart } from '@/components/charts/StockChart'
import { formatIDR, formatNumber, formatDate, formatVolume } from '@/lib/utils'

export function StockData() {
  const { stockData, statistics, isLoadingStock, stockError, setStockData, setLoadingStock, setStockError } =
    useStore()
  const [page, setPage] = useState(0)
  const rowsPerPage = 15

  const fetchData = async (refresh = false) => {
    setLoadingStock(true)
    try {
      const res = await stockApi.getData(refresh)
      setStockData(res.data, res.statistics)
    } catch (err: any) {
      setStockError(err?.response?.data?.detail ?? String(err))
    }
  }

  useEffect(() => {
    if (!stockData) fetchData()
  }, [])

  const statCards = statistics
    ? [
        { label: 'Harga Terendah', value: formatIDR(statistics.min), icon: TrendingDown, color: 'text-red-400' },
        { label: 'Harga Tertinggi', value: formatIDR(statistics.max), icon: TrendingUp, color: 'text-emerald-400' },
        { label: 'Rata-rata (Mean)', value: formatIDR(statistics.mean), icon: null, color: 'text-blue-400' },
        { label: 'Standar Deviasi', value: formatNumber(statistics.std), icon: null, color: 'text-violet-400' },
        { label: 'Median', value: formatIDR(statistics.median), icon: null, color: 'text-amber-400' },
        { label: 'Perubahan Harga', value: `${statistics.price_change_pct > 0 ? '+' : ''}${statistics.price_change_pct}%`, icon: null, color: statistics.price_change_pct >= 0 ? 'text-emerald-400' : 'text-red-400' },
      ]
    : []

  const totalPages = stockData ? Math.ceil(stockData.dates.length / rowsPerPage) : 0
  const pageData = stockData
    ? stockData.dates.slice(page * rowsPerPage, (page + 1) * rowsPerPage).map((date, i) => {
        const idx = page * rowsPerPage + i
        return {
          date,
          open: stockData.open[idx],
          high: stockData.high[idx],
          low: stockData.low[idx],
          close: stockData.close[idx],
          volume: stockData.volume[idx],
        }
      })
    : []

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Data Saham SIDO.JK</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Harga historis PT Industri Jamu dan Farmasi Sido Muncul Tbk · Indeks SRI-KEHATI
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => fetchData(true)} loading={isLoadingStock}>
            <RefreshCw className="w-3.5 h-3.5" /> Perbarui
          </Button>
          {!stockData && (
            <Button size="sm" onClick={() => fetchData()} loading={isLoadingStock}>
              <Download className="w-3.5 h-3.5" /> Ambil Data
            </Button>
          )}
        </div>
      </div>

      {stockError && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm text-destructive">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {stockError}
        </div>
      )}

      {isLoadingStock && !stockData && (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Mengambil data dari Yahoo Finance…</p>
        </div>
      )}

      {stockData && statistics && (
        <>
          {/* Info row */}
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant="outline">{stockData.ticker}</Badge>
            <Badge variant="outline">{formatDate(stockData.start_date)} – {formatDate(stockData.end_date)}</Badge>
            <Badge variant="success">{stockData.total_records} hari perdagangan</Badge>
            {statistics.missing === 0 && <Badge variant="success">Tidak ada missing value</Badge>}
          </div>

          {/* Main chart */}
          <Card>
            <CardHeader>
              <CardTitle>Harga Penutupan (Close Price)</CardTitle>
              <CardDescription>Harga penutupan harian SIDO.JK digunakan sebagai input model LSTM</CardDescription>
            </CardHeader>
            <CardContent>
              <StockChart dates={stockData.dates} values={stockData.close} />
            </CardContent>
          </Card>

          {/* Volume chart */}
          <Card>
            <CardHeader>
              <CardTitle>Volume Perdagangan</CardTitle>
            </CardHeader>
            <CardContent>
              <StockChart dates={stockData.dates} values={stockData.volume} color="#8b5cf6" label="Volume" height={160} />
            </CardContent>
          </Card>

          {/* Stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {statCards.map(({ label, value, color }) => (
              <Card key={label}>
                <CardContent className="pt-4 pb-4">
                  <p className="text-[10px] text-muted-foreground">{label}</p>
                  <p className={`text-sm font-bold mt-1 ${color}`}>{value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Data table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Tabel Data Historis</CardTitle>
                  <CardDescription>
                    Halaman {page + 1} dari {totalPages} · {stockData.total_records} baris total
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                    ‹ Sebelum
                  </Button>
                  <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
                    Berikut ›
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      {['Tanggal', 'Open', 'High', 'Low', 'Close', 'Volume'].map(h => (
                        <th key={h} className="px-4 py-2.5 text-left text-muted-foreground font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pageData.map((row, i) => (
                      <tr key={row.date} className={`border-b border-border/50 hover:bg-muted/30 transition-colors ${i % 2 === 0 ? '' : 'bg-muted/10'}`}>
                        <td className="px-4 py-2.5 font-mono text-muted-foreground">{row.date}</td>
                        <td className="px-4 py-2.5">{formatIDR(row.open)}</td>
                        <td className="px-4 py-2.5 text-emerald-400">{formatIDR(row.high)}</td>
                        <td className="px-4 py-2.5 text-red-400">{formatIDR(row.low)}</td>
                        <td className="px-4 py-2.5 font-semibold text-foreground">{formatIDR(row.close)}</td>
                        <td className="px-4 py-2.5 text-muted-foreground">{formatVolume(row.volume)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {!stockData && !isLoadingStock && !stockError && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
            <Download className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-foreground">Data belum diambil</p>
            <p className="text-xs text-muted-foreground mt-1">Klik tombol "Ambil Data" untuk memuat SIDO.JK dari Yahoo Finance</p>
          </div>
          <Button onClick={() => fetchData()}>
            <Download className="w-4 h-4" /> Ambil Data SIDO.JK
          </Button>
        </div>
      )}
    </div>
  )
}
