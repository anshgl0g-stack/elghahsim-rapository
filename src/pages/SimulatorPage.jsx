import React, { useMemo, useState, useEffect } from "react";
import { t } from "../i18n.js";
import { loadPyodide, runPythonCode, isPyodideReady } from "../utils/pyodide.js";

const SIMULATION_CODE = `
import numpy as np

# Generate data
np.random.seed(42)
n = 40
X1 = np.random.rand(n)
X2 = np.random.rand(n)
y = (X1 + X2 > 1).astype(float)
X = np.column_stack([X1, X2, np.ones(n)])

# Training
w = np.zeros(3)
lr = {lr}
epochs = {epochs}

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

loss_history = []
acc_history = []

for epoch in range(epochs):
    z = X @ w
    y_pred = sigmoid(z)
    loss = -np.mean(y * np.log(y_pred + 1e-9) + (1 - y) * np.log(1 - y_pred + 1e-9))
    grad = X.T @ (y_pred - y) / n
    w -= lr * grad
    acc = np.mean((y_pred >= 0.5) == y)
    loss_history.append(float(loss))
    acc_history.append(float(acc * 100))

result = {
    "loss": loss_history,
    "acc": acc_history,
    "w1": float(w[0]),
    "w2": float(w[1]),
    "b": float(w[2]),
    "final_loss": float(loss_history[-1]),
    "final_acc": float(acc_history[-1])
}
result
`;

