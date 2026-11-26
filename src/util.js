// Rutas a archivos de /public respetando la base del despliegue
export const asset = (p) => import.meta.env.BASE_URL + p;

export const EJES = {
  ciencia: { nombre: "Ciencia", color: "#2f7d6d" },
  tecnologia: { nombre: "Tecnología", color: "#3a5fa8" },
  sociedad: { nombre: "Sociedad", color: "#c2562d" },
};

export const TIPOS = { hallazgo: "Hallazgo", problema: "Problemática", saber: "Saber / práctica" };

export const link360 = (r) =>
  `/recorrido?v=${r.v}&t=${r.t}&yaw=${r.yaw ?? 0}&pitch=${r.pitch ?? 0}`;

export const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, "0")}`;
