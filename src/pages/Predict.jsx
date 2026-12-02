import { useState } from 'react';
import { AlertIcon, SparklesIcon } from '../components/Icons';

const ML_URL = import.meta.env.VITE_ML_URL || 'http://localhost:8000';

const presets = [
  { label: 'Strong Profile', values: { cgpa: '9.1', internships: '3', projects: '6', coding_score: '88' } },
  { label: 'Balanced Profile', values: { cgpa: '8.2', internships: '2', projects: '4', coding_score: '75' } },
  { label: 'Early Starter', values: { cgpa: '6.8', internships: '0', projects: '2', coding_score: '52' } },
];

function readError(data) {
  if (Array.isArray(data.detail)) {
    return data.detail.map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`).join(' | ');
  }
  return data.detail || 'Something went wrong';
}

export default function Predict() {
  const [form, setForm] = useState(presets[1].values);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function runPrediction(values) {
    setError('');
    if (Object.values(values).some((v) => v === '')) {
      setError('Please fill every field');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${ML_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cgpa: Number(values.cgpa),
          internships: Number(values.internships),
          projects: Number(values.projects),
          coding_score: Number(values.coding_score),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(readError(data));
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(
        err.message === 'Failed to fetch'
          ? 'Could not reach the ML service. Is it running on ' + ML_URL + '?'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runPrediction(form);
  }

  function applyPreset(values) {
    setForm(values);
    runPrediction(values);
  }

  const percent = result ? Math.round(result.placed_probability * 100) : 0;
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;
  const gaugeColor =
    percent >= 70 ? 'var(--success)' : percent >= 45 ? 'var(--primary)' : 'var(--warning)';

  return (
    <main className="container page-enter">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-eyebrow">
            <SparklesIcon size={13} />
            FastAPI ML Playground
          </span>
          <h1>Placement Predictor</h1>
          <p>
            Adjust the sliders or choose a sample student profile to estimate placement probability in real time.
          </p>
        </div>
      </section>

      <div className="alert alert-warn" style={{ marginTop: 18 }}>
        <AlertIcon size={16} />
        <span>
          Demo only: this model is trained on synthetic data and should never be used to make real decisions about people.
        </span>
      </div>

      <div className="predict-layout">
        <form className="form-card" onSubmit={handleSubmit}>
          <div>
            <div className="field-label" style={{ marginBottom: 8 }}>
              Quick Sample Profiles
            </div>
            <div className="presets-row">
              {presets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="chip"
                  onClick={() => applyPreset(p.values)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="slider-field">
            <div className="slider-top">
              <label htmlFor="cgpa-num">CGPA (0 to 10)</label>
              <input
                id="cgpa-num"
                className="slider-num"
                type="number"
                min="0"
                max="10"
                step="0.1"
                name="cgpa"
                value={form.cgpa}
                onChange={handleChange}
              />
            </div>
            <input
              aria-label="CGPA slider"
              className="range-input"
              type="range"
              min="0"
              max="10"
              step="0.1"
              name="cgpa"
              value={form.cgpa || 0}
              onChange={handleChange}
            />
          </div>

          <div className="slider-field">
            <div className="slider-top">
              <label htmlFor="internships-num">Internships (0 to 10)</label>
              <input
                id="internships-num"
                className="slider-num"
                type="number"
                min="0"
                max="10"
                step="1"
                name="internships"
                value={form.internships}
                onChange={handleChange}
              />
            </div>
            <input
              aria-label="Internships slider"
              className="range-input"
              type="range"
              min="0"
              max="10"
              step="1"
              name="internships"
              value={form.internships || 0}
              onChange={handleChange}
            />
          </div>

          <div className="slider-field">
            <div className="slider-top">
              <label htmlFor="projects-num">Projects (0 to 20)</label>
              <input
                id="projects-num"
                className="slider-num"
                type="number"
                min="0"
                max="20"
                step="1"
                name="projects"
                value={form.projects}
                onChange={handleChange}
              />
            </div>
            <input
              aria-label="Projects slider"
              className="range-input"
              type="range"
              min="0"
              max="20"
              step="1"
              name="projects"
              value={form.projects || 0}
              onChange={handleChange}
            />
          </div>

          <div className="slider-field">
            <div className="slider-top">
              <label htmlFor="coding-num">Coding score (0 to 100)</label>
              <input
                id="coding-num"
                className="slider-num"
                type="number"
                min="0"
                max="100"
                step="1"
                name="coding_score"
                value={form.coding_score}
                onChange={handleChange}
              />
            </div>
            <input
              aria-label="Coding score slider"
              className="range-input"
              type="range"
              min="0"
              max="100"
              step="1"
              name="coding_score"
              value={form.coding_score || 0}
              onChange={handleChange}
            />
          </div>

          {error && (
            <div role="alert" className="alert alert-error">
              <AlertIcon size={16} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner" />
                Predicting...
              </>
            ) : (
              <>
                <SparklesIcon size={16} />
                Run Prediction
              </>
            )}
          </button>
        </form>

        <aside className="gauge-card">
          <div className="gauge-wrap">
            <svg className="gauge-svg" width="176" height="176" viewBox="0 0 176 176">
              <circle className="gauge-track" cx="88" cy="88" r={radius} />
              <circle
                className="gauge-fill"
                cx="88"
                cy="88"
                r={radius}
                stroke={result ? gaugeColor : 'var(--border-strong)'}
                strokeDasharray={circumference}
                strokeDashoffset={result ? dashOffset : circumference}
              />
            </svg>
            <div className="gauge-center">
              <span className="gauge-percent">{result ? `${percent}%` : '—'}</span>
              <span className="gauge-sub">{result ? 'Placement odds' : 'Ready to predict'}</span>
            </div>
          </div>

          {result ? (
            <>
              <span
                className={`badge ${result.label === 'likely' ? 'sports' : 'cultural'}`}
                style={{ fontSize: 13, padding: '6px 14px' }}
              >
                Prediction: {result.label.toUpperCase()}
              </span>
              <p className="muted" style={{ margin: 0 }}>
                Scored by model <strong>{result.model_version}</strong> based on {form.cgpa} CGPA,{' '}
                {form.internships} internships, {form.projects} projects, and {form.coding_score} coding score.
              </p>
            </>
          ) : (
            <p className="muted" style={{ margin: 0 }}>
              Click <strong>Run Prediction</strong> or pick a sample profile on the left to see the ML score.
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}
