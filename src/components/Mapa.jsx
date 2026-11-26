import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PLAZA } from "../data.js";
import { EJES, TIPOS } from "../util.js";
import PlanoBase from "./PlanoBase.jsx";
import Pin, { Forma } from "./Pin.jsx";
import PanelPunto from "./PanelPunto.jsx";

const D = PLAZA;
const modoEdicion = typeof window !== "undefined" && window.location.search.includes("edit");

export default function Mapa() {
  const [params, setParams] = useSearchParams();
  const actual = params.get("p");
  const [ejes, setEjes] = useState(() => new Set(Object.keys(EJES)));
  const [tipos, setTipos] = useState(() => new Set(Object.keys(TIPOS)));
  const [coords, setCoords] = useState("");
  const svgRef = useRef(null);
  const panelRef = useRef(null);
  const planRef = useRef(null);

  const visible = (p) => ejes.has(p.eje) && tipos.has(p.tipo);
  const idx = useMemo(() => D.puntos.findIndex((p) => p.id === actual), [actual]);

  const toggle = (set, setter, k) => {
    const n = new Set(set);
    n.has(k) ? n.delete(k) : n.add(k);
    setter(n);
  };

  const abrir = (id) => {
    setParams({ p: id }, { replace: true });
    if (window.innerWidth <= 900) panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    document.title = D.titulo + " · Mapa de hallazgos";
  }, []);

  const clicEdicion = (ev) => {
    if (!modoEdicion) return;
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = ev.clientX;
    pt.y = ev.clientY;
    const c = pt.matrixTransform(svg.getScreenCTM().inverse());
    const txt = `x: ${Math.round(c.x)}, y: ${Math.round(c.y)}`;
    setCoords(txt);
    navigator.clipboard?.writeText(txt).catch(() => {});
  };

  return (
    <div className={modoEdicion ? "edit" : ""}>
      <header className="cabecera">
        <div>
          <h1>{D.titulo}</h1>
          <p className="sub">{D.subtitulo}</p>
          <p className="pregunta">{D.pregunta}</p>
        </div>
        <Link className="btn360" to="/recorrido">
          <Icono360 /> Recorrer la plaza en 360°
        </Link>
      </header>

      <main className="mapa">
        <div className="toolbar" role="group" aria-label="Filtros">
          {Object.entries(EJES).map(([k, v]) => (
            <button key={k} className="chip" style={{ "--c": v.color }} aria-pressed={ejes.has(k)} onClick={() => toggle(ejes, setEjes, k)}>
              <span className="dot" />
              {v.nombre}
            </button>
          ))}
          <span className="sep" />
          {Object.entries(TIPOS).map(([k, v]) => (
            <button key={k} className="chip" aria-pressed={tipos.has(k)} onClick={() => toggle(tipos, setTipos, k)}>
              <svg className="shape" viewBox="-8 -8 16 16" fill="#6f6a5f"><Forma tipo={k} r={6} /></svg>
              {v}
            </button>
          ))}
        </div>

        <section className="plan-card" aria-label="Plano de la plaza" ref={planRef}>
          <svg ref={svgRef} className="plano" viewBox="0 0 600 800" role="img" aria-label="Plano esquemático de la plaza con los puntos observados" onClick={clicEdicion}>
            <PlanoBase zonas={D.zonas} />
            {D.puntos.map((p, i) =>
              visible(p) ? <Pin key={p.id} p={p} n={i + 1} activo={p.id === actual} onAbrir={() => abrir(p.id)} /> : null
            )}
          </svg>
          <div className="legend">
            {Object.entries(TIPOS).map(([k, v]) => (
              <span key={k}>
                <svg viewBox="-8 -8 16 16" fill="#888"><Forma tipo={k} r={6} /></svg>
                {v}
              </span>
            ))}
            <span>Plano aproximado, reconstruido a partir de los videos.</span>
          </div>
        </section>

        <aside className="panel" ref={panelRef} aria-live="polite">
          {idx >= 0 ? (
            <PanelPunto
              key={actual}
              p={D.puntos[idx]}
              n={idx + 1}
              total={D.puntos.length}
              onAnterior={() => abrir(D.puntos[(idx - 1 + D.puntos.length) % D.puntos.length].id)}
              onSiguiente={() => abrir(D.puntos[(idx + 1) % D.puntos.length].id)}
            />
          ) : (
            <div className="empty">
              <b>Recorre la plaza</b>
              <p>Toca un punto del plano para ver las fotos, lo que observamos y por qué importa desde Ciencia, Tecnología y Sociedad.</p>
              <p>También puedes caminar por los pasillos con las imágenes 360° de la visita.</p>
              <Link className="btn360" to="/recorrido">Abrir recorrido 360°</Link>
            </div>
          )}
        </aside>
      </main>

      <section className="lista">
        <h2>Todos los hallazgos</h2>
        <div className="cards">
          {D.puntos.map((p, i) =>
            visible(p) ? (
              <button
                key={p.id}
                className="card"
                style={{ "--c": EJES[p.eje].color }}
                onClick={() => {
                  abrir(p.id);
                  planRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                <img src={import.meta.env.BASE_URL + p.fotos[0]} alt="" loading="lazy" />
                <div>
                  <small>{i + 1} · {EJES[p.eje].nombre} · {TIPOS[p.tipo]}</small>
                  <b>{p.titulo}</b>
                </div>
              </button>
            ) : null
          )}
        </div>
      </section>

      <footer className="pie">
        {D.equipo} — {D.materia}
        <br />
        Los rostros de las personas fueron difuminados para proteger su privacidad.
      </footer>
      {modoEdicion && <div className="editbar">{coords ? "Copiado → " + coords : "Modo edición · haz clic en el plano para copiar x, y"}</div>}
    </div>
  );
}

function Icono360() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <path d="M12 2a4 10 0 0 1 0 20a4 10 0 0 1 0-20" />
    </svg>
  );
}
