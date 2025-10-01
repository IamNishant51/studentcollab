import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import axios from "axios";

// Configure axios base URL globally. Prefer VITE_API, otherwise when running on localhost default to port 5000.
const envApi = import.meta.env.VITE_API;
if (envApi) axios.defaults.baseURL = envApi;
else if (
  typeof window !== "undefined" &&
  window.location.hostname === "localhost"
)
  axios.defaults.baseURL = `${window.location.protocol}//${window.location.hostname}:5000`;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
