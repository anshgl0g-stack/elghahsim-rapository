import React, { useRef, useState, useEffect } from "react";
import { t } from "../i18n.js";
import { loadPyodide, runPythonCode, isPyodideReady } from "../utils/pyodide.js";

const EXAMPLES = {
  regression: `# Linear Regression with NumPy
import numpy as np

# Training data
X = np.array([1, 2, 3, 4, 5], dtype=float)
y = np.array([3.1, 5.0, 7.0, 9.2, 11.1], dtype=float)

# Simple gradient descent
w, b = 0.0, 0.0
lr = 0.1
epochs = 100

for epoch in range(epochs):
    y_pred = w * X + b
    loss = np.mean((y_pred - y) ** 2)
    dw = np.mean(2 * (y_pred - y) * X)
    db = np.mean(2 * (y_pred - y))
    w -= lr * dw
    b -= lr * db
    if epoch % 20 == 0:
        print(f"Epoch {epoch}: w={w:.3f}, b={b:.3f}, loss={loss:.4f}")

print(f"Final: w={w:.3f}, b={b:.3f}")
print(f"Predict(2.5) = {w*2.5 + b:.3f}")
print(f"Predict(4.0) = {w*4.0 + b:.3f}")`,
  classification: `# Logistic Regression with NumPy
import numpy as np

# Generate sample data
np.random.seed(42)
n = 40
X1 = np.random.rand(n)
X2 = np.random.rand(n)
y = (X1 + X2 > 1).astype(float)

# Add bias
X = np.column_stack([X1, X2, np.ones(n)])

# Initialize weights
w = np.zeros(3)
lr = 0.1
epochs = 100

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

for epoch in range(epochs):
    z = X @ w
    y_pred = sigmoid(z)
    loss = -np.mean(y * np.log(y_pred + 1e-9) + (1 - y) * np.log(1 - y_pred + 1e-9))
    grad = X.T @ (y_pred - y) / n
    w -= lr * grad
    if epoch % 20 == 0:
        acc = np.mean((y_pred >= 0.5) == y)
        print(f"Epoch {epoch}: loss={loss:.4f}, acc={acc:.2%}")

print(f"Final weights: {w}")
print(f"Final accuracy: {np.mean((sigmoid(X @ w) >= 0.5) == y):.2%}")`,
  stats: `# Statistics with NumPy & Pandas
import numpy as np
import pandas as pd

data = [3.1, 5.0, 7.0, 9.2, 11.1]
arr = np.array(data)

print(f"Mean: {np.mean(arr):.2f}")
print(f"Median: {np.median(arr):.2f}")
print(f"Std: {np.std(arr):.2f}")
print(f"Min: {np.min(arr):.2f}")
print(f"Max: {np.max(arr):.2f}")

# With Pandas
df = pd.DataFrame({"values": data})
print("\nPandas describe:")
print(df.describe())`,
  numpy_demo: `# NumPy Array Operations
import numpy as np

# Create arrays
a = np.array([1, 2, 3, 4, 5])
b = np.array([10, 20, 30, 40, 50])

print("Array a:", a)
print("Array b:", b)
print("a + b:", a + b)
print("a * b:", a * b)
print("a ** 2:", a ** 2)
print("Mean of a:", np.mean(a))
print("Std of a:", np.std(a))

# 2D arrays
matrix = np.array([[1, 2], [3, 4], [5, 6]])
print("\nMatrix shape:", matrix.shape)
print("Matrix:\\n", matrix)
print("Transpose:\\n", matrix.T)
print("Dot product:\\n", matrix @ matrix.T)`,
};

