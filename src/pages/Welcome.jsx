import React from "react";
import "./styles.css";
import logoONPE from "../assets/logo-onpe.png";

export default function Welcome({ onStart }) {
  return (
    <div className="welcome-container fade-in">
      <div className="welcome-box">
        <img src={logoONPE} alt="ONPE" className="welcome-logo" />

        <h1 className="welcome-title">Sistema de Verificación Biométrica</h1>
        <p className="welcome-sub">
          Proceso Electoral • 12 de abril de 2025
        </p>

        <button className="btn btn-white" onClick={onStart}>
          Iniciar Verificación →
        </button>
      </div>
    </div>
  );
}
