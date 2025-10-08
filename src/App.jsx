import { useState, useEffect } from "react";
import Header from "./components/Header";
import TodoForm from "./components/TodoFrom";
import TodoItem from "./components/TodoItem";
import TodoList from "./components/TodoList";

function App() {
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem("todos");
    return saved ? JSON.parse(saved) : [];
  });
  const [filter, setFilter] = useState("all"); // all | active | completed
  const [darkMode, setDarkMode] = useState(false);
  const toggleDarkMode = () => {
    const html = document.documentElement;
    html.classList.toggle("dark");
    setDarkMode(html.classList.contains("dark"));
  };
  

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = (text) => {
    const newTodo = { id: Date.now(), text, isCompleted: false };
    setTodos([...todos, newTodo]);
  };

  const toggleTodo = (id) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, isCompleted: !todo.isCompleted } : todo
      )
    );
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const clearCompleted = () => {
    setTodos(todos.filter((todo) => !todo.isCompleted));
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.isCompleted;
    if (filter === "completed") return todo.isCompleted;
    return true;
  });

  return (
    
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6 sm:p-8">

        {/* Dark Mode Toggle */}
        <div className="flex justify-end mb-4">
        <button onClick={toggleDarkMode}
         className="px-2 py-1 border rounded text-sm">
        {darkMode ? "Light Mode" : "Dark Mode"}
</button>
        </div>

        <Header />
        <TodoForm addTodo={addTodo} />
        <TodoList todos={filteredTodos} toggleTodo={toggleTodo} deleteTodo={deleteTodo} />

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
            {/* <p className="text-gray-600 dark:text-gray-300">
              {todos.filter((todo) => !todo.isCompleted).length} tasks left
            </p> */}
            <button
              onClick={clearCompleted}
              className="text-sm text-red-500 hover:underline"
            >
              Clear Completed
            </button>
          </div>
        </div>
      </div>
    
  );
}

export default App;
