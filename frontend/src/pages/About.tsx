import { BookOpen, Globe, Leaf } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function About() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-foreground">Tentang Penelitian</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Informasi tentang penelitian dan pengembang sistem
        </p>
      </div>

      {/* Research card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Detail Penelitian</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Judul</p>
              <p className="text-sm font-semibold text-foreground mt-0.5 leading-relaxed">
                Prediksi Harga Saham PT Industri Jamu dan Farmasi Sido Muncul Tbk (SIDO) dalam Indeks
                SRI-KEHATI Menggunakan Long Short-Term Memory (LSTM) untuk Investasi Berkelanjutan
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              {[
                ['Peneliti', 'Suci Aini Aritonang'],
                ['NIM', '2209010220'],
                ['Program Studi', 'Sistem Informasi'],
                ['Fakultas', 'Fakultas Ilmu Komputer dan Teknologi Informasi — UMSU'],
                ['Tahun', '2026'],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-[11px] text-muted-foreground">{label}</p>
                  <p className="font-medium text-foreground mt-0.5 text-sm">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Badges info */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { icon: Globe, label: 'Objek Penelitian', value: 'SIDO.JK · Indeks SRI-KEHATI', color: 'text-blue-400', bg: 'bg-blue-400/10' },
          { icon: Leaf, label: 'Prinsip', value: 'ESG · Sustainable & Responsible Investment', color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
          { icon: BookOpen, label: 'Metode', value: 'LSTM · Deep Learning · Time Series', color: 'text-violet-400', bg: 'bg-violet-400/10' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <Card key={label}>
            <CardContent className="pt-4 flex items-start gap-3">
              <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">{label}</p>
                <p className="text-xs font-medium text-foreground mt-0.5 leading-relaxed">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Methodology */}
      <Card>
        <CardHeader>
          <CardTitle>Metodologi Penelitian</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              {
                title: '📥 Data',
                items: [
                  'Sumber: Yahoo Finance (yfinance)',
                  'Ticker: SIDO.JK',
                  'Periode: 1 Jan 2020 – 31 Des 2025',
                  'Fitur: Close Price (harga penutupan)',
                  'Total: ±1.460 hari perdagangan',
                ],
              },
              {
                title: '⚙️ Preprocessing',
                items: [
                  'Pembersihan missing value & duplikasi',
                  'Normalisasi MinMaxScaler [0, 1]',
                  'Pembentukan sequence (sliding window)',
                  'Split: 80% training / 20% testing',
                ],
              },
              {
                title: '🧠 Model LSTM',
                items: [
                  'Layer 1: LSTM(units) + Dropout(0.2)',
                  'Layer 2: LSTM(units/2) + Dropout(0.2)',
                  'Layer 3: Dense(dense_units, relu)',
                  'Output: Dense(1)',
                  'Optimizer: Adam · Loss: MSE',
                ],
              },
              {
                title: '📊 Evaluasi',
                items: [
                  'RMSE: Root Mean Square Error',
                  'MAPE: Mean Absolute Percentage Error',
                  'Visualisasi: Kurva aktual vs prediksi',
                  'Dashboard: Read-only web interface',
                ],
              },
            ].map(({ title, items }) => (
              <div key={title} className="rounded-lg border border-border p-4">
                <p className="font-semibold text-foreground text-sm mb-2">{title}</p>
                <ul className="space-y-1">
                  {items.map((item) => (
                    <li key={item} className="text-xs flex items-start gap-1.5">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tech stack */}
      <Card>
        <CardHeader>
          <CardTitle>Stack Teknologi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2">Backend (Machine Learning)</p>
              <div className="flex flex-wrap gap-2">
                {['Python 3.12', 'FastAPI', 'TensorFlow / Keras', 'scikit-learn', 'yfinance', 'NumPy', 'Pandas', 'Uvicorn'].map(t => (
                  <Badge key={t} variant="outline">{t}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2">Frontend (Dashboard)</p>
              <div className="flex flex-wrap gap-2">
                {['React 19', 'TypeScript', 'Vite 6', 'Tailwind CSS', 'Recharts', 'Zustand', 'React Router v7', 'Axios'].map(t => (
                  <Badge key={t} variant="outline">{t}</Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  )
}
