import React, { useState, useRef, useEffect } from "react";
import Webcam from "react-webcam";
import "./styles.css";
import Welcome from "./Welcome";

export default function AuthFlow() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [step, setStep] = useState(1);

  const [dni, setDni] = useState("");
  const [dniData, setDniData] = useState(null);

  const [isNewUser, setIsNewUser] = useState(false);
  const [extraData, setExtraData] = useState({
    departamento: "",
    provincia: "",
    distrito: "",
  });

  const webcamRef = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // =============================================
  //  ANIMACIÓN DE TIMELINE
  // =============================================
  useEffect(() => {
    const timeline = document.querySelector(".timeline-container");
    if (!timeline) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          timeline.classList.add("visible");
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(timeline);
  }, []);

  // =============================================
  //  WELCOME SCREEN
  // =============================================
  if (showWelcome) {
    return <Welcome onStart={() => setShowWelcome(false)} />;
  }

  const progressPercent = {
    1: "10%",
    2: "30%",
    3: "55%",
    4: "75%",
    5: "100%",
  }[step];

  // =============================================
  //  1️⃣ CONSULTAR DNI
  // =============================================
  const handleBuscarDni = async () => {
    if (dni.length !== 8) {
      alert("El DNI debe tener 8 dígitos");
      return;
    }

    setLoading(true);

    try {
      const resp = await fetch(`http://localhost:8080/api/dni/${dni}`);
      const data = await resp.json();

      if (!data.success) {
        alert("DNI no válido o no encontrado");
        setLoading(false);
        return;
      }

      // Datos devueltos por la API de DNI
      setDniData(data.data || {});

      // Si faltan datos de ubicación → consideramos usuario nuevo
      if (
        !data.data.departamento ||
        !data.data.provincia ||
        !data.data.distrito
      ) {
        setIsNewUser(true);
        setExtraData({
          departamento: data.data.departamento || "",
          provincia: data.data.provincia || "",
          distrito: data.data.distrito || "",
        });
        setStep("completeData");
      } else {
        setIsNewUser(false);
        setStep(2);
      }
    } catch (err) {
      alert("Error consultando DNI");
    }

    setLoading(false);
  };

  // =============================================
  //  ✳️ GUARDAR DATOS EXTRA (SOLO FRONTEND)
  //  Ya NO llama al backend aquí
  // =============================================
  const guardarDatosExtra = () => {
    if (
      !extraData.departamento ||
      !extraData.provincia ||
      !extraData.distrito
    ) {
      alert("Por favor completa todos los campos.");
      return;
    }

    // Mezclamos lo que vino de la API con lo que el usuario completó
    setDniData((prev) => ({
      ...(prev || {}),
      departamento: extraData.departamento,
      provincia: extraData.provincia,
      distrito: extraData.distrito,
    }));

    setIsNewUser(false);
    setStep(2); // vamos al paso de "Verificar datos"
  };

  // =============================================
  //  2️⃣ TOMAR FOTO
  // =============================================
  const capturePhoto = () => {
    const imgSrc = webcamRef.current.getScreenshot();
    setPhoto(imgSrc);
    setStep(4);
  };

  // =============================================
  //  3️⃣ ENVIAR TODO AL BACKEND
  //     (DNI + FOTO + UBICACIÓN)
  // =============================================
  const enviarAlBackend = async () => {
    if (!photo) {
      alert("Primero toma una foto.");
      return;
    }

    setLoading(true);

    const blob = await fetch(photo).then((res) => res.blob());
    const file = new File([blob], "photo.jpg", { type: "image/jpeg" });

    const formData = new FormData();
    formData.append("dni", dni);
    formData.append("file", file);

    // Ubicación: preferimos los datos ya confirmados en dniData
    const departamento =
      dniData?.departamento || extraData.departamento || "";
    const provincia = dniData?.provincia || extraData.provincia || "";
    const distrito = dniData?.distrito || extraData.distrito || "";

    formData.append("departamento", departamento);
    formData.append("provincia", provincia);
    formData.append("distrito", distrito);

    try {
      const resp = await fetch("http://localhost:8080/api/auth", {
        method: "POST",
        body: formData,
      });

      const data = await resp.json();
      setResult(data);
      setStep(5);
    } catch (err) {
      alert("Error en el proceso");
    }

    setLoading(false);
  };

  // =============================================
  //  RENDER PRINCIPAL
  // =============================================
  return (
    <>
      {/* TIMELINE */}
      <div className="timeline-container visible">
        <h2 className="timeline-title">Antes de empezar…</h2>

        <div className="timeline-horizontal">
          <div className="step">
            <div className={`circle ${step >= 1 ? "active" : ""}`}>1</div>
            <span>Ingresar DNI</span>
          </div>

          <div className={`connector ${step >= 2 ? "active" : ""}`}></div>

          <div className="step">
            <div className={`circle ${step >= 2 ? "active" : ""}`}>2</div>
            <span>Verificar Datos</span>
          </div>

          <div className={`connector ${step >= 3 ? "active" : ""}`}></div>

          <div className="step">
            <div className={`circle ${step >= 3 ? "active" : ""}`}>3</div>
            <span>Tomar Foto</span>
          </div>

          <div className={`connector ${step >= 4 ? "active" : ""}`}></div>

          <div className="step">
            <div className={`circle ${step >= 4 ? "active" : ""}`}>4</div>
            <span>Confirmar Foto</span>
          </div>

          <div className={`connector ${step >= 5 ? "active" : ""}`}></div>

          <div className="step">
            <div className={`circle ${step >= 5 ? "active" : ""}`}>5</div>
            <span>Ingresar</span>
          </div>
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="onpe-container">
        <div className="header">
          <img
            src={require("../assets/logo-onpe.png")}
            alt="ONPE"
            className="logo"
          />

          <div className="header-text">
            <h1 className="header-title">Elecciones Generales</h1>
            <p className="header-sub">12 de abril de 2025</p>
          </div>

          <button
            className="dark-toggle"
            onClick={() => document.body.classList.toggle("dark-mode")}
          >
            🌙
          </button>
        </div>

        {/* PROGRESO */}
        <div className="progress">
          <div className="progress-inner" style={{ width: progressPercent }} />
        </div>

        {loading && <div className="loader"></div>}

        {/* PASO NUEVO: COMPLETAR DATOS FALTANTES */}
        {step === "completeData" && (
          <>
            <h2 className="title">Completa tus datos</h2>

            <div className="extra-form">
              <input
                type="text"
                className="input"
                placeholder="Departamento"
                value={extraData.departamento}
                onChange={(e) =>
                  setExtraData({ ...extraData, departamento: e.target.value })
                }
              />

              <input
                type="text"
                className="input"
                placeholder="Provincia"
                value={extraData.provincia}
                onChange={(e) =>
                  setExtraData({ ...extraData, provincia: e.target.value })
                }
              />

              <input
                type="text"
                className="input"
                placeholder="Distrito"
                value={extraData.distrito}
                onChange={(e) =>
                  setExtraData({ ...extraData, distrito: e.target.value })
                }
              />
            </div>

            <button className="button-primary" onClick={guardarDatosExtra}>
              Guardar y continuar →
            </button>
          </>
        )}

        {/* PASO 1: INGRESAR DNI */}
        {step === 1 && !loading && (
          <>
            <h2 className="title">Ingresa tu DNI</h2>

            <input
              type="text"
              maxLength="8"
              className="input"
              placeholder="00000000"
              value={dni}
              onChange={(e) => setDni(e.target.value.replace(/\D/, ""))}
            />

            <button className="button-primary" onClick={handleBuscarDni}>
              Buscar →
            </button>
          </>
        )}

        {/* PASO 2: VERIFICAR DATOS */}
        {step === 2 && dniData && (
          <>
            <h2 className="title">Verifica tus datos</h2>

            <div className="onpe-data-box">
              <p>
                <span className="onpe-data-label">Nombre:</span>{" "}
                {dniData.nombre_completo}
              </p>
              <p>
                <span className="onpe-data-label">Departamento:</span>{" "}
                {dniData.departamento}
              </p>
              <p>
                <span className="onpe-data-label">Provincia:</span>{" "}
                {dniData.provincia}
              </p>
              <p>
                <span className="onpe-data-label">Distrito:</span>{" "}
                {dniData.distrito}
              </p>
            </div>

            <button className="button-primary" onClick={() => setStep(3)}>
              Continuar → Reconocimiento Facial
            </button>
          </>
        )}

        {/* PASO 3: TOMAR FOTO */}
        {step === 3 && (
          <>
            <h2 className="title">Alinea tu rostro</h2>

            <div className="camera-wrapper">
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                style={{ width: "100%", borderRadius: 12 }}
              />
              <div className="face-circle"></div>
            </div>

            <button className="button-primary" onClick={capturePhoto}>
              Tomar Foto
            </button>
          </>
        )}

        {/* PASO 4: CONFIRMAR FOTO */}
        {step === 4 && photo && (
          <>
            <h2 className="title">¿Te gusta esta foto?</h2>

            <img src={photo} alt="capturada" className="preview-img" />

            <button className="button-primary" onClick={enviarAlBackend}>
              Sí, continuar
            </button>

            <button className="button-secondary" onClick={() => setStep(3)}>
              Repetir foto
            </button>
          </>
        )}

        {/* PASO 5: RESULTADO */}
        {step === 5 && result && (
          <>
            <h2
              className="title"
              style={{ color: result.status === "error" ? "red" : "green" }}
            >
              {result.status === "login_ok" &&
                `Bienvenido ${result.user} ✔`}
              {result.status === "registered" && "Registro completado ✔"}
              {result.status === "error" && `Error: ${result.message}`}
              {result.status === "flagged" &&
                `Advertencia: ${result.message}`}
            </h2>

            <button
              className="button-primary"
              onClick={() => {
                setStep(1);
                setResult(null);
                setPhoto(null);
                setDni("");
                setDniData(null);
              }}
            >
              Finalizar
            </button>
          </>
        )}
      </div>

      {/* SECCIÓN: FLUJO DEL SISTEMA */}
      <div className="flow-container">
        <div className="flow-card">
          <img src={require("../assets/flow/paso1.png")} className="flow-image" />
          <p className="flow-title">1. Ingresar DNI</p>
        </div>

        <div className="flow-card">
          <img src={require("../assets/flow/paso2.png")} className="flow-image" />
          <p className="flow-title">2. Verificar Datos</p>
        </div>

        <div className="flow-card">
          <img src={require("../assets/flow/paso3.png")} className="flow-image" />
          <p className="flow-title">3. Tomar Fotografía</p>
        </div>

        <div className="flow-card">
          <img src={require("../assets/flow/paso4.png")} className="flow-image" />
          <p className="flow-title">4. Confirmar Foto</p>
        </div>

        <div className="flow-card">
          <img src={require("../assets/flow/paso5.png")} className="flow-image" />
          <p className="flow-title">5. Ingresar al Sistema</p>
        </div>
      </div>
    </>
  );
}
