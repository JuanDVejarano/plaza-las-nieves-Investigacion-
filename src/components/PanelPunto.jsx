import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { EJES, TIPOS, asset, link360 } from "../util.js";

export default function PanelPunto({ p, n, total, onAnterior, onSiguiente }) {
  const [foto, setFoto] = useState(0);
  const visor = useRef(null);
  const e = EJES[p.eje];
  const fotos = p.fotos || [];

  useEffect(() => {
    const d = visor.current;
    const cerrar = (ev) => { if (ev.target === d) d.close(); };
    d?.addEventListener("click", cerrar);
    return () => d?.removeEventListener("click", cerrar);
  }, []);

  return (
    <>
      <div className="photo">
        {fotos.length > 0 && (
          <img src={asset(fotos[foto])} alt={p.titulo} onClick={() => visor.current?.showModal()} />
        )}
      </div>
      {fotos.length > 1 && (
        <div className="thumbs">
          {fotos.map((f, k) => (
            <button key={f} aria-label={`Foto ${k + 1}`} aria-current={k === foto} onClick={() => setFoto(k)}>
              <img src={asset(f)} alt="" />
            </button>
          ))}
        </div>
      )}
      <div className="body" style={{ "--c": e.color }}>
        <div className="tags">
          <span className="tag">{e.nombre}</span>
          <span className={"tag tipo " + p.tipo}>{TIPOS[p.tipo]}</span>
        </div>
        <h2>{n}. {p.titulo}</h2>
        {p.fuente && <div className="fuente">{p.fuente}</div>}
        <h3>Qué observamos</h3>
        <p>{p.observacion}</p>
        <h3>Por qué importa</h3>
        <p>{p.analisis}</p>
        {p.ver360 && (
          <Link className="ver360" to={link360(p.ver360)}>Ver este lugar en 360° →</Link>
        )}
        <div className="nav">
          <button onClick={onAnterior}>← Anterior</button>
          <span>{n} / {total}</span>
          <button onClick={onSiguiente}>Siguiente →</button>
        </div>
      </div>
      <dialog ref={visor} className="visor">
        <button aria-label="Cerrar" onClick={() => visor.current.close()}>×</button>
        {fotos.length > 0 && <img src={asset(fotos[foto])} alt={p.titulo} />}
      </dialog>
    </>
  );
}
