import { EJES } from "../util.js";

// Forma según el tipo: círculo = hallazgo, rombo = problemática, cuadrado = saber
export function Forma({ tipo, r, className }) {
  if (tipo === "problema")
    return <path className={className} d={`M0 ${-r * 1.25}L${r * 1.25} 0L0 ${r * 1.25}L${-r * 1.25} 0Z`} />;
  if (tipo === "saber")
    return <rect className={className} x={-r} y={-r} width={2 * r} height={2 * r} rx={4} />;
  return <circle className={className} r={r} />;
}

export default function Pin({ p, n, activo, onAbrir }) {
  return (
    <g
      className={"pin" + (activo ? " active" : "")}
      transform={`translate(${p.x} ${p.y})`}
      tabIndex={0}
      role="button"
      aria-label={`${n}. ${p.titulo}`}
      style={{ "--c": EJES[p.eje].color }}
      onClick={(e) => {
        e.stopPropagation();
        onAbrir();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onAbrir();
        }
      }}
    >
      <title>{p.titulo}</title>
      <circle className="halo" r={19} />
      <Forma tipo={p.tipo} r={12} className="core" />
      <text>{n}</text>
    </g>
  );
}
