import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatIDR } from '@/lib/utils'

interface Props {
  dates: string[]
  values: number[]
  color?: string
  label?: string
  height?: number
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="text-muted-foreground mb-1">{label}</p>
      <p className="text-foreground font-semibold">{formatIDR(payload[0].value)}</p>
    </div>
  )
}

export function StockChart({ dates, values, color = '#3b82f6', label = 'Close', height = 280 }: Props) {
  const data = dates.map((date, i) => ({ date, value: values[i] }))
  const step = Math.max(1, Math.floor(data.length / 8))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: 0 }}>
        <defs>
          <linearGradient id="stockGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.2} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(216 34% 14%)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: 'hsl(215 20% 50%)', fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => v.slice(0, 7)}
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
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          fill="url(#stockGrad)"
          dot={false}
          activeDot={{ r: 4, fill: color, strokeWidth: 0 }}
          name={label}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
