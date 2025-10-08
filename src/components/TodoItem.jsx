function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li
      className="flex justify-between items-center bg-white p-3 mb-2 rounded shadow"
    >
      <div
        className={`flex items-center gap-2 cursor-pointer ${
          todo.isCompleted ? "line-through text-gray-400" : ""
        }`}
        onClick={() => onToggle(todo.id)}
      >
        <input
          type="checkbox"
          checked={todo.isCompleted}
          onChange={() => onToggle(todo.id)}
        />
        {todo.title}
      </div>
      <button
        className="text-red-500 hover:text-red-700"
        onClick={() => onDelete(todo.id)}
      >
        Delete
      </button>
    </li>
  );
}

export default TodoItem;
