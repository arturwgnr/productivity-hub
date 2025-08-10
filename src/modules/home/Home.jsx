import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./home.css";

export default function Home() {
  const [taskStats, setTaskStats] = useState({ total: 0, completed: 0 });
  const [journalInfo, setJournalInfo] = useState({ days: 0, lastDate: null });
  const [pomodoroInfo, setPomodoroInfo] = useState({ mode: "work", cycles: 0 });

  useEffect(() => {
    // To-Do
    const tasks = JSON.parse(localStorage.getItem("savedTasks") || "[]");
    const completed = tasks.filter((t) => t.completed).length;
    setTaskStats({ total: tasks.length, completed });

    // Journal
    const entries = JSON.parse(localStorage.getItem("journalEntries") || "{}");
    const keys = Object.keys(entries).filter(
      (k) => entries[k] && entries[k].trim() !== ""
    );
    const last = keys.sort().at(-1) || null; // último dia com texto
    setJournalInfo({ days: keys.length, lastDate: last });

    // Pomodoro
    const p = JSON.parse(localStorage.getItem("pomodoroState_v1") || "{}");
    setPomodoroInfo({
      mode: p.mode || "work",
      cycles: typeof p.cycles === "number" ? p.cycles : 0,
    });
  }, []);

  return (
    <div className="home-wrap">
      <header className="home-hero">
        <div>
          <h2>Welcome to Productivity Hub</h2>
          <p className="subtitle">Focus. Track. Improve. 🧠⚡</p>
        </div>
      </header>

      <section className="cards">
        <Link to="/todo" className="card">
          <div className="card-head">
            <h3>To-Do</h3>
            <span className="pill">Tasks</span>
          </div>
          <p className="metric">
            {taskStats.completed}/{taskStats.total} done
          </p>
          <p className="hint">Create, complete, filter and organize tasks.</p>
        </Link>

        <Link to="/journal" className="card">
          <div className="card-head">
            <h3>Journal</h3>
            <span className="pill">Daily</span>
          </div>
          <p className="metric">
            {journalInfo.days} day{journalInfo.days === 1 ? "" : "s"} logged
          </p>
          <p className="hint">
            Last entry: {journalInfo.lastDate ? journalInfo.lastDate : "—"}
          </p>
        </Link>

        <Link to="/pomodoro" className="card">
          <div className="card-head">
            <h3>Pomodoro</h3>
            <span className="pill">Focus</span>
          </div>
          <p className="metric">
            Mode:{" "}
            {pomodoroInfo.mode === "work"
              ? "Work"
              : pomodoroInfo.mode === "short"
              ? "Break"
              : "Long Break"}
          </p>
          <p className="hint">Cycles completed: {pomodoroInfo.cycles}</p>
        </Link>
      </section>

      <section className="quick-actions">
        <Link to="/todo" className="qa-btn">
          + Quick Add Task
        </Link>
        <Link to="/journal" className="qa-btn">
          Open Today’s Journal
        </Link>
        <Link to="/pomodoro" className="qa-btn">
          Start Focus Now
        </Link>
      </section>
    </div>
  );
}
