import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatIDR } from '@/lib/utils'

interface Props {
  dates: string[]
  allClose: number[]
  actual: number[]
  predicted: number[]
  splitIdx: number
  height?: number
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-xl text-xs space-y-1">
      <p className="text-muted-foreground">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {formatIDR(p.value)}
        </p>
      ))}
    </div>
  )
}

export function PredictionChart({
  dates,
  allClose,
  actual,
  predicted,
  splitIdx,
  height = 320,
}: Props) {
  const data = dates.map((date, i) => {
    const testIdx = i - splitIdx
    return {
      date: date.slice(0, 7),
      historical: i < splitIdx ? allClose[i] : null,
      actual: testIdx >= 0 && testIdx < actual.length ? actual[testIdx] : null,
      predicted: testIdx >= 0 && testIdx < predicted.length ? predicted[testIdx] : null,
    }
  })

  const step = Math.max(1, Math.floor(data.length / 8))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(216 34% 14%)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: 'hsl(215 20% 50%)', fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          interval={step - 1}
        />
        <YAxis
          tick={{ fill: 'hsl(215 20% 50%)', fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
          width={42}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
          formatter={(v) => <span style={{ color: 'hsl(215 20% 65%)' }}>{v}</span>}
        />
        <Line
          type="monotone"
          dataKey="historical"
          stroke="#64748b"
          strokeWidth={1.5}
          dot={false}
          name="Data Historis"
          connectNulls={false}
        />
        <Line
          type="monotone"
          dataKey="actual"
          stroke="#10b981"
          strokeWidth={2}
          dot={false}
          name="Aktual"
          connectNulls={false}
        />
        <Line
          type="monotone"
          dataKey="predicted"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={false}
          strokeDasharray="5 3"
          name="Prediksi LSTM"
          connectNulls={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
