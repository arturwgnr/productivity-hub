import React, { useEffect, useMemo, useRef, useState } from "react";
import "./pomodoro.css";

const DEFAULT_CFG = {
  work: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
  longEvery: 4,
};

const STORAGE_KEY = "pomodoroState_v1";

function secToMMSS(s) {
  const m = Math.floor(s / 60)
    .toString()
    .padStart(2, "0");
  const ss = Math.floor(s % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${ss}`;
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.type = "sine";
    o.frequency.value = 880;
    g.gain.value = 0.0015;
    o.start();
    setTimeout(() => {
      o.stop();
      ctx.close();
    }, 250);
  } catch {
    ("err");
  }
}

export default function Pomodoro() {
  // estado principal
  const [config, setConfig] = useState(DEFAULT_CFG);
  const [mode, setMode] = useState("work"); // work | short | long
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_CFG.work);
  const [isRunning, setIsRunning] = useState(false);
  const [cycles, setCycles] = useState(0); // qtd de sessões de trabalho concluídas
  const [hasLoaded, setHasLoaded] = useState(false);

  // formulário de configuração (minutos)
  const [formCfg, setFormCfg] = useState({
    work: 25,
    short: 5,
    long: 15,
    longEvery: 4,
  });

  const lastTickRef = useRef(null);

  // carregar do storage
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const s = JSON.parse(raw);
        if (s.config) setConfig(s.config);
        if (s.mode) setMode(s.mode);
        if (typeof s.secondsLeft === "number") setSecondsLeft(s.secondsLeft);
        if (typeof s.isRunning === "boolean") setIsRunning(s.isRunning);
        if (typeof s.cycles === "number") setCycles(s.cycles);
        setFormCfg({
          work: Math.round((s.config?.work ?? DEFAULT_CFG.work) / 60),
          short: Math.round((s.config?.short ?? DEFAULT_CFG.short) / 60),
          long: Math.round((s.config?.long ?? DEFAULT_CFG.long) / 60),
          longEvery: s.config?.longEvery ?? DEFAULT_CFG.longEvery,
        });
      } catch {
        ("err");
      }
    }
    setHasLoaded(true);
  }, []);

  // salvar no storage
  useEffect(() => {
    if (!hasLoaded) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ config, mode, secondsLeft, isRunning, cycles })
    );
  }, [config, mode, secondsLeft, isRunning, cycles, hasLoaded]);

  // título da aba com tempo
  useEffect(() => {
    const label =
      mode === "work" ? "Work" : mode === "short" ? "Break" : "Long Break";
    document.title = `${secToMMSS(secondsLeft)} • ${label}`;
    return () => {
      document.title = "Productivity Hub";
    };
  }, [secondsLeft, mode]);

  // tick
  useEffect(() => {
    if (!isRunning) {
      lastTickRef.current = null;
      return;
    }
    let rafId;
    let acc = 0;

    const loop = (t) => {
      if (!lastTickRef.current) lastTickRef.current = t;
      const dt = t - lastTickRef.current;
      lastTickRef.current = t;
      acc += dt;
      // atualiza a cada ~1000ms
      if (acc >= 1000) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            // terminou
            handleFinish();
            return 0;
          }
          return prev - 1;
        });
        acc = 0;
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  function handleFinish() {
    beep();
    // decide próximo modo
    if (mode === "work") {
      const nextCycles = cycles + 1;
      setCycles(nextCycles);
      if (nextCycles % (config.longEvery || 4) === 0) {
        setMode("long");
        setSecondsLeft(config.long);
      } else {
        setMode("short");
        setSecondsLeft(config.short);
      }
    } else {
      setMode("work");
      setSecondsLeft(config.work);
    }
  }

  function startPause() {
    setIsRunning((r) => !r);
  }

  function resetCurrent() {
    const base =
      mode === "work"
        ? config.work
        : mode === "short"
        ? config.short
        : config.long;
    setSecondsLeft(base);
    setIsRunning(false);
  }

  function skip() {
    // pula imediatamente pro próximo estado
    if (mode === "work") {
      const nextCycles = cycles + 1;
      setCycles(nextCycles);
      if (nextCycles % (config.longEvery || 4) === 0) {
        setMode("long");
        setSecondsLeft(config.long);
      } else {
        setMode("short");
        setSecondsLeft(config.short);
      }
    } else {
      setMode("work");
      setSecondsLeft(config.work);
    }
    setIsRunning(false);
  }

  function switchMode(next) {
    setMode(next);
    const base =
      next === "work"
        ? config.work
        : next === "short"
        ? config.short
        : config.long;
    setSecondsLeft(base);
    setIsRunning(false);
  }

  function applyConfig() {
    const next = {
      work: Math.max(1, Math.round(formCfg.work)) * 60,
      short: Math.max(1, Math.round(formCfg.short)) * 60,
      long: Math.max(1, Math.round(formCfg.long)) * 60,
      longEvery: Math.max(2, Math.round(formCfg.longEvery)),
    };
    setConfig(next);
    // se não estiver rodando, atualiza o tempo da sessão atual
    if (!isRunning) {
      const base =
        mode === "work" ? next.work : mode === "short" ? next.short : next.long;
      setSecondsLeft(base);
    }
  }

  const label = useMemo(
    () =>
      mode === "work" ? "Focus" : mode === "short" ? "Break" : "Long Break",
    [mode]
  );

  const progress = useMemo(() => {
    const base =
      mode === "work"
        ? config.work
        : mode === "short"
        ? config.short
        : config.long;
    return Math.max(0, Math.min(1, 1 - secondsLeft / base));
  }, [secondsLeft, mode, config]);

  return (
    <div className="pomodoro-wrap">
      <div className="pomodoro-top">
        <div className="mode-tabs">
          <button
            className={`tab ${mode === "work" ? "active" : ""}`}
            onClick={() => switchMode("work")}
          >
            Work
          </button>
          <button
            className={`tab ${mode === "short" ? "active" : ""}`}
            onClick={() => switchMode("short")}
          >
            Break
          </button>
          <button
            className={`tab ${mode === "long" ? "active" : ""}`}
            onClick={() => switchMode("long")}
          >
            Long Break
          </button>
        </div>

        <div className="cycles">
          Cycles: <strong>{cycles}</strong> (long break every{" "}
          <strong>{config.longEvery}</strong>)
        </div>
      </div>

      <div className="timer-card">
        <div className="timer-label">{label}</div>
        <div className="timer-display">{secToMMSS(secondsLeft)}</div>

        <div className="progress">
          <div
            className="bar"
            style={{ transform: `scaleX(${progress})` }}
            aria-hidden
          />
        </div>

        <div className="controls">
          <button onClick={startPause}>{isRunning ? "Pause" : "Start"}</button>
          <button onClick={resetCurrent}>Reset</button>
          <button onClick={skip}>Skip</button>
        </div>
      </div>

      <div className="config-card">
        <h3>Settings</h3>
        <div className="grid">
          <label>
            Work (min)
            <input
              type="number"
              min="1"
              value={formCfg.work}
              onChange={(e) =>
                setFormCfg((f) => ({ ...f, work: Number(e.target.value) }))
              }
            />
          </label>
          <label>
            Short Break (min)
            <input
              type="number"
              min="1"
              value={formCfg.short}
              onChange={(e) =>
                setFormCfg((f) => ({ ...f, short: Number(e.target.value) }))
              }
            />
          </label>
          <label>
            Long Break (min)
            <input
              type="number"
              min="1"
              value={formCfg.long}
              onChange={(e) =>
                setFormCfg((f) => ({ ...f, long: Number(e.target.value) }))
              }
            />
          </label>
          <label>
            Long Break every (sessions)
            <input
              type="number"
              min="2"
              value={formCfg.longEvery}
              onChange={(e) =>
                setFormCfg((f) => ({
                  ...f,
                  longEvery: Number(e.target.value),
                }))
              }
            />
          </label>
        </div>
        <div className="config-actions">
          <button onClick={applyConfig}>Apply</button>
          <span className="hint">
            Dica: pode editar pausado; “Apply” atualiza a sessão atual.
          </span>
        </div>
      </div>
    </div>
  );
}
