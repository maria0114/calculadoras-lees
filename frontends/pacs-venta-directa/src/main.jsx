import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import ResultadoPago from "./components/ResultadoPago.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {window.location.pathname.startsWith("/pago/resultado") ? <ResultadoPago /> : <App />}
  </React.StrictMode>
);