export default function TerminalLab({ lang }) {
  const [code, setCode] = useState(EXAMPLES.regression);
  const [out, setOut] = useState([{ cls: "ok", text: lang === "ar" ? "جاهز — اختر مثالاً أو اكتب كود Python ثم اضغط تشغيل" : "Ready — pick an example or write Python code then press Run" }]);
  const [mode, setMode] = useState("pyodide"); // "pyodide" or "builtin"
  const [pyodideStatus, setPyodideStatus] = useState("idle"); // idle, loading, ready, error
  const bodyRef = useRef(null);
  const gutterRef = useRef(null);
  const lineCount = code.split("\n").length;

  useEffect(() => {
    if (mode === "pyodide") {
      initPyodide();
    }
  }, [mode]);

  const initPyodide = async () => {
    if (isPyodideReady()) {
      setPyodideStatus("ready");
      return;
    }
    setPyodideStatus("loading");
    try {
      await loadPyodide();
      setPyodideStatus("ready");
    } catch (e) {
      setPyodideStatus("error");
      setOut([{ cls: "err", text: `Pyodide load failed: ${e.message}. Falling back to built-in interpreter.` }]);
      setMode("builtin");
    }
  };

  const run = async () => {
    if (mode === "pyodide") {
      await runPyodide();
    } else {
      runBuiltin();
    }
  };

  const runPyodide = async () => {
    if (!isPyodideReady()) {
      setOut([{ cls: "err", text: "Pyodide not ready yet. Please wait..." }]);
      return;
    }
    const logs = [{ cls: "cmd", text: code }];
    setOut(logs);
    try {
      const result = await runPythonCode(code);
      const newLogs = [...logs];
      if (result.success) {
        if (result.result !== undefined) {
          newLogs.push({ cls: "out", text: String(result.result) });
        }
        newLogs.push({ cls: "ok", text: lang === "ar" ? "تم التنفيذ بنجاح" : "Execution completed" });
      } else {
        newLogs.push({ cls: "err", text: `Error: ${result.error}` });
      }
      setOut(newLogs);
    } catch (e) {
      setOut([...logs, { cls: "err", text: `Error: ${e.message}` }]);
    }
    scrollToBottom();
  };

  const runBuiltin = () => {
    const logs = [{ cls: "cmd", text: code }];
    const env = {};
    let model = { w: 0, b: 0, trained: false, loss: [] };

    for (const raw of code.split("\n")) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      try {
        const low = line.toLowerCase();
        if (low === "help") {
          logs.push({ cls: "out", text: lang === "ar" ? "الأوامر: train(lr,epochs) · predict(x) · accuracy() · confusion() · dataset() · stats() · clear · echo <نص>" : "Commands: train(lr,epochs) · predict(x) · accuracy() · confusion() · dataset() · stats() · clear · echo <text>" });
        } else if (low === "clear") {
          setOut([]); return;
        } else if (/^echo\s+/.test(low)) {
          logs.push({ cls: "out", text: line.slice(5) });
        } else if (/^print\(/.test(line)) {
          logs.push({ cls: "out", text: String(evalExpr(line.slice(6, -1), env)) });
        } else if (/^train\(/.test(line)) {
          const lr = grab(line, "lr", 0.1), ep = grab(line, "epochs", 50);
          model = trainModel(lr, ep); env.w = model.w; env.b = model.b;
          logs.push({ cls: "ok", text: `${lang === "ar" ? "تم التدريب" : "trained"}: w=${model.w.toFixed(3)} b=${model.b.toFixed(3)} finalLoss=${model.loss[model.loss.length - 1].toFixed(4)}` });
          logs.push({ cls: "out", text: "loss: " + sparkline(model.loss) });
        } else if (/^predict\(/.test(line)) {
          if (!model.trained) { logs.push({ cls: "err", text: lang === "ar" ? "درّب أولاً: train(...)" : "train first: train(...)" }); continue; }
          const x = parseFloat(line.slice(8, -1));
          if (isNaN(x)) { logs.push({ cls: "err", text: lang === "ar" ? "أدخل رقماً" : "enter a number" }); continue; }
          logs.push({ cls: "ok", text: `predict(${x}) = ${(model.w * x + model.b).toFixed(3)}` });
        } else if (/^accuracy\(/.test(line)) {
          const tp = 40, fp = 5, fn = 10, tn = 45;
          const prec = tp / (tp + fp), rec = tp / (tp + fn), f1 = 2 * prec * rec / (prec + rec), acc = (tp + tn) / (tp + tn + fp + fn);
          logs.push({ cls: "ok", text: `Accuracy=${(acc * 100).toFixed(1)}% Precision=${prec.toFixed(2)} Recall=${rec.toFixed(2)} F1=${f1.toFixed(2)}` });
        } else if (/^confusion\(/.test(line)) {
          logs.push({ cls: "out", text: "TP=40  FP=5\nFN=10  TN=45" });
        } else if (/^dataset\(/.test(line)) {
          logs.push({ cls: "out", text: "x: [1,2,3,4,5]\ny: [3.1,5.0,7.0,9.2,11.1]" });
        } else if (/^stats\(/.test(line)) {
          const d = [3.1, 5.0, 7.0, 9.2, 11.1];
          const mean = d.reduce((a, b) => a + b, 0) / d.length;
          const med = [...d].sort((a, b) => a - b)[Math.floor(d.length / 2)];
          const std = Math.sqrt(d.reduce((s, v) => s + (v - mean) ** 2, 0) / d.length);
          logs.push({ cls: "ok", text: `mean=${mean.toFixed(2)} median=${med.toFixed(2)} std=${std.toFixed(2)}` });
        } else if (/^[\w]+\s*=\s*.+/.test(line)) {
          const [k, v] = line.split("=").map((s) => s.trim());
          env[k] = evalExpr(v, env);
          logs.push({ cls: "out", text: `${k} = ${env[k]}` });
        } else {
          logs.push({ cls: "err", text: `${lang === "ar" ? "أمر غير معروف" : "unknown command"}: ${line}` });
        }
      } catch (e) {
        logs.push({ cls: "err", text: `Error: ${e.message}` });
      }
    }
    setOut(logs.length ? logs : [{ cls: "out", text: "(no output)" }]);
    scrollToBottom();
  };

  const scrollToBottom = () => {
    setTimeout(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, 30);
  };

  const clear = () => setOut([]);

  const getStatusIcon = () => {
    switch (pyodideStatus) {
      case "loading": return "⏳";
      case "ready": return "✅";
      case "error": return "❌";
      default: return "⏸️";
    }
  };

  const getStatusText = () => {
    switch (pyodideStatus) {
      case "loading": return lang === "ar" ? "جاري تحميل Pyodide..." : "Loading Pyodide...";
      case "ready": return lang === "ar" ? "Pyodide جاهز (NumPy, Pandas)" : "Pyodide ready (NumPy, Pandas)";
      case "error": return lang === "ar" ? "خطأ في التحميل - استخدام المفسر المدمج" : "Load error - using built-in interpreter";
      default: return lang === "ar" ? "اختر وضع Pyodide لتفعيله" : "Select Pyodide mode to activate";
    }
  };

  return (
    <div className="page">
      <h1>⌨️ {lang === "ar" ? "مختبر بايثون التفاعلي" : "Interactive Python Lab"}</h1>
      <p className="page-sub">{lang === "ar" ? "شغّل كود Python حقيقي مع NumPy و Pandas في المتصفح عبر Pyodide (WebAssembly)" : "Run real Python with NumPy & Pandas in browser via Pyodide (WebAssembly)"}</p>

      <div className="filters">
        <button className="filter-btn" onClick={() => { setCode(EXAMPLES.regression); setMode("pyodide"); }}>{lang === "ar" ? "مثال: انحدار خطي" : "Ex: Linear Regression"}</button>
        <button className="filter-btn" onClick={() => { setCode(EXAMPLES.classification); setMode("pyodide"); }}>{lang === "ar" ? "مثال: تصنيف" : "Ex: Classification"}</button>
        <button className="filter-btn" onClick={() => { setCode(EXAMPLES.stats); setMode("pyodide"); }}>{lang === "ar" ? "مثال: إحصاء" : "Ex: Stats"}</button>
        <button className="filter-btn" onClick={() => { setCode(EXAMPLES.numpy_demo); setMode("pyodide"); }}>{lang === "ar" ? "مثال: NumPy" : "Ex: NumPy"}</button>
        <div className="mode-toggle" style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={mode === "pyodide"}
              onChange={(e) => setMode(e.target.checked ? "pyodide" : "builtin")}
            />
            <span>{lang === "ar" ? "Pyodide (NumPy/Pandas)" : "Pyodide (NumPy/Pandas)"}</span>
            <span className="status-dot" style={{
              width: "8px", height: "8px", borderRadius: "50%",
              background: pyodideStatus === "ready" ? "var(--success)" :
                         pyodideStatus === "loading" ? "var(--warning)" :
                         pyodideStatus === "error" ? "var(--error)" : "var(--muted)"
            }} title={getStatusText()} />
          </label>
        </div>
      </div>

      <div className="ide">
        <div className="ide-bar">
          <div className="ide-dots"><span className="d r"/><span className="d y"/><span className="d g"/></div>
          <div className="ide-tab">main.py</div>
          <div className="ide-actions">
            <button className="ide-btn" onClick={clear}>{lang === "ar" ? "مسح" : "Clear"}</button>
            <button className="ide-run" onClick={run} disabled={mode === "pyodide" && pyodideStatus === "loading"}>
              {mode === "pyodide" && pyodideStatus === "loading" ? (lang === "ar" ? "جاري التحميل..." : "Loading...") : ("▶ " + (lang === "ar" ? "تشغيل" : "Run"))}
            </button>
          </div>
        </div>

        <div className="ide-editor-row">
          <div className="ide-gutter" ref={gutterRef}>
            {Array.from({ length: lineCount }, (_, i) => <span key={i}>{i + 1}</span>)}
          </div>
          <textarea
            className="code-editor"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onScroll={(e) => { if (gutterRef.current) gutterRef.current.scrollTop = e.target.scrollTop; }}
            spellCheck="false"
            placeholder={lang === "ar" ? "اكتب كود Python هنا..." : "Write Python code here..."}
          />
        </div>

        <div className="ide-term-head">
          <span className="term-dot" /> TERMINAL {getStatusIcon()}
        </div>
        <div className="terminal-body" ref={bodyRef}>
          {out.length === 0 ? <div className="terminal-line out"> </div> : out.map((l, i) => (
            <div key={i} className={`terminal-line ${l.cls}`}>
              {l.cls === "cmd" && <span className="prompt">❯ </span>}{l.text}
            </div>
          ))}
          <div className="terminal-line cmd"><span className="prompt">❯</span><span className="cursor" /></div>
        </div>
      </div>
    </div>
  );
}

function grab(line, key, def) {
  const m = line.match(new RegExp(key + "\\s*=\\s*([0-9.]+)"));
  return m ? parseFloat(m[1]) : def;
}

function evalExpr(expr, env) {
  let s = expr.trim();
  if (!s) return "";
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) return s.slice(1, -1);
  if (s in env) return env[s];
  if (/^-?[0-9.]+$/.test(s)) return parseFloat(s);
  let i = 0;
  const peek = () => s[i];
  const parsePrimary = () => {
    if (peek() === "(") { i++; const v = parseAdd(); if (peek() === ")") i++; return v; }
    if (peek() === "-") { i++; return -parsePrimary(); }
    let st = i;
    while (i < s.length && /[0-9.]/.test(s[i])) i++;
    if (i > st) return parseFloat(s.slice(st, i));
    st = i;
    while (i < s.length && /[a-zA-Z_]/.test(s[i])) i++;
    if (i > st) { const n = s.slice(st, i); if (n in env) return env[n]; throw new Error("undefined: " + n); }
    throw new Error("bad expression");
  };
  const parseMul = () => { let v = parsePrimary(); while (peek() === "*" || peek() === "/") { const op = s[i++]; const r = parsePrimary(); v = op === "*" ? v * r : v / r; } return v; };
  const parseAdd = () => { let v = parseMul(); while (peek() === "+" || peek() === "-") { const op = s[i++]; const r = parseMul(); v = op === "+" ? v + r : v - r; } return v; };
  return parseAdd();
}

function sparkline(arr) {
  const chars = "▁▂▃▄▅▆▇█";
  const max = Math.max(...arr), min = Math.min(...arr);
  const range = max - min || 1;
  return arr.map((v) => chars[Math.min(chars.length - 1, Math.floor(((v - min) / range) * (chars.length - 1)))]).join("");
}

function trainModel(lr, epochs) {
  let w = 0, b = 0;
  const data = [[1, 3.1], [2, 5.0], [3, 7.0], [4, 9.2], [5, 11.1]];
  const loss = [];
  for (let e = 0; e < epochs; e++) {
    let gw = 0, gb = 0, l = 0;
    for (const [x, y] of data) { const p = w * x + b; gw += (p - y) * x; gb += (p - y); l += (p - y) ** 2; }
    w -= lr * gw / data.length; b -= lr * gb / data.length; loss.push(l / data.length);
  }
  return { w, b, trained: true, loss };
}