export const CATEGORIAS_BASE_50: readonly string[] = [
  "Casual",
  "Zombies",
  "Terror",
  "Trabajo en equipo",
  "Competencia",
  "Simulación",
  "Acción",
  "Supervivencia",
  "Aventura",
  "Social",
  "Rol",
  "Minijuegos",
  "RPG",
  "Tower Defense",
  "Combate",
  "Conducción",
  "Construcción",
  "Anime",
  "Colección",
  "Competitivo",
  "Obby",
  "Vida virtual",
  "Creatividad",
  "Deportes",
  "FPS",
  "Gestión",
  "Mascotas",
  "Moda",
  "Obstáculos",
  "Pesca",
  "Avatares",
  "Estrategia",
  "Sandbox",
  "Animales",
  "Carreras",
  "Exploración",
  "Física",
  "Jardinería",
  "Misterio",
  "Música",
  "Trabajo",
  "Sigilo",
  "Puzles",
  "Parkour",
  "Shooter",
  "Superhéroes",
  "Fantasía",
  "Ciencia ficción",
  "Postapocalíptico",
  "Medieval",
];

export function limpiarNombreCategoria(valor: string): string {
  return valor.replace(/\s+/g, " ").replace(/\//g, "").trim();
}

export function claveCategoria(valor: string): string {
  return limpiarNombreCategoria(valor)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function separarCategorias(valor: string): string[] {
  return valor
    .split("/")
    .map((parte) => limpiarNombreCategoria(parte))
    .filter(Boolean);
}

export function unirCategoriasConBarras(categorias: string[]): string {
  const resultado: string[] = [];
  const vistas = new Set<string>();

  for (const cat of categorias) {
    const limpia = limpiarNombreCategoria(cat);
    const clave = claveCategoria(limpia);
    if (!limpia || !clave || vistas.has(clave)) continue;
    vistas.add(clave);
    resultado.push(limpia);
  }

  return resultado.join(" / ");
}