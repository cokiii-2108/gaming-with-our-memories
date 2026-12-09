export type IntegranteDemo = "Usuario 1" | "Usuario 2";

export type PestanaActiva =
  | "juegos"
  | "ranking"
  | "estadisticas"
  | "logros"
  | "pendientes"
  | "galeria";

export type FiltroRapido = "todos" | "favoritos" | "falta_puntuar";

export type CriterioOrden =
  | "reciente"
  | "mayor_puntaje"
  | "menor_puntaje"
  | "alfabetico";

export type IconoJugadorId = "estrella" | "corazon" | "joystick" | "rayo";

export type ColorAcentoId = "azul" | "verde" | "celeste" | "violeta" | "rosa";

export type ModoTema = "oscuro" | "claro";

export type TamanoFuente = "pequena" | "normal" | "grande";

export type ModoRuleta = "pendientes" | "todos";

export interface PreferenciasVisuales {
  colorPrincipal: ColorAcentoId;
  tema: ModoTema;
  tamanoFuente: TamanoFuente;
}

export interface PerfilJugador {
  emailKey: string;
  apodo: string;
  avatarUrl: string;
  icono: IconoJugadorId;
  colorIdentificativo: ColorAcentoId;
  preferencias: PreferenciasVisuales;
}

export interface CalificacionJugador {
  jugador: string;
  simbolo: string;
  color: ColorAcentoId;
  puntaje: number;
  opinion: string;
}

export interface EventoSala {
  id: string;
  actor: string;
  simbolo: string;
  texto: string;
  hora: string;
}

export interface SalaGaming {
  id: string;
  nombre: string;
  contrasena: string;
  creadaPor: string;
  creadorUid?: string;
  miembros?: Record<string, "admin" | "miembro">;
  miembrosUids?: string[];
  conectados: string[];
  actividadReciente: EventoSala[];
}

export interface JuegoRoblox {
  id: string;
  salaId: string;
  titulo: string;
  genero: string;
  placeId: string;
  imagenUrl: string;
  pendiente: boolean;
  calificaciones: Record<string, CalificacionJugador>;
  creadoEnMs: number;
}

export interface CategoriaExtraDoc {
  id: string;
  nombre: string;
  reemplazaClave?: string;
  eliminada?: boolean;
}

export interface OpcionIconoJugador {
  id: IconoJugadorId;
  simbolo: string;
  etiqueta: string;
}

export interface ColorRuleta5Colores {
  id: ColorAcentoId;
  nombre: string;
  hex: string;
  hexOscuro: string;
}

export interface ParticulaCelebracion {
  left: string;
  delay: string;
  dur: string;
  color: string;
  forma: string;
}

export const CLAVE_ADMIN = "47987706.qb";
export const STORAGE_ADMIN_KEY = "gwom_admin_activo_v1";
export const STORAGE_DEMO_USER_KEY = "gwom_demo_user_v1";
export const STORAGE_SALA_ACTIVA_KEY = "gwom_sala_activa_v1";
export const STORAGE_PERFIL_EMAIL_PREFIX = "gwom_perfil_email_v2_";

export const PREFS_POR_DEFECTO: PreferenciasVisuales = {
  colorPrincipal: "violeta",
  tema: "claro",
  tamanoFuente: "normal",
};

export const ICONOS_JUGADOR: OpcionIconoJugador[] = [
  { id: "estrella", simbolo: "★", etiqueta: "Estrella" },
  { id: "corazon", simbolo: "♥", etiqueta: "Corazón" },
  { id: "joystick", simbolo: "🎮", etiqueta: "Joystick" },
  { id: "rayo", simbolo: "⚡", etiqueta: "Rayo" },
];

export const PALETA_RULETA_5_COLORES: ColorRuleta5Colores[] = [
  { id: "violeta", nombre: "Violeta", hex: "#9333ea", hexOscuro: "#7e22ce" },
  { id: "rosa", nombre: "Rosa", hex: "#ec4899", hexOscuro: "#db2777" },
  { id: "azul", nombre: "Azul", hex: "#2563eb", hexOscuro: "#1d4ed8" },
  { id: "verde", nombre: "Verde", hex: "#10b981", hexOscuro: "#059669" },
  { id: "celeste", nombre: "Celeste", hex: "#0ea5e9", hexOscuro: "#0284c7" },
];

export const PARTICULAS_CELEBRACION: ParticulaCelebracion[] = [
  { left: "6%", delay: "0s", dur: "2.4s", color: "#9333ea", forma: "●" },
  { left: "14%", delay: "0.25s", dur: "2.7s", color: "#ec4899", forma: "✦" },
  { left: "22%", delay: "0.1s", dur: "2.3s", color: "#2563eb", forma: "■" },
  { left: "30%", delay: "0.4s", dur: "2.8s", color: "#10b981", forma: "★" },
  { left: "38%", delay: "0.15s", dur: "2.5s", color: "#0ea5e9", forma: "●" },
  { left: "46%", delay: "0.35s", dur: "2.2s", color: "#f59e0b", forma: "✦" },
  { left: "54%", delay: "0.05s", dur: "2.6s", color: "#ec4899", forma: "■" },
  { left: "62%", delay: "0.3s", dur: "2.4s", color: "#9333ea", forma: "★" },
  { left: "70%", delay: "0.2s", dur: "2.7s", color: "#10b981", forma: "●" },
  { left: "78%", delay: "0.45s", dur: "2.3s", color: "#2563eb", forma: "✦" },
  { left: "86%", delay: "0.12s", dur: "2.5s", color: "#0ea5e9", forma: "■" },
  { left: "93%", delay: "0.28s", dur: "2.6s", color: "#f59e0b", forma: "★" },
];
