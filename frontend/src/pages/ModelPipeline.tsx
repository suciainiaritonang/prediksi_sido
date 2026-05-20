import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Database,
  Filter,
  Layers,
  Loader2,
  Play,
  Scissors,
  Shuffle,
  ZapIcon,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { modelApi, stockApi } from '@/services/api'
import { useStore } from '@/store'
import type { PreprocessInfo, TrainConfig } from '@/types'
import { DEFAULT_TRAIN_CONFIG } from '@/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { LossChart } from '@/components/charts/LossChart'
import { formatIDR, formatNumber } from '@/lib/utils'

type StepId = 1 | 2 | 3 | 4 | 5 | 6
type StepStatus = 'idle' | 'running' | 'done' | 'error'

interface StepState {
  status: StepStatus
  error?: string
}

const STEPS = [
  { id: 1 as StepId, icon: Database, label: 'Pengumpulan Data', desc: 'Ambil data historis SIDO.JK dari Yahoo Finance' },
  { id: 2 as StepId, icon: Filter, label: 'Pra-pemrosesan', desc: 'Bersihkan data dan normalisasi dengan MinMaxScaler' },
  { id: 3 as StepId, icon: Scissors, label: 'Pembagian Data', desc: 'Split 80% training / 20% testing' },
  { id: 4 as StepId, icon: Shuffle, label: 'Pembentukan Sequence', desc: 'Buat sliding window dengan time step tertentu' },
  { id: 5 as StepId, icon: Layers, label: 'Konfigurasi & Pelatihan', desc: 'Atur hyperparameter dan latih model LSTM' },
  { id: 6 as StepId, icon: ZapIcon, label: 'Evaluasi & Hasil', desc: 'Hitung RMSE dan MAPE pada data pengujian' },
]

function ConfigField({
  label,
  name,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string
  name: keyof TrainConfig
  value: number
  min: number
  max: number
  step?: number
  onChange: (patch: Partial<TrainConfig>) => void
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-foreground font-mono font-medium">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange({ [name]: Number(e.target.value) })}
        className="w-full h-1.5 appearance-none rounded-full bg-secondary accent-primary cursor-pointer"
      />
    </div>
  )
}

