import axios from "axios";

const BASE_URL = "http://localhost:3001";

export const getTodos = async (token) => {
  const res = await axios.get(`${BASE_URL}/todos`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const addTodo = async (text, token) => {
  const res = await axios.post(
    `${BASE_URL}/todos`,
    { text },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
};

export const updateTodo = async (id, data, token) => {
  const res = await axios.patch(`${BASE_URL}/todos/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const deleteTodo = async (id, token) => {
  await axios.delete(`${BASE_URL}/todos/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};
