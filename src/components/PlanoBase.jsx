import { PIEZAS, COLORES, ACCESOS } from "../plano.js";

// Dibujo del plano (para usar dentro de un <svg viewBox="0 0 600 800">)
export default function PlanoBase({ etiquetas = true, zonas = [] }) {
  return (
    <g>
      {/* calle (exterior) */}
      <rect x={0} y={756} width={600} height={44} fill="#e4ddd0" />
      {etiquetas && <text x={300} y={780} className="zone-label">Exterior · calle</text>}

      {/* muro: cada pieza con borde, luego el relleno encima (así se unen) */}
      {PIEZAS.map((p, i) => (
        <rect key={"m" + i} x={p.x - 3} y={p.y - 3} width={p.w + 6} height={p.h + 6} fill="#a99d82" rx={4} />
      ))}
      {PIEZAS.map((p, i) => (
        <rect key={"p" + i} x={p.x} y={p.y} width={p.w} height={p.h} fill={COLORES[p.zona]} rx={2} />
      ))}

      {ACCESOS.map((a, i) => (
        <g key={"a" + i}>
          <rect x={a.x - 18} y={a.y - 4} width={36} height={8} fill="#fff" />
          {etiquetas && (
            <text x={a.x} y={a.arriba ? a.y - 10 : a.y + 14} className="acceso-label">acceso</text>
          )}
        </g>
      ))}

      {etiquetas &&
        zonas.map((z, i) => (
          <text
            key={"z" + i}
            x={z.x}
            y={z.y}
            className="zone-label"
            transform={z.rotar ? `rotate(${z.lado === "der" ? 90 : -90} ${z.x} ${z.y})` : undefined}
          >
            {z.texto}
          </text>
        ))}
    </g>
  );
}
