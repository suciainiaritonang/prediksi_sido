import { AlertTriangle, ArrowRight, BarChart2, BrainCircuit, CalendarDays, Database, FlaskConical, Leaf, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

const features = [
  {
    icon: Database,
    title: 'Data Saham Real-Time',
    desc: 'Ambil data historis SIDO.JK langsung dari Yahoo Finance untuk periode 2020–2025.',
    to: '/stock',
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
  },
  {
    icon: FlaskConical,
    title: 'Pipeline LSTM Step-by-Step',
    desc: 'Ikuti seluruh alur dari preprocessing, pembentukan sequence, hingga pelatihan model secara interaktif.',
    to: '/pipeline',
    color: 'text-violet-400',
    bg: 'bg-violet-400/10',
  },
  {
    icon: BarChart2,
    title: 'Hasil & Evaluasi',
    desc: 'Lihat grafik perbandingan harga aktual vs prediksi beserta nilai RMSE dan MAPE.',
    to: '/results',
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/10',
  },
  {
    icon: CalendarDays,
    title: 'Prediksi Harga 2026',
    desc: 'Proyeksi rekursif seluruh hari perdagangan 2026 dengan confidence band berbasis MAPE.',
    to: '/forecast',
    color: 'text-sky-400',
    bg: 'bg-sky-400/10',
  },
  {
    icon: BrainCircuit,
    title: 'Teori LSTM',
    desc: 'Pelajari arsitektur LSTM secara visual: Forget Gate, Input Gate, Output Gate.',
    to: '/theory',
    color: 'text-amber-400',
    bg: 'bg-amber-400/10',
  },
]

const specs = [
  { label: 'Saham', value: 'SIDO.JK' },
  { label: 'Indeks', value: 'SRI-KEHATI' },
  { label: 'Periode Data', value: '2020 – 2025' },
  { label: 'Algoritma', value: 'LSTM' },
  { label: 'Split Data', value: '80% / 20%' },
  { label: 'Metrik', value: 'RMSE & MAPE' },
]

export function Home() {
  return (
    <div className="space-y-10 animate-fade-in">
      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden border border-border bg-card p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-violet-500/5" />
        <div className="relative space-y-4 max-w-2xl">
          <div className="flex flex-wrap gap-2">
            <Badge>Skripsi · Sistem Informasi</Badge>
            <Badge variant="outline">UMSU 2026</Badge>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
              <Leaf className="w-3 h-3" /> SRI-KEHATI · ESG
            </span>
          </div>
          <h1 className="text-2xl font-bold text-foreground leading-tight">
            Prediksi Harga Saham{' '}
            <span className="gradient-text">PT Sido Muncul (SIDO)</span>
            <br />
            Menggunakan Long Short-Term Memory
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Penelitian ini membangun model LSTM untuk menganalisis pola pergerakan harga
            penutupan saham SIDO.JK yang tergabung dalam Indeks SRI-KEHATI periode
            2020–2025, serta menyajikan hasil analisis dalam dashboard web interaktif.
          </p>
          <div className="flex gap-3 pt-1">
            <Link
              to="/pipeline"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-md hover:bg-primary/90 transition-all glow-blue"
            >
              Mulai Pipeline <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/forecast"
              className="inline-flex items-center gap-2 border border-border text-sm font-medium px-4 py-2 rounded-md hover:bg-secondary transition-all text-foreground"
            >
              <CalendarDays className="w-4 h-4" /> Prediksi 2026
            </Link>
          </div>
          {/* mini disclaimer */}
          <div className="flex items-start gap-2 mt-3 text-[11px] text-amber-400/80">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              Prediksi bersifat akademis. <strong>Bukan rekomendasi beli/jual saham.</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Spec grid */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Spesifikasi Penelitian
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {specs.map(({ label, value }) => (
            <div key={label} className="rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-[11px] text-muted-foreground mb-1">{label}</p>
              <p className="text-sm font-semibold text-foreground">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Feature cards */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Fitur Dashboard
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          {features.map(({ icon: Icon, title, desc, to, color, bg }) => (
            <Link key={to} to={to}>
              <Card className="group h-full hover:border-border/80 transition-all hover:-translate-y-0.5">
                <CardContent className="pt-5 flex gap-4">
                  <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-4 h-4 ${color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                      {title}
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{desc}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Alur Penelitian */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Alur Penelitian
        </p>
        <div className="flex flex-wrap gap-0">
          {[
            'Pengumpulan Data',
            'Pra-pemrosesan',
            'Pembagian Data',
            'Pembentukan Sequence',
            'Pelatihan LSTM',
            'Evaluasi Model',
            'Dashboard Visualisasi',
          ].map((step, i, arr) => (
            <div key={step} className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary">
                  {i + 1}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 text-center max-w-[70px]">
                  {step}
                </p>
              </div>
              {i < arr.length - 1 && (
                <div className="w-8 h-px bg-border mx-1 mb-5" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
