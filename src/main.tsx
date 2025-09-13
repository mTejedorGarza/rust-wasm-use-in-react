import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import initWasm from "../public/wasm_pkg/rust_wasm_client_rest_api.js";

async function main() {
  await initWasm(); // 👈 inicializa WASM ANTES de renderizar React

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

main();