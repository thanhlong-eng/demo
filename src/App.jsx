import { useState, useEffect } from "react";
import AuthForm from "./components/AuthForm";
import Header from "./components/Header";
import TodoForm from "./components/TodoFrom";
import TodoList from "./components/TodoList";
import { getTodos, addTodo as apiAddTodo, updateTodo as apiUpdateTodo, deleteTodo as apiDeleteTodo } from "./api/todoApi";
import axios from "axios";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Khi token thay đổi (login/logout)
  useEffect(() => {
    if (!token) return;

    const fetchTodos = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getTodos();
        setTodos(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Fetch todos error:", err);
        setError("Failed to fetch todos from server.");
      } finally {
        setLoading(false);
      }
    };

    fetchTodos();
  }, [token]);

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:3001/auth/logout", {}, { withCredentials: true });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("token");
      setToken(null);
    }
  };

  // Dark mode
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

  // CRUD
  const addTodo = async (text) => {
    setError(null);
    try {
      const newTodo = await apiAddTodo(text);
      setTodos((prev) => [newTodo, ...prev]);
    } catch (err) {
      console.error("Add todo error:", err);
      setError("Failed to add todo.");
    }
  };

  const toggleTodo = async (id) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;
    try {
      const updated = await apiUpdateTodo(id, { isCompleted: !todo.isCompleted });
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      console.error("Toggle todo error:", err);
      setError("Failed to update todo status.");
    }
  };

  const deleteTodo = async (id) => {
    try {
      await apiDeleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Delete todo error:", err);
      setError("Failed to delete todo.");
    }
  };

  const clearCompleted = async () => {
    const completed = todos.filter((t) => t.isCompleted);
    try {
      await Promise.all(completed.map((t) => apiDeleteTodo(t.id)));
      setTodos((prev) => prev.filter((t) => !t.isCompleted));
    } catch (err) {
      console.error("Clear completed error:", err);
      setError("Failed to clear completed tasks.");
    }
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.isCompleted;
    if (filter === "completed") return todo.isCompleted;
    return true;
  });

  // Nếu chưa login → hiển thị AuthForm
  if (!token) return <AuthForm setToken={setToken} />;
  if (loading) return <p className="text-center mt-10">Loading todos...</p>;

  return (
    <div className="min-h-screen flex flex-col items-center p-4 bg-gray-100 dark:bg-gray-900">
      {/* Dark Mode & Logout */}
      <div className="w-full max-w-md flex justify-between items-center mb-4">
        <button onClick={toggleDarkMode} className="px-3 py-1 border rounded text-sm">
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>

        <button onClick={handleLogout} className="px-3 py-1 border rounded text-sm text-red-500">
          Logout
        </button>
      </div>

      <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6 sm:p-8">
        <Header />
        {error && <p className="text-red-500 mb-2">{error}</p>}
        <TodoForm addTodo={addTodo} />
        <TodoList todos={filteredTodos} toggleTodo={toggleTodo} deleteTodo={deleteTodo} />

        {/* Filter & Clear Completed */}
        <div className="flex justify-between items-center mt-4">
          <div className="flex gap-2">
            {["all", "active", "completed"].map((f) => (
              <button
                key={f}
                className={`px-3 py-1 rounded ${filter === f ? "bg-blue-500 text-white" : "bg-gray-200 dark:bg-gray-600 dark:text-gray-200"}`}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "All" : f === "active" ? "Active" : "Completed"}
              </button>
            ))}
          </div>

          <div className="flex gap-4 items-center">
            <p className="text-gray-600 dark:text-gray-300">{todos.filter((t) => !t.isCompleted).length} tasks left</p>
            <button onClick={clearCompleted} className="text-sm text-red-500 hover:underline">
              Clear Completed
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
