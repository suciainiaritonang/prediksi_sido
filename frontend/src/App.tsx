import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Home } from '@/pages/Home'
import { StockData } from '@/pages/StockData'
import { ModelPipeline } from '@/pages/ModelPipeline'
import { Results } from '@/pages/Results'
import { Forecast2026 } from '@/pages/Forecast2026'
import { LSTMTheory } from '@/pages/LSTMTheory'
import { About } from '@/pages/About'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/stock" element={<StockData />} />
          <Route path="/pipeline" element={<ModelPipeline />} />
          <Route path="/results" element={<Results />} />
          <Route path="/forecast" element={<Forecast2026 />} />
          <Route path="/theory" element={<LSTMTheory />} />
          <Route path="/about" element={<About />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
