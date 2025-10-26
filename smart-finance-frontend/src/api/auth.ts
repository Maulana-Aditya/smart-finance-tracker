import axios from "axios";

const API_URL = "http://localhost:8001/api/user"; // sesuaikan dengan port Go Gin-mu

export const registerUser = async (data: {
  name: string;
  email: string;
  password: string;
}) => {
  return axios.post(`${API_URL}/register`, data);
};

export const loginUser = async (data: { email: string; password: string }) => {
  return axios.post(`${API_URL}/login`, data);
};
