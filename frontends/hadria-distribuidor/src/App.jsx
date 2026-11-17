import PaginaDistribuidor from "./pages/PaginaDistribuidor";

import "./App.css";


function App() {

  return (

    <div className="calculadora">

      <header className="calculadora-header">

        <h1>
          Calculadora Hadria para Distribuidores
        </h1>

        <p>
          Calcula la ganancia de tu centro vendiendo
          paquetes o tokens. Ingresa tu cupón para aplicar
          tu porcentaje de distribuidor.
        </p>

      </header>

      <PaginaDistribuidor />

    </div>

  );

}

export default App;
