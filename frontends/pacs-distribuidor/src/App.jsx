import PaginaDistribuidor from "./pages/PaginaDistribuidor";
import ResultadoPago from "./components/ResultadoPago";

import "./App.css";


function App() {

  return (

    <div className="calculadora">

      <header className="calculadora-header">

        <h1>
          Calculadora PACS para Distribuidores
        </h1>

        <p>
          Calcula tu ganancia vendiendo exámenes por tokens.
          Ingresa tu cupón para aplicar tu porcentaje de
          distribuidor.
        </p>

      </header>

      {window.location.pathname.startsWith("/pago/resultado")
        ? <ResultadoPago />
        : <PaginaDistribuidor />}

    </div>

  );

}

export default App;
