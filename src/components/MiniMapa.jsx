import PlanoBase from "./PlanoBase.jsx";

// Posición interpolada sobre la ruta [[x, y, segundo], ...]
function posicion(ruta, t) {
  if (!ruta) return null;
  if (t <= ruta[0][2]) return ruta[0];
  for (let k = 1; k < ruta.length; k++) {
    const [x0, y0, t0] = ruta[k - 1];
    const [x1, y1, t1] = ruta[k];
    if (t <= t1) {
      const f = (t - t0) / (t1 - t0);
      return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f];
    }
  }
  return ruta[ruta.length - 1];
}

// Rumbo del tramo actual (grados, 0 = hacia arriba en el plano)
function rumbo(ruta, t) {
  let k = ruta.findIndex((p) => p[2] >= t);
  if (k <= 0) k = 1;
  const [x0, y0] = ruta[k - 1];
  const [x1, y1] = ruta[k];
  return (Math.atan2(x1 - x0, -(y1 - y0)) * 180) / Math.PI;
}

export default function MiniMapa({ ruta, t, yaw }) {
  const pos = posicion(ruta, t);
  return (
    <div className="mini" aria-hidden="true">
      <svg viewBox="0 0 600 800">
        <PlanoBase etiquetas={false} />
        {ruta && <path className="ruta" d={"M" + ruta.map((p) => p[0] + " " + p[1]).join("L")} />}
        {pos && (
          <g transform={`translate(${pos[0]} ${pos[1]}) rotate(${rumbo(ruta, t) + yaw})`}>
            <path className="cono" d="M0 0L-40 -90A98 98 0 0 1 40 -90Z" />
            <circle className="yo" r={20} />
          </g>
        )}
      </svg>
      <div className="nota">{pos ? "Posición aproximada" : "Afuera de la plaza"}</div>
    </div>
  );
}
