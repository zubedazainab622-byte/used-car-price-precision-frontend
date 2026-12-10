import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { PredictPage } from './pages/PredictPage';
import { ResultsPage } from './pages/ResultsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ModelsPage } from './pages/ModelsPage';
import { HistoryPage } from './pages/HistoryPage';
import { fetchHealth, fetchModels } from './services/api';

export function App() {
  const [health, setHealth] = useState(null);
  const [modelsData, setModelsData] = useState(null);

  useEffect(() => {
    fetchHealth().then(setHealth).catch(() => setHealth({ model_loaded: false }));
    fetchModels().then(setModelsData).catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-[#070b14] text-slate-100">
        <Navbar health={health} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage health={health} modelsData={modelsData} />} />
            <Route path="/predict" element={<PredictPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/models" element={<ModelsPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
