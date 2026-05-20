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

interface Props {
  lossHistory: number[]
  valLossHistory?: number[]
  height?: number
  animated?: boolean
}

export function LossChart({ lossHistory, valLossHistory, height = 220, animated = false }: Props) {
  const data = lossHistory.map((loss, i) => ({
    epoch: i + 1,
    loss,
    val_loss: valLossHistory?.[i] ?? null,
  }))

  const maxLoss = Math.max(...lossHistory, ...(valLossHistory ?? []))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(216 34% 14%)" vertical={false} />
        <XAxis
          dataKey="epoch"
          tick={{ fill: 'hsl(215 20% 50%)', fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          label={{ value: 'Epoch', position: 'insideBottom', offset: -2, style: { fontSize: 10, fill: 'hsl(215 20% 50%)' } }}
        />
        <YAxis
          tick={{ fill: 'hsl(215 20% 50%)', fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => v.toFixed(4)}
          width={55}
          domain={[0, maxLoss * 1.1]}
        />
        <Tooltip
          contentStyle={{ background: 'hsl(222 40% 7%)', border: '1px solid hsl(216 34% 14%)', borderRadius: 8, fontSize: 11 }}
          labelFormatter={(v) => `Epoch ${v}`}
          formatter={(v) => [typeof v === 'number' ? v.toFixed(6) : v, '']}
        />
        <Legend
          wrapperStyle={{ fontSize: 11 }}
          formatter={(v) => <span style={{ color: 'hsl(215 20% 65%)' }}>{v === 'loss' ? 'Training Loss' : 'Validation Loss'}</span>}
        />
        <Line
          type="monotone"
          dataKey="loss"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={false}
          isAnimationActive={animated}
          name="loss"
        />
        {valLossHistory && (
          <Line
            type="monotone"
            dataKey="val_loss"
            stroke="#f59e0b"
            strokeWidth={1.5}
            dot={false}
            strokeDasharray="4 2"
            isAnimationActive={animated}
            name="val_loss"
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  )
}
