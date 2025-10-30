import TodoItem from "./TodoItem";

function TodoList({ todos, toggleTodo, deleteTodo, filter = "all" }) {
  let filteredTodos = todos;

  // Lọc theo trạng thái
  if (filter === "completed") {
    filteredTodos = todos.filter((todo) => todo.isCompleted);
  } else if (filter === "active") {
    filteredTodos = todos.filter((todo) => !todo.isCompleted);
  }

  if (filteredTodos.length === 0) {
    return <p className="text-gray-500 dark:text-gray-400 text-center">No tasks</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {filteredTodos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          toggleTodo={toggleTodo}
          deleteTodo={deleteTodo}
        />
      ))}
    </ul>
  );
}

export default TodoList;
