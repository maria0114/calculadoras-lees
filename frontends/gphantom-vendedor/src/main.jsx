import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import ResultadoPago from "./components/ResultadoPago.jsx";
import "./App.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {window.location.pathname.startsWith("/pago/resultado") ? <ResultadoPago /> : <App />}
  </StrictMode>
);
