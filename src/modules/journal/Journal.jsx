import React, { useEffect, useMemo, useState } from "react";
import "/src/modules/journal/journal.css";

function todayInputValue() {
  // garante YYYY-MM-DD no fuso local
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export default function Journal() {
  const [date, setDate] = useState(todayInputValue());
  const [text, setText] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);

  // carrega todas as entradas uma vez
  const [entries, setEntries] = useState({});
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("journalEntries") || "{}");
    setEntries(saved);
    setHasLoaded(true);
  }, []);

  // quando mudar a data ou quando carregar, puxa o texto daquela data
  useEffect(() => {
    if (!hasLoaded) return;
    setText(entries[date] || "");
  }, [date, entries, hasLoaded]);

  // autosave a cada X ms (ex: 1500ms) depois de carregar
  useEffect(() => {
    if (!hasLoaded) return;
    const interval = setInterval(() => {
      setEntries((prev) => {
        const next = { ...prev, [date]: text };
        localStorage.setItem("journalEntries", JSON.stringify(next));
        setLastSavedAt(new Date());
        return next;
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [date, text, hasLoaded]);

  // exportar tudo em JSON
  function exportJSON() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: "journal-entries.json",
    });
    a.click();
    URL.revokeObjectURL(url);
  }

  // exportar a nota atual em TXT
  function exportTXT() {
    const header = `Date: ${date}\n----\n`;
    const blob = new Blob([header + (text || "")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: `journal-${date}.txt`,
    });
    a.click();
    URL.revokeObjectURL(url);
  }

  // limpar a nota do dia atual
  function clearToday() {
    if (!confirm("Clear today's note?")) return;
    setText("");
    setEntries((prev) => {
      const next = { ...prev, [date]: "" };
      localStorage.setItem("journalEntries", JSON.stringify(next));
      return next;
    });
  }

  const savedLabel = useMemo(() => {
    if (!lastSavedAt) return "—";
    return lastSavedAt.toLocaleTimeString();
  }, [lastSavedAt]);

  return (
    <div className="journal-wrap">
      <div className="journal-header">
        <h2>Journal</h2>
        <div className="header-actions">
          <button
            className="ghost"
            onClick={exportJSON}
            title="Export all as JSON"
          >
            Export JSON
          </button>
          <button
            className="ghost"
            onClick={exportTXT}
            title="Export current as TXT"
          >
            Export TXT
          </button>
        </div>
      </div>

      <div className="journal-controls">
        <label className="date-label">
          Date:
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>

        <div className="save-indicator">
          <span className="dot" />
          <span>Auto-saving… last: {savedLabel}</span>
        </div>
      </div>

      <textarea
        className="journal-textarea"
        placeholder="Write your thoughts here…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div className="journal-footer">
        <button className="danger" onClick={clearToday}>
          Clear Today
        </button>
        <span className="hint">Auto-save every ~1.5s</span>
      </div>
    </div>
  );
}