export function ModelPipeline() {
  const {
    stockData,
    setStockData,
    trainConfig,
    setTrainConfig,
    isTraining,
    trainingProgress,
    trainResult,
    trainingError,
    setIsTraining,
    addEpochProgress,
    setTrainResult,
    setTrainingError,
    resetTraining,
    setPreprocessInfo,
    preprocessInfo,
  } = useStore()

  const [steps, setSteps] = useState<Record<StepId, StepState>>({
    1: { status: 'idle' },
    2: { status: 'idle' },
    3: { status: 'idle' },
    4: { status: 'idle' },
    5: { status: 'idle' },
    6: { status: 'idle' },
  })

  const [activeStep, setActiveStep] = useState<StepId>(1)
  const navigate = useNavigate()
  const cleanupRef = useRef<(() => void) | null>(null)

  const setStep = (id: StepId, state: Partial<StepState>) =>
    setSteps((s) => ({ ...s, [id]: { ...s[id], ...state } }))

  // Step 1 — fetch data
  const runStep1 = async () => {
    setStep(1, { status: 'running' })
    try {
      const res = await stockApi.getData()
      setStockData(res.data, res.statistics)
      setStep(1, { status: 'done' })
      setActiveStep(2)
    } catch (err: any) {
      setStep(1, { status: 'error', error: String(err?.response?.data?.detail ?? err) })
    }
  }

  // Step 2 + 3 + 4 — preprocess
  const runStep234 = async () => {
    setStep(2, { status: 'running' })
    try {
      const info = await modelApi.preprocess(trainConfig.time_step, trainConfig.train_ratio)
      setPreprocessInfo(info)
      setStep(2, { status: 'done' })
      setStep(3, { status: 'done' })
      setStep(4, { status: 'done' })
      setActiveStep(5)
    } catch (err: any) {
      setStep(2, { status: 'error', error: String(err?.response?.data?.detail ?? err) })
    }
  }

  // Step 5 — train
  const runStep5 = () => {
    resetTraining()
    setIsTraining(true)
    setStep(5, { status: 'running' })
    setStep(6, { status: 'idle' })

    cleanupRef.current = modelApi.startTraining(trainConfig, {
      onEpoch: addEpochProgress,
      onDone: (result) => {
        setTrainResult(result)
        setStep(5, { status: 'done' })
        setStep(6, { status: 'done' })
        setActiveStep(6)
      },
      onError: (msg) => {
        setTrainingError(msg)
        setStep(5, { status: 'error', error: msg })
      },
    })
  }

  // Auto-advance if stock already loaded
  useEffect(() => {
    if (stockData) setStep(1, { status: 'done' })
  }, [stockData])

  const currentEpoch = trainingProgress.length
  const lastLoss = trainingProgress[trainingProgress.length - 1]
  const lossHistory = trainingProgress.map((p) => p.loss)
  const valLossHistory = trainingProgress.map((p) => p.val_loss)

  const StepIcon = ({ id, status }: { id: StepId; status: StepStatus }) => {
    if (status === 'done') return <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
    if (status === 'running') return <Loader2 className="w-5 h-5 text-primary animate-spin shrink-0" />
    if (status === 'error') return <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
    return (
      <div className="w-5 h-5 rounded-full border-2 border-border flex items-center justify-center text-[10px] font-bold text-muted-foreground shrink-0">
        {id}
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-foreground">Alur Model LSTM</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Ikuti setiap tahap dari pengumpulan data hingga evaluasi model secara step-by-step
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Steps column */}
        <div className="lg:col-span-2 space-y-3">
          {STEPS.map(({ id, icon: Icon, label, desc }) => {
            const { status, error } = steps[id]
            const isActive = activeStep === id
            const isExpandable = status === 'done' || isActive || status === 'running'

            return (
              <Card
                key={id}
                className={`transition-all cursor-pointer ${isActive ? 'border-primary/50 glow-blue' : 'hover:border-border/80'}`}
                onClick={() => setActiveStep(id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <StepIcon id={id} status={status} />
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-sm">{label}</CardTitle>
                      <CardDescription className="text-[11px]">{desc}</CardDescription>
                    </div>
                    {status === 'done' && <Badge variant="success" className="shrink-0">Selesai</Badge>}
                    {status === 'error' && <Badge variant="destructive" className="shrink-0">Error</Badge>}
                    <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isActive ? 'rotate-90' : ''}`} />
                  </div>
                </CardHeader>

                {isActive && (
                  <CardContent className="pt-0 space-y-4">
                    {/* Step 1 content */}
                    {id === 1 && (
                      <div className="space-y-3">
                        {stockData ? (
                          <div className="space-y-2">
                            <p className="text-xs text-emerald-400 font-medium">✓ Data berhasil dimuat</p>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div className="bg-muted/40 rounded-lg p-2.5">
                                <p className="text-muted-foreground">Total Baris</p>
                                <p className="font-semibold mt-0.5">{stockData.total_records} hari</p>
                              </div>
                              <div className="bg-muted/40 rounded-lg p-2.5">
                                <p className="text-muted-foreground">Periode</p>
                                <p className="font-semibold mt-0.5">{stockData.start_date.slice(0,4)} – {stockData.end_date.slice(0,4)}</p>
                              </div>
                              <div className="bg-muted/40 rounded-lg p-2.5">
                                <p className="text-muted-foreground">Harga Awal</p>
                                <p className="font-semibold mt-0.5">{formatIDR(stockData.close[0])}</p>
                              </div>
                              <div className="bg-muted/40 rounded-lg p-2.5">
                                <p className="text-muted-foreground">Harga Akhir</p>
                                <p className="font-semibold mt-0.5">{formatIDR(stockData.close[stockData.close.length - 1])}</p>
                              </div>
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                              Fitur yang digunakan: <span className="text-foreground font-medium">Close Price</span> (harga penutupan harian)
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <p className="text-xs text-muted-foreground">
                              Data historis SIDO.JK akan diambil dari Yahoo Finance menggunakan library{' '}
                              <span className="font-mono text-foreground">yfinance</span>.
                            </p>
                            <Button
                              size="sm"
                              onClick={(e) => { e.stopPropagation(); runStep1() }}
                              loading={status === 'running'}
                            >
                              <Database className="w-3.5 h-3.5" /> Ambil Data SIDO.JK
                            </Button>
                          </div>
                        )}
                        {error && <p className="text-xs text-destructive">{error}</p>}
                      </div>
                    )}

                    {/* Step 2-4 content */}
                    {id === 2 && (
                      <div className="space-y-3">
                        {preprocessInfo ? (
                          <div className="space-y-2">
                            <p className="text-xs text-emerald-400 font-medium">✓ Preprocessing selesai</p>
                            <div className="rounded-lg bg-muted/40 p-3 font-mono text-xs space-y-1">
                              <p><span className="text-muted-foreground">MinMaxScaler range:</span> [0, 1]</p>
                              <p><span className="text-muted-foreground">Nilai minimum asli:</span> {formatIDR(preprocessInfo.scaler_params.min_)}</p>
                              <p><span className="text-muted-foreground">Nilai maksimum asli:</span> {formatIDR(preprocessInfo.scaler_params.max_)}</p>
                              <p><span className="text-muted-foreground">Contoh normalisasi:</span> [{preprocessInfo.normalized_preview.slice(0,5).map(v => v.toFixed(4)).join(', ')}…]</p>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <p className="text-xs text-muted-foreground">
                              Data dibersihkan dari missing value, lalu dinormalisasi ke rentang [0,1] menggunakan <span className="font-mono text-foreground">MinMaxScaler</span>.
                            </p>
                            {!stockData && <p className="text-xs text-amber-400">⚠ Selesaikan Step 1 terlebih dahulu.</p>}
                            {stockData && (
                              <Button size="sm" onClick={(e) => { e.stopPropagation(); runStep234() }} loading={status === 'running'}>
                                <Filter className="w-3.5 h-3.5" /> Jalankan Preprocessing
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Step 3 */}
                    {id === 3 && preprocessInfo && (
                      <div className="space-y-3">
                        <p className="text-xs text-emerald-400 font-medium">✓ Data dibagi</p>
                        <div className="rounded-lg overflow-hidden border border-border">
                          <div className="flex text-xs font-medium">
                            <div
                              className="bg-blue-500/20 text-blue-400 text-center py-2 flex-shrink-0"
                              style={{ width: `${trainConfig.train_ratio * 100}%` }}
                            >
                              Training ({Math.round(trainConfig.train_ratio * 100)}%)<br />
                              <span className="font-normal">{preprocessInfo.train_size} data</span>
                            </div>
                            <div className="bg-emerald-500/20 text-emerald-400 text-center py-2 flex-1">
                              Testing ({Math.round((1 - trainConfig.train_ratio) * 100)}%)<br />
                              <span className="font-normal">{preprocessInfo.test_size} data</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Step 4 */}
                    {id === 4 && preprocessInfo && (
                      <div className="space-y-3">
                        <p className="text-xs text-emerald-400 font-medium">✓ Sequence dibentuk</p>
                        <div className="rounded-lg bg-muted/40 p-3 font-mono text-xs space-y-1">
                          <p><span className="text-muted-foreground">Time Step:</span> {preprocessInfo.time_step} hari</p>
                          <p><span className="text-muted-foreground">Total Sequences:</span> {preprocessInfo.total_sequences}</p>
                          <p><span className="text-muted-foreground">Input shape:</span> ({preprocessInfo.time_step}, 1)</p>
                        </div>
                        <div className="flex flex-col gap-1">
                          {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="flex items-center gap-1 text-[10px]">
                              <span className="text-muted-foreground w-12">X[{i}]:</span>
                              <div className="flex gap-0.5">
                                {Array.from({ length: 8 }).map((_, j) => (
                                  <div
                                    key={j}
                                    className={`w-4 h-4 rounded text-center leading-4 ${j < 7 ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'}`}
                                  >
                                    {j < 7 ? 'd' : 'y'}
                                  </div>
                                ))}
                              </div>
                              <span className="text-muted-foreground ml-1">+{i} hari</span>
                            </div>
                          ))}
                          <p className="text-[10px] text-muted-foreground italic ml-12">…(pola geser 1 hari setiap iterasi)</p>
                        </div>
                      </div>
                    )}

                    {/* Step 5 — Train */}
                    {id === 5 && (
                      <div className="space-y-4">
                        {!isTraining && !trainResult && (
                          <div className="space-y-3">
                            <p className="text-xs text-muted-foreground">Arsitektur model yang akan dilatih:</p>
                            <div className="rounded-lg bg-muted/40 p-3 font-mono text-xs space-y-1">
                              <p className="text-blue-400">LSTM({trainConfig.lstm_units}, return_sequences=True)</p>
                              <p className="text-muted-foreground ml-2">Dropout(0.2)</p>
                              <p className="text-blue-400">LSTM({Math.floor(trainConfig.lstm_units / 2)}, return_sequences=False)</p>
                              <p className="text-muted-foreground ml-2">Dropout(0.2)</p>
                              <p className="text-violet-400">Dense({trainConfig.dense_units}, activation='relu')</p>
                              <p className="text-emerald-400">Dense(1) ← output</p>
                              <p className="text-muted-foreground mt-1">optimizer = Adam(lr={trainConfig.learning_rate})</p>
                              <p className="text-muted-foreground">loss = MSE</p>
                            </div>
                            {!preprocessInfo && (
                              <p className="text-xs text-amber-400">⚠ Selesaikan Step 2–4 terlebih dahulu.</p>
                            )}
                            {preprocessInfo && (
                              <Button
                                onClick={(e) => { e.stopPropagation(); runStep5() }}
                                className="w-full"
                              >
                                <Play className="w-4 h-4" /> Mulai Pelatihan
                              </Button>
                            )}
                          </div>
                        )}

                        {isTraining && (
                          <div className="space-y-3">
                            <div className="flex justify-between text-xs">
                              <span className="text-muted-foreground">Progress Pelatihan</span>
                              <span className="text-foreground font-mono">
                                Epoch {currentEpoch} / {trainConfig.epochs}
                              </span>
                            </div>
                            <Progress value={currentEpoch} max={trainConfig.epochs} />
                            {lastLoss && (
                              <div className="grid grid-cols-3 gap-2 text-xs">
                                <div className="bg-muted/40 rounded p-2">
                                  <p className="text-muted-foreground">Loss</p>
                                  <p className="font-mono font-medium text-blue-400">{lastLoss.loss.toFixed(6)}</p>
                                </div>
                                <div className="bg-muted/40 rounded p-2">
                                  <p className="text-muted-foreground">Val Loss</p>
                                  <p className="font-mono font-medium text-amber-400">{lastLoss.val_loss.toFixed(6)}</p>
                                </div>
                                <div className="bg-muted/40 rounded p-2">
                                  <p className="text-muted-foreground">MAE</p>
                                  <p className="font-mono font-medium text-violet-400">{lastLoss.mae.toFixed(6)}</p>
                                </div>
                              </div>
                            )}
                            {lossHistory.length > 1 && (
                              <LossChart
                                lossHistory={lossHistory}
                                valLossHistory={valLossHistory}
                                height={180}
                                animated
                              />
                            )}
                          </div>
                        )}

                        {trainResult && !isTraining && (
                          <div className="space-y-2">
                            <p className="text-xs text-emerald-400 font-medium">✓ Pelatihan selesai</p>
                            <LossChart
                              lossHistory={trainResult.loss_history}
                              valLossHistory={trainResult.val_loss_history}
                              height={180}
                            />
                          </div>
                        )}

                        {trainingError && (
                          <div className="flex gap-2 p-2 rounded bg-destructive/10 border border-destructive/20 text-xs text-destructive">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            {trainingError}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Step 6 */}
                    {id === 6 && trainResult && (
                      <div className="space-y-3">
                        <p className="text-xs text-emerald-400 font-medium">✓ Evaluasi selesai</p>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-3 text-center">
                            <p className="text-[10px] text-muted-foreground">RMSE</p>
                            <p className="text-xl font-bold text-blue-400 font-mono">{trainResult.rmse.toFixed(2)}</p>
                            <p className="text-[10px] text-muted-foreground">Satuan: IDR</p>
                          </div>
                          <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-center">
                            <p className="text-[10px] text-muted-foreground">MAPE</p>
                            <p className="text-xl font-bold text-emerald-400 font-mono">{trainResult.mape.toFixed(2)}%</p>
                            <p className="text-[10px] text-muted-foreground">{trainResult.mape_interpretation.split('(')[0].trim()}</p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => navigate('/results')}
                        >
                          Lihat Hasil Prediksi Lengkap →
                        </Button>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>

        {/* Config sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-primary" /> Konfigurasi Hyperparameter
              </CardTitle>
              <CardDescription>Sesuaikan parameter sebelum melatih model</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ConfigField label="LSTM Units" name="lstm_units" value={trainConfig.lstm_units} min={16} max={256} step={8} onChange={setTrainConfig} />
              <ConfigField label="Dense Units" name="dense_units" value={trainConfig.dense_units} min={8} max={128} step={8} onChange={setTrainConfig} />
              <ConfigField label="Epochs" name="epochs" value={trainConfig.epochs} min={5} max={200} step={5} onChange={setTrainConfig} />
              <ConfigField label="Batch Size" name="batch_size" value={trainConfig.batch_size} min={8} max={128} step={8} onChange={setTrainConfig} />
              <ConfigField label="Time Step" name="time_step" value={trainConfig.time_step} min={10} max={120} step={10} onChange={setTrainConfig} />

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Learning Rate</span>
                  <span className="text-foreground font-mono font-medium">{trainConfig.learning_rate}</span>
                </div>
                <select
                  value={trainConfig.learning_rate}
                  onChange={(e) => setTrainConfig({ learning_rate: Number(e.target.value) })}
                  className="w-full bg-secondary border border-border rounded-md text-xs px-2 py-1.5 text-foreground"
                >
                  {[0.0001, 0.0005, 0.001, 0.005, 0.01].map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Train Ratio</span>
                  <span className="text-foreground font-mono font-medium">{trainConfig.train_ratio}</span>
                </div>
                <select
                  value={trainConfig.train_ratio}
                  onChange={(e) => setTrainConfig({ train_ratio: Number(e.target.value) })}
                  className="w-full bg-secondary border border-border rounded-md text-xs px-2 py-1.5 text-foreground"
                >
                  {[0.7, 0.75, 0.8, 0.85, 0.9].map((v) => (
                    <option key={v} value={v}>{v * 100}% / {(1 - v) * 100}%</option>
                  ))}
                </select>
              </div>

              <div className="pt-2 border-t border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => setTrainConfig(DEFAULT_TRAIN_CONFIG)}
                >
                  Reset ke Default
                </Button>
              </div>
            </CardContent>
          </Card>

          {isTraining && (
            <Card className="border-primary/30 glow-blue">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-sm font-medium text-primary mb-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Sedang Melatih…
                </div>
                <p className="text-xs text-muted-foreground">
                  Model sedang belajar dari {preprocessInfo?.train_size ?? '—'} data training.
                  Harap tunggu hingga selesai.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
