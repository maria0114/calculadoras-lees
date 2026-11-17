import PaginaPacsVendedor from "./pages/PaginaPacsVendedor";
import "./App.css";

function App() {
  return (
    <div className="calculadora">
      <header className="calculadora-header">
        <h1>Calculadora PACS para Vendedores</h1>
        <p>
          Calcula tu ganancia vendiendo exámenes por tokens. Elige los
          exámenes, la cantidad de tu cliente y tu precio de venta.
        </p>
      </header>
      <PaginaPacsVendedor />
    </div>
  );
}

export default App;
