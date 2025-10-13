import { useState, useEffect } from "react";
import axios from "axios";
import Header from "./components/Header";
import TodoForm from "./components/TodoFrom";
import TodoItem from "./components/TodoItem";
import TodoList from "./components/TodoList";

const API_BASE_URL = "http://localhost:3001"; // <- đổi port backend mới

function App() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all"); // all | active | completed
  const [darkMode, setDarkMode] = useState(false);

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

  // ---- FETCH TODOS FROM BACKEND ----
  const fetchTodos = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/todos`);
      setTodos(res.data);
    } catch (err) {
      console.error("Fetch todos error:", err);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // ---- TODO OPERATIONS ----
  const addTodo = async (text) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/todos`, { text });
      setTodos([res.data, ...todos]);
    } catch (err) {
      console.error("Add todo error:", err);
    }
  };

  const toggleTodo = async (id) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    try {
      const res = await axios.patch(`${API_BASE_URL}/todos/${id}`, {
        isCompleted: !todo.isCompleted,
      });
      setTodos(todos.map((t) => (t.id === id ? res.data : t)));
    } catch (err) {
      console.error("Toggle todo error:", err);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/todos/${id}`);
      setTodos(todos.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Delete todo error:", err);
    }
  };

  const clearCompleted = async () => {
    const completedTodos = todos.filter((t) => t.isCompleted);
    try {
      await Promise.all(
        completedTodos.map((t) => axios.delete(`${API_BASE_URL}/todos/${t.id}`))
      );
      setTodos(todos.filter((t) => !t.isCompleted));
    } catch (err) {
      console.error("Clear completed error:", err);
    }
  };

  // ---- FILTERED TODOS ----
  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.isCompleted;
    if (filter === "completed") return todo.isCompleted;
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col items-center p-4 bg-gray-100 dark:bg-gray-900">
      {/* Dark Mode Toggle */}
      <div className="w-full max-w-md flex justify-end mb-4">
        <button
          onClick={toggleDarkMode}
          className="px-3 py-1 border rounded text-sm"
        >
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </div>

      <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6 sm:p-8">
        <Header />
        <TodoForm addTodo={addTodo} />
        <TodoList
          todos={filteredTodos}
          toggleTodo={toggleTodo}
          deleteTodo={deleteTodo}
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
              onClick={clearCompleted}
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