export default function SimulatorPage({ lang }) {
  const [lr, setLr] = useState(0.1);
  const [epochs, setEpochs] = useState(60);
  const [sim, setSim] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pyodideReady, setPyodideReady] = useState(false);
  const [usePyodide, setUsePyodide] = useState(true);

  useEffect(() => {
    if (usePyodide) {
      loadPyodide().then(() => setPyodideReady(true)).catch(() => setPyodideReady(false));
    } else {
      setPyodideReady(true);
    }
  }, [usePyodide]);

  useEffect(() => {
    if (loading) return;
    if (usePyodide && pyodideReady) {
      runPyodideSimulation();
    } else {
      runJSSimulation();
    }
  }, [lr, epochs, usePyodide, pyodideReady]);

  const runPyodideSimulation = async () => {
    setLoading(true);
    const code = SIMULATION_CODE.replace("{lr}", lr).replace("{epochs}", epochs);
    try {
      const result = await runPythonCode(code);
      if (result.success && result.result) {
        setSim(result.result);
      } else {
        console.warn("Pyodide failed, falling back to JS:", result.error);
        runJSSimulation();
      }
    } catch (e) {
      console.error("Pyodide error:", e);
      runJSSimulation();
    } finally {
      setLoading(false);
    }
  };

  const runJSSimulation = () => {
    const result = trainSimulationJS(lr, epochs);
    setSim(result);
    setLoading(false);
  };

  if (!sim) {
    return (
      <div className="page">
        <h1>🧪 {lang === "ar" ? "المحاكي" : "Simulator"}</h1>
        <p className="page-sub">{lang === "ar" ? "جاري تحميل المحاكي..." : "Loading simulator..."}</p>
        <div className="spinner" style={{ margin: "2rem auto" }} />
      </div>
    );
  }

  const W = 620, H = 300, P = 40;
  const maxLoss = Math.max(0.001, ...sim.loss);
  const lx = (i) => P + (i / Math.max(1, sim.loss.length - 1)) * (W - 2 * P);
  const ly = (v) => H - P - (v / maxLoss) * (H - 2 * P);
  const lossPts = sim.loss.map((v, i) => `${lx(i)},${ly(v)}`).join(" ");
  const accPts = sim.acc.map((v, i) => `${lx(i)},${H - P - (v / 100) * (H - 2 * P)}`).join(" ");

  return (
    <div className="page">
      <h1>🧪 {lang === "ar" ? "المحاكي" : "Simulator"}</h1>
      <p className="page-sub">{lang === "ar" ? "درّب نموذجاً حقيقياً وغيّر Learning Rate و Epochs وشاهد الخسارة والدقة لحظياً" : "Train a real model, change Learning Rate & Epochs and watch Loss and Accuracy live"}</p>

      <div className="sim-card">
        <div className="sim-controls">
          <label className="slider">{lang === "ar" ? "معدل التعلم" : "Learning Rate"} <b>{lr.toFixed(2)}</b>
            <input type="range" min="0.01" max="1" step="0.01" value={lr} onChange={(e) => setLr(parseFloat(e.target.value))} />
          </label>
          <label className="slider">{lang === "ar" ? "عدد الدورات" : "Epochs"} <b>{epochs}</b>
            <input type="range" min="5" max="200" step="5" value={epochs} onChange={(e) => setEpochs(parseInt(e.target.value, 10))} />
          </label>
          <label className="slider" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <input type="checkbox" checked={usePyodide} onChange={(e) => setUsePyodide(e.target.checked)} />
            <span>{lang === "ar" ? "استخدام Pyodide (NumPy الحقيقي)" : "Use Pyodide (Real NumPy)"}</span>
            {usePyodide && !pyodideReady && <span className="spinner" style={{ width: "14px", height: "14px" }} />}
          </label>
        </div>

        {loading && <div className="loading-overlay"><div className="spinner" /></div>}

        <div className="kv">
          <div>{lang === "ar" ? "الخسارة النهائية" : "Final Loss"} = {sim.final_loss !== undefined ? sim.final_loss.toFixed(4) : sim.loss[sim.loss.length - 1].toFixed(4)}</div>
          <div>{lang === "ar" ? "الدقة النهائية" : "Final Accuracy"} = {sim.final_acc !== undefined ? sim.final_acc.toFixed(1) : sim.acc[sim.acc.length - 1].toFixed(1)}%</div>
          <div>w1={sim.w1.toFixed(2)} w2={sim.w2.toFixed(2)} b={sim.b.toFixed(2)}</div>
        </div>

        <svg width={W} height={H} className="sim-svg">
          <rect x="0" y="0" width={W} height={H} fill="#fff" stroke="#000" strokeWidth="2" rx="12" />
          {[0, 0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1={P} y1={P + f * (H - 2 * P)} x2={W - P} y2={P + f * (H - 2 * P)} stroke="#eee" />)}
          <polyline points={lossPts} fill="none" stroke="#dc2626" strokeWidth="3" />
          <polyline points={accPts} fill="none" stroke="#16a34a" strokeWidth="3" />
          <text x={P} y={P - 8} fontSize="12" fill="#dc2626">Loss</text>
          <text x={P + 60} y={P - 8} fontSize="12" fill="#16a34a">Accuracy %</text>
        </svg>
        <p className="muted">{lang === "ar" ? "الأحمر = الخسارة (تنخفض)، الأخضر = الدقة (ترتفع)" : "Red = Loss (drops), Green = Accuracy (rises)"}</p>
        {usePyodide && pyodideReady && <p className="muted" style={{ color: "var(--success)" }}>{lang === "ar" ? "✅ يعمل بواسطة Pyodide (NumPy حقيقي في المتصفح)" : "✅ Powered by Pyodide (Real NumPy in browser)"}</p>}
      </div>
    </div>
  );
}

function trainSimulationJS(lr, epochs) {
  let w1 = 0, w2 = 0, b = 0;
  const data = [];
  for (let i = 0; i < 40; i++) {
    const x1 = Math.random(), x2 = Math.random();
    const label = x1 + x2 > 1 ? 1 : 0;
    data.push([x1, x2, label]);
  }
  const loss = [], acc = [];
  for (let e = 0; e < epochs; e++) {
    let gw1 = 0, gw2 = 0, gb = 0, l = 0, correct = 0;
    for (const [x1, x2, y] of data) {
      const z = w1 * x1 + w2 * x2 + b;
      const p = 1 / (1 + Math.exp(-z));
      const err = p - y;
      gw1 += err * x1; gw2 += err * x2; gb += err;
      l += -(y * Math.log(p + 1e-9) + (1 - y) * Math.log(1 - p + 1e-9));
      if ((p >= 0.5 ? 1 : 0) === y) correct++;
    }
    const n = data.length;
    w1 -= lr * gw1 / n; w2 -= lr * gw2 / n; b -= lr * gb / n;
    loss.push(l / n);
    acc.push((correct / n) * 100);
  }
  return { loss, acc, w1, w2, b, final_loss: loss[loss.length - 1], final_acc: acc[acc.length - 1] };
}