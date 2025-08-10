import React, { useState, useEffect, useMemo } from "react";
import "/src/modules/todo/todo.css";

const CATEGORIES = ["General", "Work", "Study", "Personal"];

export default function Todo() {
  const [task, setTask] = useState("");
  const [category, setCategory] = useState("General");
  const [tasks, setTasks] = useState([]);
  const [hasLoaded, setHasLoaded] = useState(false);

  // carregar 1x
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("savedTasks") || "[]");
    setTasks(saved);
    setHasLoaded(true);
  }, []);

  // salvar quando tasks mudar (após carregar)
  useEffect(() => {
    if (hasLoaded) {
      localStorage.setItem("savedTasks", JSON.stringify(tasks));
    }
  }, [tasks, hasLoaded]);

  // controles de filtro/ordem
  const [filterCategory, setFilterCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest"); // newest | oldest | alpha

  function handleAdd() {
    const clean = task.trim();
    if (!clean) return;

    // evita duplicadas por (texto + categoria)
    const exists = tasks.some(
      (t) =>
        t.content.toLowerCase() === clean.toLowerCase() &&
        t.category === category
    );
    if (exists) return;

    const taskGroup = {
      id: Date.now(),
      content: clean,
      completed: false,
      category,
      createdAt: Date.now(),
    };

    setTasks((prev) => [...prev, taskGroup]);
    setTask("");
  }

  function handleDelete(id) {
    setTasks((prev) => prev.filter((obj) => obj.id !== id));
  }

  function toggleCompleted(id) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  function clearAll() {
    if (confirm("Delete all tasks?")) setTasks([]);
  }

  const visibleTasks = useMemo(() => {
    let list = [...tasks];

    if (filterCategory !== "All") {
      list = list.filter((t) => t.category === filterCategory);
    }

    if (sortBy === "newest") list.sort((a, b) => b.createdAt - a.createdAt);
    if (sortBy === "oldest") list.sort((a, b) => a.createdAt - b.createdAt);
    if (sortBy === "alpha")
      list.sort((a, b) =>
        a.content.localeCompare(b.content, undefined, { sensitivity: "base" })
      );

    return list;
  }, [tasks, filterCategory, sortBy]);

  return (
    <div className="todo-wrap">
      <h2>To-Do List</h2>

      {/* Inputs */}
      <div className="todo-div">
        <input
          value={task}
          onChange={(e) => setTask(e.target.value)}
          type="text"
          placeholder="Insert your task"
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />

        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <button onClick={handleAdd}>Add</button>
      </div>

      {/* Filtros / Ordem / Ações */}
      <div className="controls-row">
        <div className="controls-left">
          <label>
            Filter:
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="All">All</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label>
            Sort:
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="alpha">A → Z</option>
            </select>
          </label>
        </div>

        <button className="clear-btn" onClick={clearAll}>
          Clear All
        </button>
      </div>

      {/* Lista */}
      <div className="ul-div">
        <ul>
          {visibleTasks.map((item) => (
            <li key={item.id} className={item.completed ? "completed" : ""}>
              <div
                className="item-left"
                onClick={() => toggleCompleted(item.id)}
              >
                <input type="checkbox" checked={item.completed} readOnly />
                <div className="item-texts">
                  <span className="item-title">{item.content}</span>
                  <span className="item-meta">{item.category}</span>
                </div>
              </div>

              <button
                onClick={() => handleDelete(item.id)}
                className="delete-button"
                aria-label="Delete"
                title="Delete"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
