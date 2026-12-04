import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import Loading from '../components/Loading';

const COMMANDS = {
  help: { desc: 'Show available commands', usage: 'help' },
  train: { desc: 'Train a new model', usage: 'train [model_type] [dataset]' },
  predict: { desc: 'Predict on new data', usage: 'predict [model_id] [input]' },
  accuracy: { desc: 'Show model accuracy', usage: 'accuracy [model_id]' },
  stats: { desc: 'Show data statistics', usage: 'stats [dataset]' },
  echo: { desc: 'Print text', usage: 'echo [text]' },
  calibrate: { desc: 'Calibrate model', usage: 'calibrate [model_id]' },
  ece: { desc: 'Calculate expected calibration error', usage: 'ece [model_id]' },
  clear: { desc: 'Clear screen', usage: 'clear' },
  exit: { desc: 'Exit terminal', usage: 'exit' }
};

const MODEL_TYPES = ['linear', 'logistic', 'decision_tree', 'random_forest', 'svm', 'neural_net'];
const DATASETS = ['iris', 'titanic', 'housing', 'diabetes', 'wine', 'breast_cancer'];

export default function TerminalLab() {
  const { t, i18n } = useTranslation();
  const [history, setHistory] = useState([
    { type: 'system', text: 'Welcome to ML Terminal Lab v1.0' },
    { type: 'system', text: 'Type "help" for available commands' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);
  const terminalRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history]);

  const getSuggestions = (cmd) => {
    const parts = cmd.trim().split(' ');
    if (parts.length === 1) {
      return Object.keys(COMMANDS).filter(c => c.startsWith(parts[0].toLowerCase()));
    }
    if (parts[0] === 'train' && parts.length === 2) {
      return MODEL_TYPES.filter(m => m.startsWith(parts[1].toLowerCase()));
    }
    if ((parts[0] === 'train' || parts[0] === 'stats') && parts.length === 3) {
      return DATASETS.filter(d => d.startsWith(parts[2].toLowerCase()));
    }
    if ((parts[0] === 'predict' || parts[0] === 'accuracy' || parts[0] === 'calibrate' || parts[0] === 'ece') && parts.length === 2) {
      return ['model_1', 'model_2', 'model_3'].filter(m => m.startsWith(parts[1].toLowerCase()));
    }
    return [];
  };

  const executeCommand = async (cmd) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    setHistory(prev => [...prev, { type: 'input', text: `ml-lab$ ${trimmed}` }]);
    setInput('');
    setShowSuggestions(false);

    const parts = trimmed.split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    try {
      setLoading(true);
      let output = '';

      switch (command) {
        case 'help':
          output = Object.entries(COMMANDS).map(([k, v]) => `  ${k.padEnd(12)} ${t(`terminal.commands.${k}`) || v.desc}`).join('\n');
          break;

        case 'train':
          if (args.length < 2) {
            output = `Usage: ${COMMANDS.train.usage}\nModel types: ${MODEL_TYPES.join(', ')}\nDatasets: ${DATASETS.join(', ')}`;
          } else {
            output = `Training ${args[0]} on ${args[1]}...\nEpochs: 100\nBatch size: 32\nLearning rate: 0.001\n\nEpoch 1/100 - loss: 0.693\nEpoch 50/100 - loss: 0.234\nEpoch 100/100 - loss: 0.087\n\n${t('terminal.modelTrained')}! Model saved as model_${Date.now()}`;
          }
          break;

        case 'predict':
          if (args.length < 2) {
            output = `Usage: ${COMMANDS.predict.usage}`;
          } else {
            output = `Running prediction on ${args[0]}...\nInput: ${args.slice(1).join(' ')}\n\nPrediction: Class 1 (confidence: 0.92)\nProbabilities: [0.08, 0.92]`;
          }
          break;

        case 'accuracy':
          if (args.length < 1) {
            output = `Usage: ${COMMANDS.accuracy.usage}`;
          } else {
            output = `Model: ${args[0]}\nAccuracy: 94.2%\nPrecision: 93.8%\nRecall: 94.5%\nF1-Score: 94.1%`;
          }
          break;

        case 'stats':
          const dataset = args[0] || 'iris';
          output = `Dataset: ${dataset}\nSamples: 150\nFeatures: 4\nClasses: 3\nMissing values: 0\nFeature stats:\n  sepal_length: mean=5.84, std=0.83\n  sepal_width: mean=3.05, std=0.43\n  petal_length: mean=3.76, std=1.76\n  petal_width: mean=1.20, std=0.76`;
          break;

        case 'echo':
          output = args.join(' ');
          break;

        case 'calibrate':
          if (args.length < 1) {
            output = `Usage: ${COMMANDS.calibrate.usage}`;
          } else {
            output = `Calibrating ${args[0]} using Platt scaling...\nCalibration complete.\nNew confidence scores adjusted.`;
          }
          break;

        case 'ece':
          if (args.length < 1) {
            output = `Usage: ${COMMANDS.ece.usage}`;
          } else {
            output = `Expected Calibration Error for ${args[0]}: 0.0234\n(Below 0.05 indicates good calibration)`;
          }
          break;

        case 'clear':
          setHistory([{ type: 'system', text: 'Welcome to ML Terminal Lab v1.0' }, { type: 'system', text: 'Type "help" for available commands' }]);
          return;

        case 'exit':
          output = 'Goodbye!';
          setHistory(prev => [...prev, { type: 'output', text: output }]);
          return;

        default:
          output = `Unknown command: ${command}. Type "help" for available commands.`;
      }

      if (output) {
        setHistory(prev => [...prev, { type: 'output', text: output }]);
      }
    } catch (err) {
      setHistory(prev => [...prev, { type: 'error', text: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInput(value);
    const sugg = getSuggestions(value);
    setSuggestions(sugg);
    setShowSuggestions(sugg.length > 0);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeCommand(input);
    } else if (e.key === 'Tab' && showSuggestions && suggestions.length > 0) {
      e.preventDefault();
      const current = input.trim().split(' ').pop() || '';
      const match = suggestions.find(s => s.startsWith(current)) || suggestions[0];
      const parts = input.trim().split(' ');
      parts[parts.length - 1] = match;
      setInput(parts.join(' ') + ' ');
      setShowSuggestions(false);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="container max-w-4xl">
      <header className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{t('terminal.title')}</h1>
        <p className="text-[var(--text-secondary)]">{t('terminal.subtitle')}</p>
      </header>

      <div className="card overflow-hidden" style={{ minHeight: '500px' }}>
        <div className="bg-[var(--bg-tertiary)] px-4 py-3 border-b border-[var(--border)] flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <span className="text-sm text-[var(--text-secondary)] ml-4 font-mono">ml-lab@elghashim:~$</span>
        </div>

        <div ref={terminalRef} className="p-4 h-[500px] overflow-y-auto font-mono text-sm" role="log" aria-live="polite">
          {history.map((entry, idx) => (
            <div key={idx} className={`mb-1 ${entry.type === 'error' ? 'text-[var(--error)]' : entry.type === 'input' ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'}`}>
              <span className="whitespace-pre-wrap">{entry.text}</span>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-[var(--accent)]">
              <span className="animate-pulse">●</span>
              <span>{t('terminal.running')}</span>
            </div>
          )}
        </div>

        <div className="bg-[var(--bg-tertiary)] border-t border-[var(--border)] p-4">
          <div className="relative">
            <div className="flex items-center gap-2">
              <span className="text-[var(--accent)] font-mono">ml-lab$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
                placeholder="Type a command..."
                aria-label="Terminal input"
                autoComplete="off"
                spellCheck={false}
              />
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute bottom-full left-0 right-0 mb-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-lg shadow-lg overflow-hidden z-20 max-h-40 overflow-y-auto" role="listbox">
                {suggestions.map((sugg, idx) => (
                  <li key={idx} role="option">
                    <button
                      onClick={() => {
                        const parts = input.trim().split(' ');
                        parts[parts.length - 1] = sugg;
                        setInput(parts.join(' ') + ' ');
                        setShowSuggestions(false);
                        inputRef.current?.focus();
                      }}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-[var(--bg-hover)] transition"
                    >
                      {sugg}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}