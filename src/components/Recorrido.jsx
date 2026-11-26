import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "pannellum";
import "pannellum/build/pannellum.css";
import { PLAZA } from "../data.js";
import { EJES, asset, mmss } from "../util.js";
import MiniMapa from "./MiniMapa.jsx";

const R = PLAZA.recorrido;
const pad = (t) => String(t).padStart(3, "0");
const sceneId = (v, t) => `${v}-${t}`;
const HFOV = 105;

export default function Recorrido() {
  const [params, setParams] = useSearchParams();
  // estado inicial desde la URL: #/recorrido?v=v3&t=40&yaw=36&pitch=-16
  const inicial = useRef(null);
  if (!inicial.current) {
    const v = R[params.get("v")] ? params.get("v") : "v2";
    inicial.current = {
      v,
      i: Math.max(0, R[v].tiempos.indexOf(Number(params.get("t")))),
      yaw: Number(params.get("yaw") || 0),
      pitch: Number(params.get("pitch") || 0),
    };
  }

  const [v, setV] = useState(inicial.current.v);
  const [i, setI] = useState(inicial.current.i);
  const [yaw, setYaw] = useState(inicial.current.yaw);
  const [caminando, setCaminando] = useState(false);
  const [tarjeta, setTarjeta] = useState(null);
  const contenedor = useRef(null);
  const viewer = useRef(null);
  const pos = useRef({ v, i });
  pos.current = { v, i };

  // Ir a un paso del recorrido (mantiene hacia dónde mira la persona)
  const ir = useCallback((nv, ni, reiniciarVista = false) => {
    const tiempos = R[nv].tiempos;
    const k = Math.max(0, Math.min(ni, tiempos.length - 1));
    const id = sceneId(nv, tiempos[k]);
    const vw = viewer.current;
    if (vw && vw.getScene() !== id) {
      if (reiniciarVista || nv !== pos.current.v) vw.loadScene(id, 0, 0, HFOV);
      else vw.loadScene(id, "same", "same", "same");
    }
    setV(nv);
    setI(k);
  }, []);
  const irRef = useRef(ir);
  irRef.current = ir;

  // Crear el visor una sola vez con todas las escenas
  useEffect(() => {
    const scenes = {};
    for (const [vk, r] of Object.entries(R)) {
      r.tiempos.forEach((t, k) => {
        const hotSpots = [];
        const flecha = (yawF, texto, destino) => ({
          pitch: -28,
          yaw: yawF,
          type: "custom",
          createTooltipFunc: (div) => {
            div.classList.add("hs-flecha");
            div.innerHTML =
              '<svg viewBox="0 0 24 24" fill="none" stroke="#2b2a27" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
            const s = document.createElement("span");
            s.textContent = texto;
            div.appendChild(s);
          },
          clickHandlerFunc: () => irRef.current(vk, destino),
        });
        if (k < r.tiempos.length - 1) hotSpots.push(flecha(0, "Adelante", k + 1));
        if (k > 0) hotSpots.push(flecha(180, "Atrás", k - 1));
        PLAZA.puntos.forEach((p, n) => {
          if (p.ver360 && p.ver360.v === vk && p.ver360.t === t)
            hotSpots.push({
              pitch: p.ver360.pitch ?? 0,
              yaw: p.ver360.yaw ?? 0,
              type: "custom",
              createTooltipFunc: (div) => {
                div.classList.add("hs-info");
                div.style.setProperty("--c", EJES[p.eje].color);
                div.textContent = n + 1;
                div.title = p.titulo;
              },
              clickHandlerFunc: () => setTarjeta({ p, n: n + 1 }),
            });
        });
        scenes[sceneId(vk, t)] = { type: "equirectangular", panorama: asset(`recorrido/${vk}/${pad(t)}.jpg`), hotSpots };
      });
    }
    const { v: v0, i: i0, yaw: y0, pitch: p0 } = inicial.current;
    const primera = sceneId(v0, R[v0].tiempos[i0]);
    scenes[primera].yaw = y0;
    scenes[primera].pitch = p0;

    const vw = window.pannellum.viewer(contenedor.current, {
      default: { firstScene: primera, autoLoad: true, sceneFadeDuration: 350, hfov: HFOV, compass: false, keyboardZoom: true },
      scenes,
    });
    vw.on("scenechange", (id) => {
      const [nv, nt] = id.split("-");
      setV(nv);
      setI(R[nv].tiempos.indexOf(Number(nt)));
    });
    viewer.current = vw;
    const reloj = setInterval(() => setYaw(vw.getYaw()), 200);
    return () => {
      clearInterval(reloj);
      vw.destroy();
      viewer.current = null;
    };
  }, []);

  // URL y precarga del siguiente paso
  useEffect(() => {
    setParams({ v, t: String(R[v].tiempos[i]) }, { replace: true });
    const sig = R[v].tiempos[i + 1];
    if (sig !== undefined) new Image().src = asset(`recorrido/${v}/${pad(sig)}.jpg`);
  }, [v, i, setParams]);

  // Caminar automáticamente
  useEffect(() => {
    if (!caminando) return;
    const id = setInterval(() => {
      const { v: cv, i: ci } = pos.current;
      if (ci >= R[cv].tiempos.length - 1) setCaminando(false);
      else ir(cv, ci + 1);
    }, 2600);
    return () => clearInterval(id);
  }, [caminando, ir]);

  // Teclado: n / p o AvPág / RePág
  useEffect(() => {
    const k = (e) => {
      if (e.target.tagName === "INPUT") return;
      const { v: cv, i: ci } = pos.current;
      if (e.key === "PageDown" || e.key === "n") { setCaminando(false); ir(cv, ci + 1); }
      if (e.key === "PageUp" || e.key === "p") { setCaminando(false); ir(cv, ci - 1); }
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [ir]);

  useEffect(() => {
    document.title = "Recorrido 360° · Plaza de Mercado Las Nieves";
  }, []);

  const r = R[v];
  const t = r.tiempos[i];
  const total = r.tiempos[r.tiempos.length - 1];

  return (
    <div className="recorrido">
      <div className="top">
        <Link className="volver" to="/">← Plano</Link>
        <h1>Recorrido 360° · Plaza Las Nieves</h1>
        <div className="tabs" role="group" aria-label="Elegir recorrido">
          {Object.entries(R).map(([k, rr]) => (
            <button key={k} aria-pressed={k === v} onClick={() => { setCaminando(false); setTarjeta(null); ir(k, 0, true); }}>
              {rr.nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="stage">
        <div ref={contenedor} className="pano" />
        <div className="detalle"><b>{r.nombre}</b>{r.detalle}</div>
        <MiniMapa ruta={r.ruta} t={t} yaw={yaw} />
        {tarjeta && (
          <div className="tarjeta" style={{ "--c": EJES[tarjeta.p.eje].color }}>
            <button className="cerrar" aria-label="Cerrar" onClick={() => setTarjeta(null)}>×</button>
            <img src={asset(tarjeta.p.fotos[0])} alt="" />
            <div>
              <small>{tarjeta.n} · {EJES[tarjeta.p.eje].nombre}</small>
              <b>{tarjeta.p.titulo}</b>
              <p>{tarjeta.p.observacion}</p>
              <Link to={`/?p=${tarjeta.p.id}`}>Ver análisis en el plano →</Link>
            </div>
          </div>
        )}
        {window.location.protocol === "file:" && (
          <div className="aviso">
            <div>
              <p><b>El recorrido 360° necesita abrirse desde un servidor web.</b></p>
              <p>Ejecuta <code>npm run dev</code> (o publica la carpeta <code>dist</code>).</p>
            </div>
          </div>
        )}
      </div>

      <div className="controles">
        <button aria-label="Paso anterior" disabled={i === 0} onClick={() => { setCaminando(false); ir(v, i - 1); }}>◀</button>
        <button aria-label={caminando ? "Pausar" : "Avanzar automáticamente"} onClick={() => setCaminando((c) => !c)}>
          {caminando ? "❚❚" : "▶"}<span>{caminando ? " Pausa" : " Caminar"}</span>
        </button>
        <button aria-label="Paso siguiente" disabled={i === r.tiempos.length - 1} onClick={() => { setCaminando(false); ir(v, i + 1); }}>▶</button>
        <input
          type="range"
          min={0}
          max={r.tiempos.length - 1}
          value={i}
          aria-label="Posición en el recorrido"
          onChange={(e) => { setCaminando(false); ir(v, Number(e.target.value)); }}
        />
        <span className="tiempo">{mmss(t)} / {mmss(total)}</span>
      </div>
    </div>
  );
}
