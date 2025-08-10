import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./modules/home/Home"; // ⬅️ importar
import Todo from "./modules/todo/Todo";
import Journal from "./modules/journal/Journal";
import Pomodoro from "./modules/pomodoro/Pomodoro";

function App() {
  return (
    <Router>
      <div className="main-part">
        <h1 className="h1-title">Productivity Hub</h1>

        <nav style={{ display: "flex", gap: "1rem" }}>
          <Link to="/">Home</Link>
          <Link to="/todo">To-Do</Link>
          <Link to="/journal">Journal</Link>
          <Link to="/pomodoro">Pomodoro</Link>
        </nav>

        <div className="routes-part">
          <Routes>
            <Route path="/" element={<Home />} /> {/* ⬅️ aqui */}
            <Route path="/todo" element={<Todo />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/pomodoro" element={<Pomodoro />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
