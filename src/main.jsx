import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter, Routes, Route } from "react-router-dom";
import Mapa from "./components/Mapa.jsx";
import Recorrido from "./components/Recorrido.jsx";
import "./styles.css";

// HashRouter: las rutas viven después de "#", así funciona en hosting estático sin configurar nada.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<Mapa />} />
        <Route path="/recorrido" element={<Recorrido />} />
      </Routes>
    </HashRouter>
  </React.StrictMode>
);
