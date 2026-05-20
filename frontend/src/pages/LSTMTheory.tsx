import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface GateCardProps {
  id: string
  title: string
  color: string
  bg: string
  border: string
  formula: string
  variables: { sym: string; desc: string }[]
  explanation: string
  isActive: boolean
  onClick: () => void
}

function GateCard({ id, title, color, bg, border, formula, variables, explanation, isActive, onClick }: GateCardProps) {
  return (
    <div
      className={`rounded-xl border p-5 cursor-pointer transition-all ${isActive ? `${border} ${bg}` : 'border-border hover:border-border/80'}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className={`font-semibold text-sm ${color}`}>{title}</h3>
        <span className={`text-xs font-mono px-2 py-0.5 rounded ${bg} ${color}`}>{id}</span>
      </div>
      <div className="font-mono text-sm bg-muted/50 rounded-lg p-3 mb-3 overflow-x-auto">
        <span className="text-foreground">{formula}</span>
      </div>
      {isActive && (
        <div className="space-y-3 animate-fade-in">
          <p className="text-xs text-muted-foreground leading-relaxed">{explanation}</p>
          <div className="space-y-1">
            {variables.map(({ sym, desc }) => (
              <div key={sym} className="flex gap-2 text-xs">
                <span className={`font-mono font-medium w-16 shrink-0 ${color}`}>{sym}</span>
                <span className="text-muted-foreground">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const gates = [
  {
    id: 'FORGET',
    title: 'Forget Gate',
    color: 'text-red-400',
    bg: 'bg-red-400/5',
    border: 'border-red-400/30',
    formula: 'fₜ = σ(Wf · [hₜ₋₁, xₜ] + bf)',
    explanation:
      'Forget gate menentukan informasi mana dari cell state sebelumnya (Cₜ₋₁) yang perlu "dilupakan". Output berupa vektor antara 0 (hapus semua) hingga 1 (pertahankan semua). Mekanisme ini memungkinkan LSTM untuk membuang informasi yang tidak relevan terhadap pola data berikutnya.',
    variables: [
      { sym: 'fₜ', desc: 'Output forget gate pada timestep t' },
      { sym: 'σ', desc: 'Fungsi sigmoid — menghasilkan nilai antara [0, 1]' },
      { sym: 'Wf', desc: 'Bobot (weight) forget gate' },
      { sym: 'hₜ₋₁', desc: 'Hidden state dari timestep sebelumnya' },
      { sym: 'xₜ', desc: 'Input pada timestep t (harga penutupan)' },
      { sym: 'bf', desc: 'Bias forget gate' },
    ],
  },
  {
    id: 'INPUT',
    title: 'Input Gate',
    color: 'text-blue-400',
    bg: 'bg-blue-400/5',
    border: 'border-blue-400/30',
    formula: 'iₜ = σ(Wi · [hₜ₋₁, xₜ] + bi)\nC̃ₜ = tanh(WC · [hₜ₋₁, xₜ] + bC)',
    explanation:
      'Input gate menentukan informasi baru apa yang akan ditambahkan ke cell state. Proses ini terdiri dari dua langkah: (1) sigmoid layer menghasilkan vektor pembobot iₜ, dan (2) tanh layer menghasilkan kandidat nilai baru C̃ₜ. Keduanya dikombinasikan untuk memperbarui cell state secara terkontrol.',
    variables: [
      { sym: 'iₜ', desc: 'Output input gate pada timestep t' },
      { sym: 'C̃ₜ', desc: 'Kandidat nilai cell state baru' },
      { sym: 'Wi, WC', desc: 'Bobot input gate dan cell state' },
      { sym: 'tanh', desc: 'Fungsi aktivasi — menghasilkan nilai antara [-1, 1]' },
      { sym: 'bi, bC', desc: 'Bias input gate dan cell state' },
    ],
  },
  {
    id: 'CELL',
    title: 'Pembaruan Cell State',
    color: 'text-amber-400',
    bg: 'bg-amber-400/5',
    border: 'border-amber-400/30',
    formula: 'Cₜ = fₜ ⊙ Cₜ₋₁ + iₜ ⊙ C̃ₜ',
    explanation:
      'Cell state diperbarui dengan mengombinasikan "memori lama yang disaring" (fₜ ⊙ Cₜ₋₁) dan "memori baru yang dikontrol" (iₜ ⊙ C̃ₜ). Operator ⊙ adalah perkalian element-wise (Hadamard product). Inilah inti dari kemampuan LSTM menjaga informasi jangka panjang.',
    variables: [
      { sym: 'Cₜ', desc: 'Cell state baru pada timestep t' },
      { sym: 'Cₜ₋₁', desc: 'Cell state dari timestep sebelumnya' },
      { sym: '⊙', desc: 'Perkalian element-wise (Hadamard product)' },
      { sym: 'fₜ ⊙ Cₜ₋₁', desc: 'Informasi lama yang dipertahankan (difilter forget gate)' },
      { sym: 'iₜ ⊙ C̃ₜ', desc: 'Informasi baru yang ditambahkan (difilter input gate)' },
    ],
  },
  {
    id: 'OUTPUT',
    title: 'Output Gate',
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/5',
    border: 'border-emerald-400/30',
    formula: 'oₜ = σ(Wo · xₜ + Wo · hₜ₋₁ + bo)\nhₜ = oₜ ⊙ tanh(Cₜ)',
    explanation:
      'Output gate menghasilkan hidden state hₜ yang akan diteruskan ke timestep berikutnya sekaligus menjadi output pada timestep ini. Cell state Cₜ diproses melalui fungsi tanh untuk membatasi rentang nilainya, lalu dikombinasikan dengan oₜ dari sigmoid layer.',
    variables: [
      { sym: 'oₜ', desc: 'Output gate pada timestep t' },
      { sym: 'hₜ', desc: 'Hidden state baru — output LSTM pada timestep t' },
      { sym: 'Wo', desc: 'Bobot output gate' },
      { sym: 'bo', desc: 'Bias output gate' },
      { sym: 'tanh(Cₜ)', desc: 'Cell state yang dinormalisasi ke [-1, 1]' },
    ],
  },
]

function LSTMCellSVG() {
  return (
    <svg viewBox="0 0 520 200" className="w-full max-w-xl mx-auto" style={{ fontFamily: 'monospace' }}>
      {/* Cell state line */}
      <line x1="20" y1="40" x2="500" y2="40" stroke="#f59e0b" strokeWidth="2.5" />
      <text x="10" y="36" fill="#f59e0b" fontSize="11" fontWeight="600">Cₜ₋₁</text>
      <text x="488" y="36" fill="#f59e0b" fontSize="11" fontWeight="600">Cₜ</text>

      {/* Forget gate */}
      <circle cx="100" cy="40" r="16" fill="#1e1e2e" stroke="#ef4444" strokeWidth="1.5" />
      <text x="100" y="45" textAnchor="middle" fill="#ef4444" fontSize="13" fontWeight="bold">×</text>
      <text x="100" y="78" textAnchor="middle" fill="#ef4444" fontSize="9">Forget</text>
      <text x="100" y="88" textAnchor="middle" fill="#ef4444" fontSize="9">Gate σ</text>

      {/* Input gate */}
      <circle cx="230" cy="40" r="16" fill="#1e1e2e" stroke="#fbbf24" strokeWidth="1.5" />
      <text x="230" y="45" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="bold">+</text>
      <text x="230" y="78" textAnchor="middle" fill="#fbbf24" fontSize="9">Cell</text>
      <text x="230" y="88" textAnchor="middle" fill="#fbbf24" fontSize="9">Update</text>

      {/* Input gate i */}
      <circle cx="180" cy="130" r="14" fill="#1e1e2e" stroke="#3b82f6" strokeWidth="1.5" />
      <text x="180" y="135" textAnchor="middle" fill="#3b82f6" fontSize="10">σ</text>

      {/* tanh for candidate */}
      <rect x="226" y="116" width="30" height="24" rx="4" fill="#1e1e2e" stroke="#3b82f6" strokeWidth="1.5" />
      <text x="241" y="132" textAnchor="middle" fill="#3b82f6" fontSize="9">tanh</text>

      {/* Multiply for input */}
      <circle cx="290" cy="130" r="12" fill="#1e1e2e" stroke="#3b82f6" strokeWidth="1.5" />
      <text x="290" y="135" textAnchor="middle" fill="#3b82f6" fontSize="13" fontWeight="bold">×</text>
      <line x1="194" y1="130" x2="278" y2="130" stroke="#3b82f6" strokeWidth="1" />
      <line x1="256" y1="130" x2="256" y2="120" stroke="transparent" />
      <line x1="290" y1="118" x2="290" y2="57" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 2" />
      <line x1="180" y1="116" x2="180" y2="90" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 2" />
      <line x1="180" y1="90" x2="225" y2="57" stroke="#3b82f6" strokeWidth="1" />

      {/* Output gate */}
      <circle cx="380" cy="130" r="14" fill="#1e1e2e" stroke="#10b981" strokeWidth="1.5" />
      <text x="380" y="135" textAnchor="middle" fill="#10b981" fontSize="10">σ</text>
      <text x="380" y="78" textAnchor="middle" fill="#10b981" fontSize="9">Output</text>
      <text x="380" y="88" textAnchor="middle" fill="#10b981" fontSize="9">Gate</text>

      {/* tanh for output */}
      <rect x="395" y="26" width="30" height="24" rx="4" fill="#1e1e2e" stroke="#10b981" strokeWidth="1.5" />
      <text x="410" y="42" textAnchor="middle" fill="#10b981" fontSize="9">tanh</text>

      {/* Multiply output */}
      <circle cx="455" cy="130" r="12" fill="#1e1e2e" stroke="#10b981" strokeWidth="1.5" />
      <text x="455" y="135" textAnchor="middle" fill="#10b981" fontSize="13" fontWeight="bold">×</text>
      <line x1="394" y1="130" x2="443" y2="130" stroke="#10b981" strokeWidth="1" />
      <line x1="425" y1="50" x2="455" y2="118" stroke="#10b981" strokeWidth="1" strokeDasharray="3 2" />
      <line x1="380" y1="116" x2="380" y2="95" stroke="#10b981" strokeWidth="1" strokeDasharray="3 2" />

      {/* hₜ output arrow */}
      <line x1="455" y1="118" x2="455" y2="170" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrow)" />
      <text x="455" y="185" textAnchor="middle" fill="#10b981" fontSize="11" fontWeight="600">hₜ</text>

      {/* Input vector */}
      <line x1="100" y1="170" x2="100" y2="100" stroke="#94a3b8" strokeWidth="1.5" />
      <line x1="100" y1="100" x2="455" y2="100" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="240" y1="144" x2="240" y2="100" stroke="#94a3b8" strokeWidth="1" />
      <line x1="380" y1="144" x2="380" y2="100" stroke="#94a3b8" strokeWidth="1" />
      <text x="100" y="185" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">xₜ</text>

      {/* hₜ₋₁ input */}
      <text x="20" y="145" fill="#94a3b8" fontSize="11" fontWeight="600">hₜ₋₁</text>
      <line x1="50" y1="140" x2="86" y2="105" stroke="#94a3b8" strokeWidth="1.5" />

      {/* Arrows definition */}
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#10b981" />
        </marker>
      </defs>
    </svg>
  )
}

export function LSTMTheory() {
  const [activeGate, setActiveGate] = useState<string | null>('FORGET')

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-foreground">Teori Long Short-Term Memory (LSTM)</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Arsitektur LSTM dan mekanisme setiap gate — dasar teoritis penelitian ini
        </p>
      </div>

      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Apa itu LSTM?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            <strong className="text-foreground">Long Short-Term Memory (LSTM)</strong> adalah pengembangan dari
            Recurrent Neural Network (RNN) yang diperkenalkan oleh Hochreiter dan Schmidhuber (1997). LSTM
            dirancang untuk mengatasi masalah <em>vanishing gradient</em> pada RNN konvensional ketika memproses
            data dengan urutan waktu yang panjang.
          </p>
          <p>
            Perbedaan utama LSTM terletak pada mekanisme <strong className="text-foreground">cell state</strong>{' '}
            dan tiga <strong className="text-foreground">gate</strong> (gerbang): Forget Gate, Input Gate, dan
            Output Gate. Mekanisme ini memungkinkan model mengontrol secara adaptif informasi apa yang perlu
            disimpan, diperbarui, atau dihapus.
          </p>
        </CardContent>
      </Card>

      {/* Architecture diagram */}
      <Card>
        <CardHeader>
          <CardTitle>Diagram Sel LSTM</CardTitle>
          <CardDescription>Visualisasi aliran informasi dalam satu sel LSTM pada timestep t</CardDescription>
        </CardHeader>
        <CardContent>
          <LSTMCellSVG />
          <div className="flex flex-wrap gap-3 mt-4 justify-center text-xs">
            {[
              { color: 'bg-amber-400', label: 'Cell State (memori jangka panjang)' },
              { color: 'bg-red-400', label: 'Forget Gate' },
              { color: 'bg-blue-400', label: 'Input Gate' },
              { color: 'bg-emerald-400', label: 'Output Gate' },
              { color: 'bg-slate-400', label: 'Input/Hidden state' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
                <span className="text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Gates */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Klik gate untuk melihat detail
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          {gates.map((g) => (
            <GateCard
              key={g.id}
              {...g}
              isActive={activeGate === g.id}
              onClick={() => setActiveGate(activeGate === g.id ? null : g.id)}
            />
          ))}
        </div>
      </div>

      {/* Vanishing Gradient */}
      <Card>
        <CardHeader>
          <CardTitle>Mengapa LSTM Mengatasi Vanishing Gradient?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground leading-relaxed">
          <p>
            Pada RNN biasa, gradien yang dipropagasikan mundur (backpropagation through time) mengalami
            pemangkatan berulang kali, sehingga nilai gradien menjadi sangat kecil ("menghilang") sebelum
            mencapai timestep awal. Akibatnya, model tidak dapat belajar dependensi jangka panjang.
          </p>
          <p>
            LSTM mengatasi masalah ini melalui{' '}
            <strong className="text-foreground">jalur cell state yang hampir linear</strong>. Gradien dapat
            mengalir tanpa perubahan signifikan selama beberapa timestep jika forget gate mendekati 1.
            Mekanisme gate yang dapat dipelajari (<em>learnable</em>) memungkinkan model memutuskan kapan
            harus menyimpan atau melupakan informasi.
          </p>
        </CardContent>
      </Card>

      {/* Metrics reference */}
      <Card>
        <CardHeader>
          <CardTitle>Metrik Evaluasi</CardTitle>
          <CardDescription>Dua metrik yang digunakan untuk mengukur akurasi prediksi</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            {
              name: 'RMSE (Root Mean Square Error)',
              formula: 'RMSE = √(1/n · Σ(Yᵢ − Ŷᵢ)²)',
              desc: 'Mengukur rata-rata deviasi prediksi terhadap nilai aktual dalam satuan yang sama (IDR). Sensitif terhadap outlier karena komponen kuadrat.',
            },
            {
              name: 'MAPE (Mean Absolute Percentage Error)',
              formula: 'MAPE = (1/n · Σ|Yᵢ − Ŷᵢ| / Yᵢ) × 100%',
              desc: 'Mengukur kesalahan prediksi sebagai persentase relatif terhadap nilai aktual. Lebih mudah diinterpretasikan.',
            },
          ].map(({ name, formula, desc }) => (
            <div key={name} className="rounded-lg border border-border p-4 space-y-2">
              <p className="text-sm font-semibold text-foreground">{name}</p>
              <div className="font-mono text-sm bg-muted/40 rounded p-2 text-primary overflow-x-auto">{formula}</div>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
          ))}

          <div className="rounded-lg bg-muted/40 p-4">
            <p className="text-xs font-semibold text-foreground mb-2">Interpretasi MAPE (Lewis, 1982):</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { range: 'MAPE < 10%', label: 'Sangat Baik', color: 'text-emerald-400' },
                { range: '10% ≤ MAPE < 20%', label: 'Baik', color: 'text-blue-400' },
                { range: '20% ≤ MAPE < 50%', label: 'Cukup', color: 'text-amber-400' },
                { range: 'MAPE ≥ 50%', label: 'Kurang Baik', color: 'text-red-400' },
              ].map(({ range, label, color }) => (
                <div key={range} className="flex items-center gap-2">
                  <span className={`font-mono font-medium ${color}`}>{range}</span>
                  <span className="text-muted-foreground">→ {label}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
