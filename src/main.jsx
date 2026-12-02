import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import "./redesign.css";
import "./journal.css";
import "./academic.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
