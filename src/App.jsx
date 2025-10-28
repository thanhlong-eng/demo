import { useState, useEffect } from "react";
import Header from "./components/Header";
import TodoForm from "./components/TodoFrom";
import TodoList from "./components/TodoList";
import AuthForm from "./components/AuthForm";
import {
  getTodos,
  addTodo as apiAddTodo,
  updateTodo as apiUpdateTodo,
  deleteTodo as apiDeleteTodo,
} from "./api/todoApi";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ---- DARK MODE ----
  useEffect(() => {
    const saved = localStorage.getItem("darkMode") === "true";
    setDarkMode(saved);
    if (saved) document.documentElement.classList.add("dark");
  }, []);

  const toggleDarkMode = () => {
    const html = document.documentElement;
    html.classList.toggle("dark");
    const isDark = html.classList.contains("dark");
    setDarkMode(isDark);
    localStorage.setItem("darkMode", isDark);
  };

  // ---- FETCH TODOS ----
  useEffect(() => {
    if (!token) return;
    const fetchTodos = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getTodos(token);
        setTodos(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Fetch todos error:", err);
        setError("Không thể lấy dữ liệu từ server.");
      } finally {
        setLoading(false);
      }
    };
    fetchTodos();
  }, [token]);

  // ---- LOGOUT ----
  const logout = () => {
    setToken(null);
    localStorage.removeItem("token");
  };

  if (!token) {
    return <AuthForm setToken={setToken} />;
  }

  // ---- RENDER TODO APP ----
  return (
    <div className="min-h-screen flex flex-col items-center p-4 bg-gray-100 dark:bg-gray-900">
      {/* Dark Mode + Logout */}
      <div className="w-full max-w-md flex justify-between mb-4">
        <button
          onClick={toggleDarkMode}
          className="px-3 py-1 border rounded text-sm"
        >
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
        <button
          onClick={logout}
          className="px-3 py-1 border rounded text-sm text-red-500"
        >
          Logout
        </button>
      </div>

      <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6 sm:p-8">
        <Header />
        {error && <p className="text-red-500 mb-2">{error}</p>}
        <TodoForm addTodo={(text) => apiAddTodo(text, token).then(t => setTodos(prev => [t, ...prev]))} />
        <TodoList
          todos={todos}
          toggleTodo={(id) => apiUpdateTodo(id, { isCompleted: !todos.find(t => t.id === id)?.isCompleted }, token)
            .then(updated => setTodos(prev => prev.map(t => t.id === id ? updated : t)))
          }
          deleteTodo={(id) => apiDeleteTodo(id, token).then(() => setTodos(prev => prev.filter(t => t.id !== id)))}
        />

        {/* Filter & Clear Completed */}
        <div className="flex justify-between items-center mt-4">
          <div className="flex gap-2">
            {["all", "active", "completed"].map((f) => (
              <button
                key={f}
                className={`px-3 py-1 rounded ${
                  filter === f
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 dark:bg-gray-600 dark:text-gray-200"
                }`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex gap-4 items-center">
            <p className="text-gray-600 dark:text-gray-300">
              {todos.filter((t) => !t.isCompleted).length} tasks left
            </p>
            <button
              onClick={() => {
                const completed = todos.filter(t => t.isCompleted);
                Promise.all(completed.map(t => apiDeleteTodo(t.id, token)))
                  .then(() => setTodos(prev => prev.filter(t => !t.isCompleted)));
              }}
              className="text-sm text-red-500 hover:underline"
            >
              Clear Completed
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
