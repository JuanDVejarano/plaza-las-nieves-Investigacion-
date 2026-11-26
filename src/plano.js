// ============================================================
//  PLANO ESQUEMÁTICO (aproximado, reconstruido de los videos 360°)
//  Corredor izquierdo: zona amarilla (comidas) + zona azul.
//  Corredor derecho: zona verde. Tres pasillos los unen.
//  Coordenadas en un lienzo de 600 × 800.
// ============================================================
export const PIEZAS = [
  { x: 115, y: 60, w: 80, h: 340, zona: "amarilla" },
  { x: 115, y: 400, w: 80, h: 340, zona: "azul" },
  { x: 395, y: 60, w: 80, h: 680, zona: "verde" },
  { x: 195, y: 205, w: 200, h: 50, zona: "pasillo" },
  { x: 195, y: 400, w: 200, h: 50, zona: "pasillo" },
  { x: 195, y: 595, w: 200, h: 50, zona: "pasillo" },
];

export const COLORES = { amarilla: "#f5df98", azul: "#b9e3d8", verde: "#cbe7ae", pasillo: "#d9ece6" };

export const ACCESOS = [
  { x: 155, y: 60, arriba: true },
  { x: 155, y: 740 },
  { x: 435, y: 740 },
];
