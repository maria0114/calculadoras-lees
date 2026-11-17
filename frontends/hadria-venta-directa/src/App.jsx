import PaginaVentaDirecta from "./pages/PaginaVentaDirecta";

import "./App.css";

function App() {
  return (
    <div className="calculadora">
      <header className="calculadora-header">
        <h1>Calculadora Hadria · Venta Directa</h1>

        <p>
          Cotiza paquetes o tokens (exámenes sueltos), con la instalación de
          pago único, y descarga la cotización en PDF.
        </p>
      </header>

      <PaginaVentaDirecta />
    </div>
  );
}

export default App;
