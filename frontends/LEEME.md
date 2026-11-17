# Calculadoras con "Generar cotización" + "Pagar ahora"

Cada carpeta es una calculadora independiente (cada una con su `npm install`). Todas hablan con el
**backend único** (`pacs-backend`).

| Carpeta | `id` en el backend | Puerto | Moneda |
|---|---|---|---|
| (pacs-distribuidor, entregada aparte) | `pacs-distribuidor` | 5173 | S/ |
| pacs-vendedor | `pacs-vendedor` | 5174 | S/ |
| pacs-venta-directa | `pacs-venta-directa` | 5175 | S/ |
| gphantom-distribuidor | `gphantom-distribuidor` | 5176 | US$ |
| gphantom-vendedor | `gphantom-vendedor` | 5177 | US$ |
| gphantom-venta-directa | `gphantom-venta-directa` | 5178 | US$ |
| hadria-distribuidor | `hadria-distribuidor` | 5179 | S/ |
| hadria-vendedor | `hadria-vendedor` | 5180 | S/ |
| hadria-venta-directa | `hadria-venta-directa` | 5181 | S/ |

## Para correr una calculadora
```bash
cd pacs-vendedor
cp .env.example .env      # VITE_API_URL=http://localhost:3000
npm install
npm run dev
```
(el backend debe estar corriendo; ver su README)

## Qué se agregó a cada una
- `src/components/GenerarCotizacion.jsx` (+ `.css`): nombre, correo, botón **Generar cotización**, resultado con código/total/estado y botón **Pagar ahora con Mercado Pago**. Se borra solo si cambias algo de la calculadora.
- `src/components/ResultadoPago.jsx`: pantalla de `/pago/resultado` a la que vuelve el usuario.
- `src/services/api.js`: llamadas al backend (`VITE_API_URL`).
- En la página principal: una función `construirPedido()` (qué se pide al backend y sus validaciones) y el componente al final de la columna principal.
- `main.jsx`: muestra `ResultadoPago` en `/pago/resultado`. `vite.config.js`: puerto fijo.

Los cálculos, textos y diseños originales de cada calculadora no se tocaron.
