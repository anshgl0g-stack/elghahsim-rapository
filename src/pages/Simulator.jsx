import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut, Scatter } from 'react-chartjs-2';
import Loading from '../components/Loading';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: { color: 'var(--text-secondary)', font: { family: 'Cairo, Inter' } }
    },
    tooltip: {
      backgroundColor: 'var(--bg-card)',
      borderColor: 'var(--border)',
      borderWidth: 1,
      titleColor: 'var(--text-primary)',
      bodyColor: 'var(--text-secondary)'
    }
  },
  scales: {
    x: { grid: { color: 'var(--border)' }, ticks: { color: 'var(--text-muted)' } },
    y: { grid: { color: 'var(--border)' }, ticks: { color: 'var(--text-muted)' } }
  }
};

const COLORS = {
  primary: 'rgb(0, 212, 170)',
  secondary: 'rgb(0, 180, 216)',
  accent: 'rgb(255, 165, 2)',
  error: 'rgb(255, 71, 87)',
  success: 'rgb(0, 212, 170)'
};

export default function Simulator() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('training');
  const [training, setTraining] = useState(false);
  const [progress, setProgress] = useState(0);
  const [epoch, setEpoch] = useState(0);
  const [logs, setLogs] = useState([]);
  const [metrics, setMetrics] = useState({
    loss: [],
    accuracy: [],
    valLoss: [],
    valAccuracy: []
  });
  const [params, setParams] = useState({
    epochs: 50,
    batchSize: 32,
    learningRate: 0.001,
    optimizer: 'adam',
    modelType: 'neural_net'
  });
  const intervalRef = useRef(null);

  const tabs = [
    { id: 'training', label: t('simulator.training'), icon: 'play' },
    { id: 'evaluation', label: t('simulator.evaluation'), icon: 'check-circle' },
    { id: 'visualization', label: t('simulator.visualization'), icon: 'bar-chart' }
  ];

  const addLog = (msg, type = 'info') => {
    setLogs(prev => [...prev, { id: Date.now(), msg, type }].slice(-50));
  };

  const startTraining = () => {
    if (training) return;
    setTraining(true);
    setProgress(0);
    setEpoch(0);
    setMetrics({ loss: [], accuracy: [], valLoss: [], valAccuracy: [] });
    setLogs([]);
    addLog('Training started...', 'success');

    intervalRef.current = setInterval(() => {
      setEpoch(prev => {
        const next = prev + 1;
        const prog = (next / params.epochs) * 100;
        setProgress(prog);

        const loss = Math.max(0.01, 2.5 * Math.exp(-next / 15) + Math.random() * 0.1);
        const acc = Math.min(0.99, 1 - Math.exp(-next / 10) + Math.random() * 0.02);
        const valLoss = loss + Math.random() * 0.15;
        const valAcc = Math.max(0, acc - Math.random() * 0.05);

        setMetrics(m => ({
          loss: [...m.loss, loss],
          accuracy: [...m.accuracy, acc],
          valLoss: [...m.valLoss, valLoss],
          valAccuracy: [...m.valAccuracy, valAcc]
        }));

        if (next % 5 === 0) {
          addLog(`Epoch ${next}/${params.epochs} - loss: ${loss.toFixed(4)}, acc: ${(acc * 100).toFixed(2)}%`, 'info');
        }

        if (next >= params.epochs) {
          clearInterval(intervalRef.current);
          setTraining(false);
          addLog('Training completed!', 'success');
          addLog(`Final accuracy: ${(acc * 100).toFixed(2)}%`, 'success');
        }
        return next;
      });
    }, 200);
  };

  const stopTraining = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTraining(false);
    addLog('Training stopped by user', 'warning');
  };

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const lossData = {
    labels: metrics.loss.map((_, i) => `Epoch ${i + 1}`),
    datasets: [
      { label: 'Training Loss', data: metrics.loss, borderColor: COLORS.primary, backgroundColor: `${COLORS.primary}20`, fill: true, tension: 0.3 },
      { label: 'Validation Loss', data: metrics.valLoss, borderColor: COLORS.error, backgroundColor: `${COLORS.error}20`, fill: true, tension: 0.3 }
    ]
  };

  const accuracyData = {
    labels: metrics.accuracy.map((_, i) => `Epoch ${i + 1}`),
    datasets: [
      { label: 'Training Accuracy', data: metrics.accuracy.map(v => v * 100), borderColor: COLORS.success, backgroundColor: `${COLORS.success}20`, fill: true, tension: 0.3 },
      { label: 'Validation Accuracy', data: metrics.valAccuracy.map(v => v * 100), borderColor: COLORS.secondary, backgroundColor: `${COLORS.secondary}20`, fill: true, tension: 0.3 }
    ]
  };

  const confusionData = {
    labels: ['Class 0', 'Class 1', 'Class 2'],
    datasets: [{
      label: 'Predictions',
      data: [
        [45, 3, 2],
        [4, 42, 4],
        [1, 5, 44]
      ],
      backgroundColor: [
        ['rgba(0,212,170,0.8)', 'rgba(255,71,87,0.3)', 'rgba(255,71,87,0.3)'],
        ['rgba(255,71,87,0.3)', 'rgba(0,212,170,0.8)', 'rgba(255,71,87,0.3)'],
        ['rgba(255,71,87,0.3)', 'rgba(255,71,87,0.3)', 'rgba(0,212,170,0.8)']
      ]
    }]
  };

  const rocData = {
    labels: Array.from({ length: 11 }, (_, i) => (i * 0.1).toFixed(1)),
    datasets: [{
      label: 'ROC Curve (AUC = 0.96)',
      data: [0, 0.15, 0.35, 0.55, 0.72, 0.83, 0.91, 0.96, 0.98, 0.99, 1],
      borderColor: COLORS.accent,
      backgroundColor: `${COLORS.accent}20`,
      fill: true,
      tension: 0.4
    }]
  };

  const featureData = {
    labels: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4', 'Feature 5', 'Feature 6', 'Feature 7', 'Feature 8'],
    datasets: [{
      label: 'Importance',
      data: [0.28, 0.22, 0.18, 0.12, 0.09, 0.06, 0.03, 0.02],
      backgroundColor: 'rgba(0, 212, 170, 0.7)',
      borderColor: 'rgb(0, 212, 170)',
      borderWidth: 1
    }]
  };

  return (
    <div className="container">
      <header className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{t('simulator.title')}</h1>
        <p className="text-[var(--text-secondary)]">{t('simulator.subtitle')}</p>
      </header>

      <div className="card mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex gap-1 bg-[var(--bg-tertiary)] rounded-lg p-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-[var(--accent)] text-black'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t(`simulator.${tab.id}`)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm text-[var(--text-secondary)]">{t('simulator.epochs')}</label>
              <input type="number" value={params.epochs} onChange={e => setParams(p => ({ ...p, epochs: parseInt(e.target.value) }))} min="1" max="500" className="w-20" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-[var(--text-secondary)]">{t('simulator.batchSize')}</label>
              <select value={params.batchSize} onChange={e => setParams(p => ({ ...p, batchSize: parseInt(e.target.value) }))} className="w-24">
                <option value="16">16</option>
                <option value="32">32</option>
                <option value="64">64</option>
                <option value="128">128</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-[var(--text-secondary)]">{t('simulator.learningRate')}</label>
              <select value={params.learningRate} onChange={e => setParams(p => ({ ...p, learningRate: parseFloat(e.target.value) }))} className="w-28">
                <option value="0.01">0.01</option>
                <option value="0.001">0.001</option>
                <option value="0.0001">0.0001</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-[var(--text-secondary)]">{t('simulator.optimizer')}</label>
              <select value={params.optimizer} onChange={e => setParams(p => ({ ...p, optimizer: e.target.value }))} className="w-32">
                <option value="adam">Adam</option>
                <option value="sgd">SGD</option>
                <option value="rmsprop">RMSprop</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button onClick={startTraining} disabled={training} className="btn btn-primary">
            {training ? t('simulator.pause') : t('simulator.startTraining')}
          </button>
          <button onClick={stopTraining} disabled={!training} className="btn btn-danger">
            {t('simulator.stop')}
          </button>
        </div>

        {training && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">Epoch {epoch} / {params.epochs}</span>
              <span className="font-mono text-[var(--accent)]">{progress.toFixed(1)}%</span>
            </div>
            <div className="h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
              <div className="h-full bg-[var(--accent)] transition-all duration-200" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">{activeTab === 'training' ? t('simulator.charts.lossCurve') : activeTab === 'evaluation' ? t('simulator.charts.confusionMatrix') : t('simulator.charts.lossCurve')}</h3>
          <div style={{ height: '300px' }}>
            {activeTab === 'training' && <Line data={lossData} options={chartOptions} />}
            {activeTab === 'evaluation' && (
              <Scatter
                data={{
                  datasets: [{
                    label: 'Confusion Matrix',
                    data: confusionData.datasets[0].data.map((row, i) =>
                      row.map((val, j) => ({ x: j, y: i, v: val }))
                    ).flat().map(d => ({ x: d.x, y: d.y, r: d.v * 2 }))
                  }]
                }}
                options={{ ...chartOptions, scales: { ...chartOptions.scales, x: { ...chartOptions.scales.x, max: 2, min: 0 }, y: { ...chartOptions.scales.y, max: 2, min: 0 } } }}
              />
            )}
            {activeTab === 'visualization' && <Line data={lossData} options={chartOptions} />}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">{activeTab === 'training' ? t('simulator.charts.accuracyCurve') : activeTab === 'evaluation' ? t('simulator.charts.rocCurve') : t('simulator.charts.accuracyCurve')}</h3>
          <div style={{ height: '300px' }}>
            {activeTab === 'training' && <Line data={accuracyData} options={chartOptions} />}
            {activeTab === 'evaluation' && <Line data={rocData} options={chartOptions} />}
            {activeTab === 'visualization' && <Line data={accuracyData} options={chartOptions} />}
          </div>
        </div>

        <div className="card lg:col-span-2">
          <h3 className="font-semibold mb-4">{activeTab === 'visualization' ? t('simulator.charts.featureImportance') : t('simulator.charts.confusionMatrix')}</h3>
          <div style={{ height: '300px' }}>
            {activeTab === 'visualization' ? (
              <Bar data={featureData} options={{ ...chartOptions, indexAxis: 'y' }} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[var(--text-secondary)]">
                      <th className="p-2 text-left"></th>
                      {['Class 0', 'Class 1', 'Class 2'].map(c => <th key={c} className="p-2 text-center">{c}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {confusionData.datasets[0].data.map((row, i) => (
                      <tr key={i}>
                        <td className="p-2 font-medium">Class {i}</td>
                        {row.map((val, j) => (
                          <td key={j} className={`p-2 text-center ${i === j ? 'bg-[var(--success-muted)] text-[var(--success)] font-bold' : 'bg-[var(--error-muted)] text-[var(--error)]'}`}>
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card mt-6">
        <h3 className="font-semibold mb-4">Training Logs</h3>
        <div className="h-64 overflow-y-auto font-mono text-sm bg-[var(--bg-primary)] p-4 rounded">
          {logs.map(log => (
            <div key={log.id} className={`mb-1 ${log.type === 'success' ? 'text-[var(--success)]' : log.type === 'warning' ? 'text-[var(--warning)]' : log.type === 'error' ? 'text-[var(--error)]' : ''}`}>
              {log.msg}
            </div>
          ))}
          {logs.length === 0 && <p className="text-[var(--text-muted)]">No logs yet. Start training to see logs.</p>}
        </div>
      </div>
    </div>
  );
}