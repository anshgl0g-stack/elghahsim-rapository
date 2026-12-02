import React, { useRef, useState } from "react";
import { t } from "../i18n.js";

const STARTER = `# ML Learn Python-like editor
# جرّب: train(lr=0.1, epochs=50)
# أو: predict(2.5)  |  accuracy()

w = 2.0
b = 1.0
print("hello ML")
train(lr=0.1, epochs=50)
predict(2.5)
accuracy()`;

export default function TerminalLab({ lang }) {
  const [code, setCode] = useState(STARTER);
  const [out, setOut] = useState([{ cls: "ok", text: lang === "ar" ? "جاهز — اضغط تشغيل" : "Ready — press Run" }]);
  const bodyRef = useRef(null);

  const run = () => {
    const lines = code.split("\n");
    const logs = [];
    const env = {};
    let model = { w: 0, b: 0, trained: false };

    for (let raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      try {
        if (/^print\(/.test(line)) {
          const arg = line.slice(6, -1).trim();
          logs.push({ cls: "out", text: String(evalExpr(arg, env)) });
        } else if (/^train\(/.test(line)) {
          const lr = grab(line, "lr", 0.1), ep = grab(line, "epochs", 50);
          const r = trainModel(lr, ep);
          model = r.model; env.w = r.model.w; env.b = r.model.b;
          logs.push({ cls: "ok", text: `trained: w=${r.model.w.toFixed(3)} b=${r.model.b.toFixed(3)} loss=${r.loss.toFixed(4)}` });
        } else if (/^predict\(/.test(line)) {
          const x = parseFloat(line.slice(8, -1));
          if (!model.trained) { logs.push({ cls: "err", text: "train first" }); continue; }
          logs.push({ cls: "ok", text: `predict(${x}) = ${(model.w * x + model.b).toFixed(3)}` });
        } else if (/^accuracy\(/.test(line)) {
          const tp = 40, fp = 5, fn = 10;
          const prec = tp / (tp + fp), rec = tp / (tp + fn), f1 = 2 * prec * rec / (prec + rec);
          logs.push({ cls: "ok", text: `accuracy: Precision=${prec.toFixed(2)} Recall=${rec.toFixed(2)} F1=${f1.toFixed(2)}` });
        } else if (/^[\w]+\s*=\s*.+/.test(line)) {
          const [k, v] = line.split("=").map((s) => s.trim());
          env[k] = evalExpr(v, env);
          logs.push({ cls: "out", text: `${k} = ${env[k]}` });
        } else {
          logs.push({ cls: "err", text: `${lang === "ar" ? "أمر غير معروف" : "unknown"}: ${line}` });
        }
      } catch (e) {
        logs.push({ cls: "err", text: `Error: ${e.message}` });
      }
    }
    setOut(logs.length ? logs : [{ cls: "out", text: "(no output)" }]);
    setTimeout(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, 30);
  };

  return (
    <div className="page">
      <h1>⌨️ {lang === "ar" ? "محرر بايثون التفاعلي" : "Interactive Python Editor"}</h1>
      <p className="page-sub">{lang === "ar" ? "اكتب كود تعلّم الآلة وشغّله وشاهد النتيجة فوراً" : "Write ML code, run it, see the result instantly"}</p>
      <div className="terminal-shell">
        <div className="terminal-bar"><span>elghashim@ml:~ python</span><button className="mini-btn" onClick={run}>{lang === "ar" ? "تشغيل ▶" : "Run ▶"}</button></div>
        <textarea className="code-editor" value={code} onChange={(e) => setCode(e.target.value)} spellCheck="false" />
        <div className="terminal-body" ref={bodyRef}>
          {out.map((l, i) => <div key={i} className={`terminal-line ${l.cls}`}>{l.text}</div>)}
        </div>
      </div>
      <p className="muted">{lang === "ar" ? "الأوامر المدعومة: train(lr,epochs), predict(x), accuracy(), print(...), والمتغيرات" : "Supported: train(lr,epochs), predict(x), accuracy(), print(...), variables"}</p>
    </div>
  );
}

function grab(line, key, def) {
  const m = line.match(new RegExp(key + "\\s*=\\s*([0-9.]+)"));
  return m ? parseFloat(m[1]) : def;
}
function evalExpr(expr, env) {
  const e = expr.trim().replace(/"/g, "");
  if (e in env) return env[e];
  if (/^-?[0-9.]+$/.test(e)) return parseFloat(e);
  if (/^[a-zA-Z0-9_+\-*/(). ]+$/.test(e)) {
    const val = Function(...Object.keys(env), `return (${e})`)(...Object.values(env));
    return val;
  }
  return e;
}
function trainModel(lr, epochs) {
  let w = 0, b = 0, loss = 0;
  const data = [[1, 3.1], [2, 5.0], [3, 7.0], [4, 9.2]];
  for (let e = 0; e < epochs; e++) {
    let gw = 0, gb = 0; loss = 0;
    for (const [x, y] of data) { const p = w * x + b; gw += (p - y) * x; gb += (p - y); loss += (p - y) ** 2; }
    w -= lr * gw / data.length; b -= lr * gb / data.length; loss /= data.length;
  }
  return { model: { w, b, trained: true }, loss };
}
