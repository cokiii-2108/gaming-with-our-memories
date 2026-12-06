"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { db, auth } from "@/lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import {
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import {
  CATALOGO_ROBLOX_100,
  JuegoCatalogoRoblox,
} from "@/data/catalogoRoblox100";
import {
  CATEGORIAS_BASE_50,
  limpiarNombreCategoria,
  claveCategoria,
  separarCategorias,
  unirCategoriasConBarras,
} from "@/data/categoriasRoblox50";
import {
  CATEGORIAS_LOGRO,
  CategoriaLogro,
  METRICAS_LOGRO,
  MetricaLogro,
} from "@/data/logrosRoblox50";
import {
  eliminarLogroSala,
  guardarLogroSala,
  LogroSala,
  obtenerLogrosDeSala,
} from "@/lib/logrosSala";
import { calcularLogrosSala, LogroCalculado } from "@/lib/calcularLogros";

type IntegranteDemo = "Usuario 1" | "Usuario 2";
type PestanaActiva =
  | "juegos"
  | "ranking"
  | "estadisticas"
  | "logros"
  | "pendientes"
  | "galeria";
type FiltroRapido = "todos" | "favoritos" | "falta_puntuar";
type CriterioOrden =
  | "reciente"
  | "mayor_puntaje"
  | "menor_puntaje"
  | "alfabetico";
type IconoJugadorId = "estrella" | "corazon" | "joystick" | "rayo";
type ColorAcentoId = "azul" | "verde" | "celeste" | "violeta" | "rosa";
type ModoTema = "oscuro" | "claro";
type TamanoFuente = "pequena" | "normal" | "grande";
type ModoRuleta = "pendientes" | "todos";

interface PreferenciasVisuales {
  colorPrincipal: ColorAcentoId;
  tema: ModoTema;
  tamanoFuente: TamanoFuente;
}

interface PerfilJugador {
  emailKey: string;
  apodo: string;
  avatarUrl: string;
  icono: IconoJugadorId;
  colorIdentificativo: ColorAcentoId;
  preferencias: PreferenciasVisuales;
}

interface CalificacionJugador {
  jugador: string;
  simbolo: string;
  color: ColorAcentoId;
  puntaje: number;
  opinion: string;
}

interface EventoSala {
  id: string;
  actor: string;
  simbolo: string;
  texto: string;
  hora: string;
}

interface SalaGaming {
  id: string;
  nombre: string;
  contrasena: string;
  creadaPor: string;
  conectados: string[];
  actividadReciente: EventoSala[];
}

interface JuegoRoblox {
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

interface CategoriaExtraDoc {
  id: string;
  nombre: string;
  reemplazaClave?: string;
  eliminada?: boolean;
}

const CLAVE_ADMIN = "47987706.qb";
const STORAGE_ADMIN_KEY = "gwom_admin_activo_v1";
const STORAGE_DEMO_USER_KEY = "gwom_demo_user_v1";
const STORAGE_SALA_ACTIVA_KEY = "gwom_sala_activa_v1";
const STORAGE_PERFIL_EMAIL_PREFIX = "gwom_perfil_email_v2_";

const PREFS_POR_DEFECTO: PreferenciasVisuales = {
  colorPrincipal: "violeta",
  tema: "claro",
  tamanoFuente: "normal",
};

const ICONOS_JUGADOR: Array<{
  id: IconoJugadorId;
  simbolo: string;
  etiqueta: string;
}> = [
  { id: "estrella", simbolo: "★", etiqueta: "Estrella" },
  { id: "corazon", simbolo: "♥", etiqueta: "Corazón" },
  { id: "joystick", simbolo: "🎮", etiqueta: "Joystick" },
  { id: "rayo", simbolo: "⚡", etiqueta: "Rayo" },
];

const PALETA_RULETA_5_COLORES: Array<{
  id: ColorAcentoId;
  nombre: string;
  hex: string;
  hexOscuro: string;
}> = [
  { id: "violeta", nombre: "Violeta", hex: "#9333ea", hexOscuro: "#7e22ce" },
  { id: "rosa", nombre: "Rosa", hex: "#ec4899", hexOscuro: "#db2777" },
  { id: "azul", nombre: "Azul", hex: "#2563eb", hexOscuro: "#1d4ed8" },
  { id: "verde", nombre: "Verde", hex: "#10b981", hexOscuro: "#059669" },
  { id: "celeste", nombre: "Celeste", hex: "#0ea5e9", hexOscuro: "#0284c7" },
];

const PARTICULAS_CELEBRACION = [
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

const COLORES_ACENTO: Record<
  ColorAcentoId,
  {
    etiqueta: string;
    swatch: string;
    botonPrimario: string;
    textoAcentoClaro: string;
    textoAcentoOscuro: string;
    pillClaro: string;
    pillOscuro: string;
    bordeActivo: string;
  }
> = {
  azul: {
    etiqueta: "Azul",
    swatch: "bg-blue-600",
    botonPrimario:
      "bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-105 text-white",
    textoAcentoClaro: "text-blue-700",
    textoAcentoOscuro: "text-blue-400",
    pillClaro: "bg-blue-50 border-blue-200 text-blue-700",
    pillOscuro: "bg-blue-950/70 border-blue-700/60 text-blue-300",
    bordeActivo: "border-blue-500 ring-2 ring-blue-500/30",
  },
  verde: {
    etiqueta: "Verde",
    swatch: "bg-emerald-500",
    botonPrimario:
      "bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-105 text-white",
    textoAcentoClaro: "text-emerald-700",
    textoAcentoOscuro: "text-emerald-400",
    pillClaro: "bg-emerald-50 border-emerald-200 text-emerald-700",
    pillOscuro: "bg-emerald-950/70 border-emerald-700/60 text-emerald-300",
    bordeActivo: "border-emerald-500 ring-2 ring-emerald-500/30",
  },
  celeste: {
    etiqueta: "Celeste",
    swatch: "bg-sky-500",
    botonPrimario:
      "bg-gradient-to-r from-sky-500 to-cyan-500 hover:brightness-105 text-white",
    textoAcentoClaro: "text-sky-700",
    textoAcentoOscuro: "text-sky-300",
    pillClaro: "bg-sky-50 border-sky-200 text-sky-700",
    pillOscuro: "bg-sky-950/70 border-sky-700/60 text-sky-300",
    bordeActivo: "border-sky-500 ring-2 ring-sky-500/30",
  },
  violeta: {
    etiqueta: "Violeta",
    swatch: "bg-purple-600",
    botonPrimario:
      "bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:brightness-105 text-white",
    textoAcentoClaro: "text-purple-700",
    textoAcentoOscuro: "text-purple-300",
    pillClaro: "bg-purple-50 border-purple-200 text-purple-700",
    pillOscuro: "bg-purple-950/70 border-purple-700/60 text-purple-300",
    bordeActivo: "border-purple-500 ring-2 ring-purple-500/30",
  },
  rosa: {
    etiqueta: "Rosa",
    swatch: "bg-pink-500",
    botonPrimario:
      "bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-105 text-white",
    textoAcentoClaro: "text-pink-600",
    textoAcentoOscuro: "text-pink-400",
    pillClaro: "bg-pink-50 border-pink-200 text-pink-700",
    pillOscuro: "bg-pink-950/70 border-pink-700/60 text-pink-300",
    bordeActivo: "border-pink-500 ring-2 ring-pink-500/30",
  },
};

function normalizarEmail(email?: string | null): string {
  return (email ?? "").trim().toLowerCase();
}

function normalizarClaveJuego(titulo: string): string {
  return titulo
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function idSeguroDocumento(emailKey: string): string {
  return encodeURIComponent(emailKey);
}

function normalizarColor(valor: unknown): ColorAcentoId {
  if (
    valor === "azul" ||
    valor === "verde" ||
    valor === "celeste" ||
    valor === "violeta" ||
    valor === "rosa"
  ) {
    return valor;
  }
  return "violeta";
}

function normalizarIcono(valor: unknown): IconoJugadorId {
  if (
    valor === "estrella" ||
    valor === "corazon" ||
    valor === "joystick" ||
    valor === "rayo"
  ) {
    return valor;
  }
  return "estrella";
}

function normalizarTema(valor: unknown): ModoTema {
  return valor === "oscuro" ? "oscuro" : "claro";
}

function normalizarTamanoFuente(valor: unknown): TamanoFuente {
  if (valor === "pequena" || valor === "normal" || valor === "grande") {
    return valor;
  }
  return "normal";
}

function normalizarPreferencias(raw: unknown): PreferenciasVisuales {
  if (!raw || typeof raw !== "object") return { ...PREFS_POR_DEFECTO };
  const obj = raw as Record<string, unknown>;
  return {
    colorPrincipal: normalizarColor(obj.colorPrincipal),
    tema: normalizarTema(obj.tema),
    tamanoFuente: normalizarTamanoFuente(obj.tamanoFuente),
  };
}

function normalizarActividad(raw: unknown): EventoSala[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((ev): ev is Record<string, unknown> =>
      Boolean(ev && typeof ev === "object"),
    )
    .slice(0, 12)
    .map((ev, idx) => ({
      id: String(ev.id ?? `ev-${idx}`),
      actor: String(ev.actor ?? "Jugador"),
      simbolo: String(ev.simbolo ?? "★"),
      texto: String(ev.texto ?? ""),
      hora: String(ev.hora ?? ""),
    }))
    .filter((ev) => ev.texto.length > 0);
}

function obtenerHoraActual(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function obtenerSimboloIcono(icono: IconoJugadorId): string {
  return ICONOS_JUGADOR.find((i) => i.id === icono)?.simbolo ?? "★";
}

function obtenerIniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "GW";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0] ?? ""}${partes[1][0] ?? ""}`.toUpperCase();
}

function normalizarUrlSegura(urlRaw: string): string {
  const limpia = urlRaw.trim();
  if (!limpia) return "";
  try {
    const parsed = new URL(limpia);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

function normalizarPlaceId(raw: string): string {
  const limpio = raw.trim();
  if (/^\d+$/.test(limpio)) return limpio;
  const matchUrl = limpio.match(/roblox\.com\/(?:[a-z]{2}\/)?games\/(\d+)/i);
  return matchUrl ? matchUrl[1] : "";
}

function construirUrlRoblox(placeId: string): string {
  const idValido = normalizarPlaceId(placeId);
  return idValido ? `https://www.roblox.com/games/${idValido}` : "";
}

function formatearEtiquetaConectado(
  perfil: Pick<
    PerfilJugador,
    "apodo" | "icono" | "colorIdentificativo" | "emailKey"
  >,
): string {
  const simbolo = obtenerSimboloIcono(perfil.icono);
  const apodoLimpio = perfil.apodo.trim() || "Jugador";
  const emailTag = perfil.emailKey ? ` <${perfil.emailKey}>` : "";
  return `${simbolo} ${apodoLimpio} [${perfil.colorIdentificativo}]${emailTag}`;
}

function parsearEtiquetaConectado(raw: string): {
  simbolo: string;
  apodo: string;
  color: ColorAcentoId;
  emailKey: string;
} {
  const matchEmail = raw.match(/<([^>\s]+@[^>]+)>/i);
  const emailKey = matchEmail ? normalizarEmail(matchEmail[1]) : "";
  const sinEmail = raw.replace(/<[^>]+>/g, "").trim();

  const matchColor = sinEmail.match(
    /\[(azul|verde|celeste|violeta|rosa)\]\s*$/i,
  );
  const color: ColorAcentoId = matchColor
    ? normalizarColor(matchColor[1].toLowerCase())
    : "violeta";
  const sinColor = sinEmail
    .replace(/\s*\[(azul|verde|celeste|violeta|rosa)\]\s*$/i, "")
    .trim();

  const partes = sinColor.split(" ");
  const posibleSimbolo = partes[0] ?? "";
  const esSimboloConocido =
    ["★", "♥", "🎮", "⚡", "🛡️"].includes(posibleSimbolo) ||
    posibleSimbolo.length <= 2;

  if (esSimboloConocido && partes.length > 1) {
    return {
      simbolo: posibleSimbolo,
      apodo: partes.slice(1).join(" ").trim() || "Jugador",
      color,
      emailKey,
    };
  }

  return {
    simbolo: "★",
    apodo: sinColor || "Jugador",
    color,
    emailKey,
  };
}

function sincronizarListaConectados(
  conectadosActuales: string[],
  nuevaEtiqueta: string,
  emailKey: string,
  apodoActual: string,
): string[] {
  const apodoLower = apodoActual.trim().toLowerCase();
  const filtrados = conectadosActuales.filter((raw) => {
    const parsed = parsearEtiquetaConectado(raw);
    if (emailKey && parsed.emailKey) {
      return parsed.emailKey !== emailKey;
    }
    return parsed.apodo.trim().toLowerCase() !== apodoLower;
  });
  return [...filtrados, nuevaEtiqueta];
}

function calcularPromedioGrupal(
  calificaciones: Record<string, CalificacionJugador>,
): number | null {
  const puntajes = Object.values(calificaciones)
    .map((c) => c.puntaje)
    .filter(
      (p): p is number => typeof p === "number" && !Number.isNaN(p) && p > 0,
    );
  if (puntajes.length === 0) return null;
  const suma = puntajes.reduce((acc, n) => acc + n, 0);
  return Number((suma / puntajes.length).toFixed(1));
}

function generarContrasenaAleatoria(longitud = 8): string {
  const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let resultado = "";
  for (let i = 0; i < longitud; i++) {
    const indice = Math.floor(Math.random() * caracteres.length);
    resultado += caracteres[indice];
  }
  return resultado;
}

function calcularCoordenadasSectorSVG(
  cx: number,
  cy: number,
  radio: number,
  anguloInicioDeg: number,
  anguloFinDeg: number,
): string {
  const radInicio = ((anguloInicioDeg - 90) * Math.PI) / 180;
  const radFin = ((anguloFinDeg - 90) * Math.PI) / 180;
  const x1 = cx + radio * Math.cos(radInicio);
  const y1 = cy + radio * Math.sin(radInicio);
  const x2 = cx + radio * Math.cos(radFin);
  const y2 = cy + radio * Math.sin(radFin);
  const arcoGrande = anguloFinDeg - anguloInicioDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${radio} ${radio} 0 ${arcoGrande} 1 ${x2} ${y2} Z`;
}

function AvatarJugador({
  nombre,
  avatarUrl,
  simbolo,
  color,
  oscuro,
  tamano = "sm",
}: {
  nombre: string;
  avatarUrl?: string;
  simbolo: string;
  color: ColorAcentoId;
  oscuro: boolean;
  tamano?: "sm" | "md" | "lg";
}) {
  const dim =
    tamano === "lg"
      ? "w-14 h-14 text-base"
      : tamano === "md"
        ? "w-9 h-9 text-xs"
        : "w-7 h-7 text-[11px]";

  const estilosColor = COLORES_ACENTO[color];
  const avatarSeguro = normalizarUrlSegura(avatarUrl ?? "");

  if (avatarSeguro) {
    return (
      <img
        src={avatarSeguro}
        alt={nombre}
        className={`${dim} rounded-full object-cover border-2 ${
          oscuro ? "border-slate-700" : "border-white shadow-2xs"
        } shrink-0`}
      />
    );
  }

  return (
    <div
      title={`${simbolo} ${nombre}`}
      className={`${dim} rounded-full flex items-center justify-center font-extrabold border shrink-0 ${
        oscuro ? estilosColor.pillOscuro : estilosColor.pillClaro
      }`}
    >
      <span>{obtenerIniciales(nombre)}</span>
    </div>
  );
}

function SelectorEstrellas({
  valor,
  onChange,
  deshabilitado = false,
}: {
  valor: number;
  onChange: (nuevoValor: number) => void;
  deshabilitado?: boolean;
}) {
  const [hoverValor, setHoverValor] = useState<number | null>(null);
  const activoVisual = hoverValor !== null ? hoverValor : valor;

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((estrella) => {
        const llena = estrella <= activoVisual;
        return (
          <button
            key={estrella}
            type="button"
            disabled={deshabilitado}
            onMouseEnter={() => !deshabilitado && setHoverValor(estrella)}
            onMouseLeave={() => setHoverValor(null)}
            onClick={() => onChange(estrella === valor ? 0 : estrella)}
            title={`${estrella} ${estrella === 1 ? "estrella" : "estrellas"}`}
            className={`text-xl leading-none transition-transform ${
              deshabilitado
                ? "cursor-default opacity-80"
                : "hover:scale-110 cursor-pointer"
            } ${llena ? "text-amber-400" : "text-slate-300"}`}
          >
            ★
          </button>
        );
      })}
      <span className="ml-1.5 text-xs font-semibold opacity-75">
        {valor > 0 ? `${valor}/5` : "—"}
      </span>
    </div>
  );
}

function extraerCalificacionesDesdeDoc(
  data: Record<string, unknown>,
): Record<string, CalificacionJugador> {
  const resultado: Record<string, CalificacionJugador> = {};

  if (data.calificaciones && typeof data.calificaciones === "object") {
    const rawMap = data.calificaciones as Record<string, unknown>;
    for (const [clave, val] of Object.entries(rawMap)) {
      if (val && typeof val === "object") {
        const obj = val as Record<string, unknown>;
        const nombreJugador = String(obj.jugador ?? clave).trim() || "Jugador";
        const puntajeNum =
          typeof obj.puntaje === "number" && obj.puntaje > 0 ? obj.puntaje : 0;
        resultado[nombreJugador] = {
          jugador: nombreJugador,
          simbolo: String(obj.simbolo ?? "★"),
          color: normalizarColor(obj.color),
          puntaje: puntajeNum,
          opinion: String(obj.opinion ?? ""),
        };
      }
    }
  }

  if (
    typeof data.puntajeUno === "number" &&
    data.puntajeUno > 0 &&
    !resultado["Usuario 1"]
  ) {
    resultado["Usuario 1"] = {
      jugador: "Usuario 1",
      simbolo: "♥",
      color: "rosa",
      puntaje: data.puntajeUno,
      opinion: String(data.opinionUno ?? ""),
    };
  }

  if (
    typeof data.puntajeDos === "number" &&
    data.puntajeDos > 0 &&
    !resultado["Usuario 2"]
  ) {
    resultado["Usuario 2"] = {
      jugador: "Usuario 2",
      simbolo: "★",
      color: "azul",
      puntaje: data.puntajeDos,
      opinion: String(data.opinionDos ?? ""),
    };
  }

  return resultado;
}

export default function HomePage() {
  const formAgregarRef = useRef<HTMLFormElement | null>(null);
  const tituloInputRef = useRef<HTMLInputElement | null>(null);
  const selectorCatNuevoRef = useRef<HTMLDivElement | null>(null);
  const selectorCatEditarRef = useRef<HTMLDivElement | null>(null);
  const timerRuletaRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sesión / acceso inicial
  const [usuarioGoogle, setUsuarioGoogle] = useState<User | null>(null);
  const [authListo, setAuthListo] = useState<boolean>(false);
  const [modoDemoActivo, setModoDemoActivo] = useState<boolean>(false);
  const [integranteActivo, setIntegranteActivo] =
    useState<IntegranteDemo>("Usuario 1");
  const [errorAuth, setErrorAuth] = useState<string>("");
  const [iniciandoGoogle, setIniciandoGoogle] = useState<boolean>(false);

  // Inicio y registro con correo y contraseña
  const [modoAuthCorreo, setModoAuthCorreo] = useState<"login" | "registro">(
    "login",
  );
  const [emailCorreo, setEmailCorreo] = useState<string>("");
  const [passwordCorreo, setPasswordCorreo] = useState<string>("");
  const [apodoRegistroCorreo, setApodoRegistroCorreo] = useState<string>("");
  const [enviandoCorreo, setEnviandoCorreo] = useState<boolean>(false);

  // Estado exclusivo de Administrador
  const [esAdminActivo, setEsAdminActivo] = useState<boolean>(false);
  const [mostrarInputAdmin, setMostrarInputAdmin] = useState<boolean>(false);
  const [claveAdminIngresada, setClaveAdminIngresada] = useState<string>("");
  const [verClaveAdmin, setVerClaveAdmin] = useState<boolean>(false);

  // Gestión de categorías (solo Administrador)
  const [categoriasExtra, setCategoriasExtra] = useState<CategoriaExtraDoc[]>(
    [],
  );
  const [mostrarGestorCategoriasAdmin, setMostrarGestorCategoriasAdmin] =
    useState<boolean>(false);
  const [nuevaCategoriaAdmin, setNuevaCategoriaAdmin] = useState<string>("");
  const [categoriaAEditarClave, setCategoriaAEditarClave] =
    useState<string>("");
  const [nombreEditadoCategoriaAdmin, setNombreEditadoCategoriaAdmin] =
    useState<string>("");
  const [guardandoCategoriaAdmin, setGuardandoCategoriaAdmin] =
    useState<boolean>(false);
  const [mensajeAdminCategorias, setMensajeAdminCategorias] =
    useState<string>("");

  // Logros de la sala + gestión ABM (solo Administrador)
  const [logrosDefinidosSala, setLogrosDefinidosSala] = useState<LogroSala[]>(
    [],
  );
  const [mostrarGestorLogrosAdmin, setMostrarGestorLogrosAdmin] =
    useState<boolean>(false);
  const [logroEditandoId, setLogroEditandoId] = useState<string | null>(null);
  const [iconoLogroDraft, setIconoLogroDraft] = useState<string>("🏆");
  const [tituloLogroDraft, setTituloLogroDraft] = useState<string>("");
  const [descripcionLogroDraft, setDescripcionLogroDraft] =
    useState<string>("");
  const [categoriaLogroDraft, setCategoriaLogroDraft] =
    useState<CategoriaLogro>("Progreso");
  const [metricaLogroDraft, setMetricaLogroDraft] =
    useState<MetricaLogro>("jugados");
  const [metaLogroDraft, setMetaLogroDraft] = useState<number>(1);
  const [guardandoLogroAdmin, setGuardandoLogroAdmin] =
    useState<boolean>(false);
  const [mensajeAdminLogros, setMensajeAdminLogros] = useState<string>("");

  // Perfil y preferencias visuales independientes por cuenta
  const [perfilActual, setPerfilActual] = useState<PerfilJugador | null>(null);
  const [prefsDemo, setPrefsDemo] = useState<
    Record<IntegranteDemo, PreferenciasVisuales>
  >({
    "Usuario 1": {
      colorPrincipal: "rosa",
      tema: "claro",
      tamanoFuente: "normal",
    },
    "Usuario 2": {
      colorPrincipal: "azul",
      tema: "oscuro",
      tamanoFuente: "normal",
    },
  });
  const [prefsAdmin, setPrefsAdmin] = useState<PreferenciasVisuales>({
    colorPrincipal: "azul",
    tema: "oscuro",
    tamanoFuente: "normal",
  });

  const [panelConfigAbierto, setPanelConfigAbierto] = useState<boolean>(false);
  const [apodoDraft, setApodoDraft] = useState<string>("");
  const [avatarUrlDraft, setAvatarUrlDraft] = useState<string>("");
  const [iconoDraft, setIconoDraft] = useState<IconoJugadorId>("estrella");
  const [colorIdentDraft, setColorIdentDraft] =
    useState<ColorAcentoId>("violeta");
  const [colorPrincipalDraft, setColorPrincipalDraft] =
    useState<ColorAcentoId>("violeta");
  const [temaDraft, setTemaDraft] = useState<ModoTema>("claro");
  const [tamanoFuenteDraft, setTamanoFuenteDraft] =
    useState<TamanoFuente>("normal");
  const [errorPerfil, setErrorPerfil] = useState<string>("");
  const [mensajeGuardadoConfig, setMensajeGuardadoConfig] =
    useState<string>("");
  const [guardandoPerfil, setGuardandoPerfil] = useState<boolean>(false);

  // Estado de sala activa, salas guardadas y eliminación
  const [salaActiva, setSalaActiva] = useState<SalaGaming | null>(null);
  const [salasGuardadas, setSalasGuardadas] = useState<SalaGaming[]>([]);
  const [cargandoSalas, setCargandoSalas] = useState<boolean>(false);
  const [eliminandoSalaId, setEliminandoSalaId] = useState<string | null>(null);
  const [confirmarEliminarSalaId, setConfirmarEliminarSalaId] = useState<
    string | null
  >(null);

  const [nombreNuevaSala, setNombreNuevaSala] = useState<string>("");
  const [contrasenaNuevaSala, setContrasenaNuevaSala] = useState<string>("");
  const [creandoSala, setCreandoSala] = useState<boolean>(false);
  const [errorCrearSala, setErrorCrearSala] = useState<string>("");

  const [nombreUnirseSala, setNombreUnirseSala] = useState<string>("");
  const [contrasenaUnirseSala, setContrasenaUnirseSala] = useState<string>("");
  const [verClaveUnirseSala, setVerClaveUnirseSala] = useState<boolean>(false);
  const [uniendoSala, setUniendoSala] = useState<boolean>(false);
  const [errorUnirseSala, setErrorUnirseSala] = useState<string>("");

  // Pestaña, búsqueda, filtros, ordenamiento y juegos de la sala
  const [pestana, setPestana] = useState<PestanaActiva>("juegos");
  const [busqueda, setBusqueda] = useState<string>("");
  const [filtroRapido, setFiltroRapido] = useState<FiltroRapido>("todos");
  const [ordenActual, setOrdenActual] = useState<CriterioOrden>("reciente");
  const [mostrarFormJuego, setMostrarFormJuego] = useState<boolean>(false);
  const [juegoSeleccionadoId, setJuegoSeleccionadoId] = useState<string | null>(
    null,
  );

  // Estado de Ruleta Visual (Pendientes y Todos)
  const [modalRuletaAbierto, setModalRuletaAbierto] = useState<boolean>(false);
  const [modoRuletaActivo, setModoRuletaActivo] =
    useState<ModoRuleta>("pendientes");
  const [rotacionRuletaDeg, setRotacionRuletaDeg] = useState<number>(0);
  const [girandoRuleta, setGirandoRuleta] = useState<boolean>(false);
  const [juegoGanadorRuleta, setJuegoGanadorRuleta] =
    useState<JuegoRoblox | null>(null);

  const [juegos, setJuegos] = useState<JuegoRoblox[]>([]);
  const [cargandoLista, setCargandoLista] = useState<boolean>(false);
  const [refrescandoManual, setRefrescandoManual] = useState<boolean>(false);

  // Catálogo combinado (100 base + juegos agregados al catálogo en Firestore)
  const [juegosCatalogoExtra, setJuegosCatalogoExtra] = useState<
    JuegoCatalogoRoblox[]
  >([]);
  const [busquedaCatalogo, setBusquedaCatalogo] = useState<string>("");
  const [mostrarDesplegableCategorias, setMostrarDesplegableCategorias] =
    useState<boolean>(false);
  const [filtroCategoriasNuevo, setFiltroCategoriasNuevo] =
    useState<string>("");
  const [
    mostrarDesplegableCategoriasEditar,
    setMostrarDesplegableCategoriasEditar,
  ] = useState<boolean>(false);
  const [filtroCategoriasEditar, setFiltroCategoriasEditar] =
    useState<string>("");
  const [placeIdConsulta, setPlaceIdConsulta] = useState<string>("");
  const [buscandoPortada, setBuscandoPortada] = useState<boolean>(false);
  const [estadoPortada, setEstadoPortada] = useState<string>("");

  // Formulario para agregar nuevo juego dentro de la sala
  const [nuevoTitulo, setNuevoTitulo] = useState("");
  const [categoriasSeleccionadasNuevo, setCategoriasSeleccionadasNuevo] =
    useState<string[]>([]);
  const [nuevaImagenUrl, setNuevaImagenUrl] = useState("");
  const [nuevoEsPendiente, setNuevoEsPendiente] = useState(false);
  const [creandoJuego, setCreandoJuego] = useState(false);

  // Borradores grupales por juego para el usuario actual
  const [puntajeMioDraft, setPuntajeMioDraft] = useState<
    Record<string, number>
  >({});
  const [opinionMiaDraft, setOpinionMiaDraft] = useState<
    Record<string, string>
  >({});
  const [imagenesEdicionDraft, setImagenesEdicionDraft] = useState<
    Record<string, string>
  >({});
  const [generosEdicionDraft, setGenerosEdicionDraft] = useState<
    Record<string, string>
  >({});
  const [placeIdsEdicionDraft, setPlaceIdsEdicionDraft] = useState<
    Record<string, string>
  >({});
  const [guardandoId, setGuardandoId] = useState<string | null>(null);
  const [avisoSala, setAvisoSala] = useState<string>("");

  useEffect(() => {
    return () => {
      if (timerRuletaRef.current) {
        clearTimeout(timerRuletaRef.current);
      }
    };
  }, []);

  const emailKeyActual = normalizarEmail(usuarioGoogle?.email);
  const tieneUsuarioSeleccionado =
    Boolean(usuarioGoogle) || modoDemoActivo || esAdminActivo;

  const preferenciasActivas: PreferenciasVisuales = useMemo(() => {
    if (esAdminActivo) {
      return prefsAdmin;
    }
    if (usuarioGoogle && perfilActual) {
      return perfilActual.preferencias;
    }
    return prefsDemo[integranteActivo] ?? PREFS_POR_DEFECTO;
  }, [
    esAdminActivo,
    prefsAdmin,
    usuarioGoogle,
    perfilActual,
    prefsDemo,
    integranteActivo,
  ]);

  const esOscuro = preferenciasActivas.tema === "oscuro";
  const acentoActual = COLORES_ACENTO[preferenciasActivas.colorPrincipal];

  const claseTamanoBase =
    preferenciasActivas.tamanoFuente === "pequena"
      ? "text-[13px]"
      : preferenciasActivas.tamanoFuente === "grande"
        ? "text-[16px]"
        : "text-[15px]";

  const nombreUsuarioActual = esAdminActivo
    ? "Administrador"
    : perfilActual?.apodo ||
      (usuarioGoogle
        ? usuarioGoogle.displayName?.trim() ||
          usuarioGoogle.email?.split("@")[0]?.trim() ||
          "Jugador"
        : integranteActivo);

  const avatarUsuarioActual = esAdminActivo
    ? ""
    : perfilActual?.avatarUrl ||
      (usuarioGoogle ? (usuarioGoogle.photoURL ?? "") : "");

  const simboloUsuarioActual = esAdminActivo
    ? "🛡️"
    : perfilActual
      ? obtenerSimboloIcono(perfilActual.icono)
      : modoDemoActivo && integranteActivo === "Usuario 1"
        ? "♥"
        : "★";

  const colorIdentUsuarioActual: ColorAcentoId = esAdminActivo
    ? "azul"
    : perfilActual
      ? perfilActual.colorIdentificativo
      : modoDemoActivo && integranteActivo === "Usuario 1"
        ? "rosa"
        : "azul";

  const etiquetaConectadoActual = useMemo(() => {
    if (esAdminActivo) {
      return "🛡️ Administrador [azul]";
    }
    return formatearEtiquetaConectado({
      emailKey: emailKeyActual,
      apodo: nombreUsuarioActual,
      icono: perfilActual?.icono ?? "estrella",
      colorIdentificativo: colorIdentUsuarioActual,
    });
  }, [
    esAdminActivo,
    emailKeyActual,
    nombreUsuarioActual,
    perfilActual?.icono,
    colorIdentUsuarioActual,
  ]);

  const catalogoCompleto = useMemo(() => {
    const mapaTitulos = new Set<string>();
    const mapaPlaceIds = new Set<string>();
    const combinados: JuegoCatalogoRoblox[] = [];

    for (const extra of juegosCatalogoExtra) {
      const clave = normalizarClaveJuego(extra.titulo);
      const pid = normalizarPlaceId(extra.placeId);
      if (!clave) continue;
      if (!mapaTitulos.has(clave) && (!pid || !mapaPlaceIds.has(pid))) {
        mapaTitulos.add(clave);
        if (pid) mapaPlaceIds.add(pid);
        combinados.push(extra);
      }
    }

    for (const base of CATALOGO_ROBLOX_100) {
      const clave = normalizarClaveJuego(base.titulo);
      const pid = normalizarPlaceId(base.placeId);
      if (!clave) continue;
      if (!mapaTitulos.has(clave) && (!pid || !mapaPlaceIds.has(pid))) {
        mapaTitulos.add(clave);
        if (pid) mapaPlaceIds.add(pid);
        combinados.push(base);
      }
    }

    return combinados;
  }, [juegosCatalogoExtra]);

  const mapaPlaceIdPorTitulo = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const item of catalogoCompleto) {
      const pid = normalizarPlaceId(item.placeId);
      const clave = normalizarClaveJuego(item.titulo);
      if (pid && clave) {
        mapa.set(clave, pid);
      }
    }
    return mapa;
  }, [catalogoCompleto]);

  const categoriasDisponibles = useMemo(() => {
    const lista: string[] = [];
    const vistas = new Set<string>();
    const clavesReemplazadas = new Set<string>();
    const clavesEliminadas = new Set<string>();

    for (const extra of categoriasExtra) {
      if (extra.eliminada) {
        if (extra.reemplazaClave) clavesEliminadas.add(extra.reemplazaClave);
        if (extra.nombre) clavesEliminadas.add(claveCategoria(extra.nombre));
      } else if (extra.reemplazaClave) {
        clavesReemplazadas.add(extra.reemplazaClave);
      }
    }

    const agregarSiNoExiste = (raw: string, ignorarSiReemplazada = false) => {
      const limpia = limpiarNombreCategoria(raw);
      const clave = claveCategoria(limpia);
      if (!limpia || !clave || clave === "general" || vistas.has(clave)) return;
      if (clavesEliminadas.has(clave)) return;
      if (ignorarSiReemplazada && clavesReemplazadas.has(clave)) return;
      vistas.add(clave);
      lista.push(limpia);
    };

    for (const base of CATEGORIAS_BASE_50) {
      const claveBase = claveCategoria(base);
      if (clavesEliminadas.has(claveBase)) continue;
      const reemplazo = categoriasExtra.find(
        (e) => !e.eliminada && e.reemplazaClave === claveBase,
      );
      if (reemplazo) {
        agregarSiNoExiste(reemplazo.nombre, false);
      } else {
        agregarSiNoExiste(base, true);
      }
    }

    for (const extra of categoriasExtra) {
      if (!extra.eliminada) {
        agregarSiNoExiste(extra.nombre, false);
      }
    }

    for (const j of juegos) {
      for (const parte of separarCategorias(j.genero)) {
        agregarSiNoExiste(parte, true);
      }
    }

    return lista;
  }, [categoriasExtra, juegos]);

  const categoriasFiltradasNuevo = useMemo(() => {
    const q = claveCategoria(filtroCategoriasNuevo);
    if (!q) return categoriasDisponibles;
    return categoriasDisponibles.filter((cat) =>
      claveCategoria(cat).includes(q),
    );
  }, [filtroCategoriasNuevo, categoriasDisponibles]);

  const categoriasFiltradasEditar = useMemo(() => {
    const q = claveCategoria(filtroCategoriasEditar);
    if (!q) return categoriasDisponibles;
    return categoriasDisponibles.filter((cat) =>
      claveCategoria(cat).includes(q),
    );
  }, [filtroCategoriasEditar, categoriasDisponibles]);

  const sugerenciasCatalogo = useMemo(() => {
    const q = busquedaCatalogo.trim().toLowerCase();
    if (!q) return catalogoCompleto.slice(0, 8);
    return catalogoCompleto
      .filter(
        (j) =>
          j.titulo.toLowerCase().includes(q) ||
          j.categoria.toLowerCase().includes(q) ||
          j.placeId.includes(q),
      )
      .slice(0, 8);
  }, [busquedaCatalogo, catalogoCompleto]);

  useEffect(() => {
    function manejarClickFuera(event: MouseEvent) {
      const target = event.target as Node;
      if (
        selectorCatNuevoRef.current &&
        !selectorCatNuevoRef.current.contains(target)
      ) {
        setMostrarDesplegableCategorias(false);
      }
      if (
        selectorCatEditarRef.current &&
        !selectorCatEditarRef.current.contains(target)
      ) {
        setMostrarDesplegableCategoriasEditar(false);
      }
    }

    document.addEventListener("mousedown", manejarClickFuera);
    return () => document.removeEventListener("mousedown", manejarClickFuera);
  }, []);

  useEffect(() => {
    if (!tieneUsuarioSeleccionado) return;
    const unsubscribe = onSnapshot(
      collection(db, "categorias_extra"),
      (snapshot) => {
        const extras: CategoriaExtraDoc[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              nombre: limpiarNombreCategoria(String(data.nombre ?? "")),
              reemplazaClave: data.reemplazaClave
                ? String(data.reemplazaClave)
                : undefined,
              eliminada: Boolean(data.eliminada ?? false),
            };
          })
          .filter(
            (item) => item.nombre.length > 0 || Boolean(item.reemplazaClave),
          );
        setCategoriasExtra(extras);
      },
      (err) => {
        console.error("Error leyendo categorias_extra:", err);
        setMensajeAdminCategorias(
          "Error al leer categorias_extra en Firestore. Revisá las reglas de seguridad.",
        );
      },
    );
    return () => unsubscribe();
  }, [tieneUsuarioSeleccionado]);

  useEffect(() => {
    if (!tieneUsuarioSeleccionado) return;
    const unsubscribe = onSnapshot(
      collection(db, "catalogo_juegos_extra"),
      (snapshot) => {
        const extras: JuegoCatalogoRoblox[] = snapshot.docs.map((d) => {
          const data = d.data();
          const placeId = normalizarPlaceId(String(data.placeId ?? ""));
          const imagenGuardada = normalizarUrlSegura(
            String(data.imagenUrl ?? ""),
          );
          return {
            id: d.id,
            titulo: String(data.titulo ?? "").trim(),
            categoria:
              unirCategoriasConBarras(
                separarCategorias(String(data.categoria ?? "")),
              ) || "General",
            placeId,
            universeId: String(data.universeId ?? "").trim(),
            imagenOficialApi: imagenGuardada,
            verificado: Boolean(placeId || imagenGuardada),
            estadoVerificacion: "En catálogo",
          };
        });
        setJuegosCatalogoExtra(extras);
      },
      (err) => {
        console.error("Error leyendo catálogo extra:", err);
      },
    );
    return () => unsubscribe();
  }, [tieneUsuarioSeleccionado]);

  async function refrescarLogrosDeSala(idSala: string) {
    if (!idSala) {
      setLogrosDefinidosSala([]);
      return;
    }
    try {
      const lista = await obtenerLogrosDeSala(idSala);
      setLogrosDefinidosSala(lista);
    } catch (err) {
      console.error("Error al cargar logros de la sala:", err);
    }
  }

  useEffect(() => {
    if (!salaActiva?.id || !tieneUsuarioSeleccionado) {
      setLogrosDefinidosSala([]);
      return;
    }
    refrescarLogrosDeSala(salaActiva.id);
  }, [salaActiva?.id, tieneUsuarioSeleccionado]);

  function limpiarFormularioLogroAdmin() {
    setLogroEditandoId(null);
    setIconoLogroDraft("🏆");
    setTituloLogroDraft("");
    setDescripcionLogroDraft("");
    setCategoriaLogroDraft("Progreso");
    setMetricaLogroDraft("jugados");
    setMetaLogroDraft(1);
  }

  function prepararEdicionLogroAdmin(logro: LogroSala) {
    setMensajeAdminLogros("");
    setLogroEditandoId(logro.id);
    setIconoLogroDraft(logro.icono || "🏆");
    setTituloLogroDraft(logro.titulo);
    setDescripcionLogroDraft(logro.descripcion);
    setCategoriaLogroDraft(logro.categoria);
    setMetricaLogroDraft(logro.metrica);
    setMetaLogroDraft(logro.meta);
  }

  async function manejarGuardarLogroAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!esAdminActivo || !salaActiva) return;
    setMensajeAdminLogros("");

    const tituloLimpio = tituloLogroDraft.trim();
    const descripcionLimpia = descripcionLogroDraft.trim();
    const metaNum = Math.max(1, Number(metaLogroDraft) || 1);

    if (!tituloLimpio) {
      setMensajeAdminLogros("Escribí un título para el logro.");
      return;
    }

    setGuardandoLogroAdmin(true);
    try {
      const esEdicion = Boolean(logroEditandoId);
      const logroPrevio = logrosDefinidosSala.find(
        (l) => l.id === logroEditandoId,
      );

      await guardarLogroSala(salaActiva.id, {
        id: logroEditandoId ?? undefined,
        icono: iconoLogroDraft.trim() || "🏆",
        titulo: tituloLimpio,
        descripcion:
          descripcionLimpia ||
          `Alcanzar ${metaNum} en ${
            METRICAS_LOGRO.find((m) => m.id === metricaLogroDraft)?.etiqueta ??
            metricaLogroDraft
          }.`,
        categoria: categoriaLogroDraft,
        metrica: metricaLogroDraft,
        meta: metaNum,
        esPersonalizado: logroPrevio?.esPersonalizado ?? !esEdicion,
      });

      await refrescarLogrosDeSala(salaActiva.id);
      await registrarActividadSala(
        salaActiva.id,
        esEdicion
          ? `modificó el logro "${tituloLimpio}"`
          : `creó el logro "${tituloLimpio}"`,
      );

      limpiarFormularioLogroAdmin();
      setMensajeAdminLogros(
        esEdicion
          ? `Logro "${tituloLimpio}" actualizado.`
          : `Logro "${tituloLimpio}" agregado a la sala.`,
      );
    } catch (err) {
      console.error("Error al guardar logro en sala:", err);
      setMensajeAdminLogros(
        "No se pudo guardar el logro. Revisá las reglas de Firestore para logros_sala.",
      );
    } finally {
      setGuardandoLogroAdmin(false);
    }
  }

  async function manejarEliminarLogroAdmin(logro: LogroSala) {
    if (!esAdminActivo || !salaActiva) return;
    setMensajeAdminLogros("");
    setGuardandoLogroAdmin(true);
    try {
      await eliminarLogroSala(salaActiva.id, logro.id, logro.esPersonalizado);
      await refrescarLogrosDeSala(salaActiva.id);
      await registrarActividadSala(
        salaActiva.id,
        `eliminó el logro "${logro.titulo}"`,
      );
      if (logroEditandoId === logro.id) {
        limpiarFormularioLogroAdmin();
      }
      setMensajeAdminLogros(`Logro "${logro.titulo}" eliminado de la sala.`);
    } catch (err) {
      console.error("Error al eliminar logro de la sala:", err);
      setMensajeAdminLogros("No se pudo eliminar el logro.");
    } finally {
      setGuardandoLogroAdmin(false);
    }
  }

  function alternarCategoriaNuevo(categoria: string) {
    const limpia = limpiarNombreCategoria(categoria);
    const clave = claveCategoria(limpia);
    if (!limpia || !clave) return;

    setCategoriasSeleccionadasNuevo((prev) => {
      const existe = prev.some((c) => claveCategoria(c) === clave);
      if (existe) {
        return prev.filter((c) => claveCategoria(c) !== clave);
      }
      return [...prev, limpia];
    });
  }

  function alternarCategoriaEditar(juegoId: string, categoria: string) {
    const limpia = limpiarNombreCategoria(categoria);
    const clave = claveCategoria(limpia);
    if (!limpia || !clave) return;

    setGenerosEdicionDraft((prev) => {
      const actualStr = prev[juegoId] ?? "";
      const listaActual = separarCategorias(actualStr).filter(
        (c) => claveCategoria(c) !== "general",
      );
      const existe = listaActual.some((c) => claveCategoria(c) === clave);
      const siguienteLista = existe
        ? listaActual.filter((c) => claveCategoria(c) !== clave)
        : [...listaActual, limpia];
      return {
        ...prev,
        [juegoId]: unirCategoriasConBarras(siguienteLista),
      };
    });
  }

  async function manejarAgregarCategoriaAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!esAdminActivo) return;
    setMensajeAdminCategorias("");

    const limpia = limpiarNombreCategoria(nuevaCategoriaAdmin);
    const clave = claveCategoria(limpia);
    if (!limpia || !clave) {
      setMensajeAdminCategorias("Escribí el nombre de la nueva categoría.");
      return;
    }

    const yaActiva = categoriasDisponibles.some(
      (c) => claveCategoria(c) === clave,
    );
    if (yaActiva) {
      setMensajeAdminCategorias(
        `La categoría "${limpia}" ya existe en la lista.`,
      );
      return;
    }

    setGuardandoCategoriaAdmin(true);
    try {
      const docEliminado = categoriasExtra.find(
        (c) =>
          c.eliminada &&
          (claveCategoria(c.nombre) === clave || c.reemplazaClave === clave),
      );

      if (docEliminado) {
        await updateDoc(doc(db, "categorias_extra", docEliminado.id), {
          nombre: limpia,
          clave,
          eliminada: false,
          actualizadoEn: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "categorias_extra"), {
          nombre: limpia,
          clave,
          eliminada: false,
          creadoEn: serverTimestamp(),
        });
      }

      setNuevaCategoriaAdmin("");
      setMensajeAdminCategorias(`Categoría "${limpia}" agregada a la lista.`);
      if (salaActiva) {
        await registrarActividadSala(
          salaActiva.id,
          `agregó la categoría "${limpia}"`,
        );
      }
    } catch (err) {
      console.error("Error al agregar categoría como admin:", err);
      setMensajeAdminCategorias(
        "No se pudo agregar la categoría. Revisá las reglas de Firestore para categorias_extra.",
      );
    } finally {
      setGuardandoCategoriaAdmin(false);
    }
  }

  async function manejarModificarCategoriaAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!esAdminActivo || !categoriaAEditarClave) return;
    setMensajeAdminCategorias("");

    const nuevoNombre = limpiarNombreCategoria(nombreEditadoCategoriaAdmin);
    const nuevaClave = claveCategoria(nuevoNombre);
    if (!nuevoNombre || !nuevaClave) {
      setMensajeAdminCategorias("Escribí el nuevo nombre para la categoría.");
      return;
    }

    const colisionaConOtra = categoriasDisponibles.some((c) => {
      const cl = claveCategoria(c);
      return cl === nuevaClave && cl !== categoriaAEditarClave;
    });
    if (colisionaConOtra) {
      setMensajeAdminCategorias(
        `Ya existe otra categoría llamada "${nuevoNombre}".`,
      );
      return;
    }

    setGuardandoCategoriaAdmin(true);
    try {
      const existenteExtra = categoriasExtra.find(
        (c) =>
          !c.eliminada &&
          (claveCategoria(c.nombre) === categoriaAEditarClave ||
            c.reemplazaClave === categoriaAEditarClave),
      );

      if (existenteExtra) {
        await updateDoc(doc(db, "categorias_extra", existenteExtra.id), {
          nombre: nuevoNombre,
          clave: nuevaClave,
          eliminada: false,
          actualizadoEn: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "categorias_extra"), {
          nombre: nuevoNombre,
          clave: nuevaClave,
          reemplazaClave: categoriaAEditarClave,
          eliminada: false,
          creadoEn: serverTimestamp(),
        });
      }

      if (salaActiva) {
        for (const juego of juegos) {
          const partes = separarCategorias(juego.genero);
          const tieneCategoria = partes.some(
            (p) => claveCategoria(p) === categoriaAEditarClave,
          );
          if (tieneCategoria) {
            const actualizadas = partes.map((p) =>
              claveCategoria(p) === categoriaAEditarClave ? nuevoNombre : p,
            );
            await updateDoc(doc(db, "juegos_roblox", juego.id), {
              genero: unirCategoriasConBarras(actualizadas),
            });
          }
        }
        await registrarActividadSala(
          salaActiva.id,
          `modificó una categoría a "${nuevoNombre}"`,
        );
      }

      setCategoriaAEditarClave("");
      setNombreEditadoCategoriaAdmin("");
      setMensajeAdminCategorias(`Categoría actualizada a "${nuevoNombre}".`);
    } catch (err) {
      console.error("Error al modificar categoría como admin:", err);
      setMensajeAdminCategorias(
        "No se pudo modificar la categoría. Revisá las reglas de Firestore para categorias_extra.",
      );
    } finally {
      setGuardandoCategoriaAdmin(false);
    }
  }

  async function manejarEliminarCategoriaAdmin(catNombre: string) {
    if (!esAdminActivo) return;
    setMensajeAdminCategorias("");

    const limpia = limpiarNombreCategoria(catNombre);
    const clave = claveCategoria(limpia);
    if (!limpia || !clave) return;

    setGuardandoCategoriaAdmin(true);
    try {
      const docsCoincidentes = categoriasExtra.filter(
        (c) => claveCategoria(c.nombre) === clave || c.reemplazaClave === clave,
      );
      const esBase = CATEGORIAS_BASE_50.some(
        (b) => claveCategoria(b) === clave,
      );

      if (docsCoincidentes.length > 0) {
        for (const docItem of docsCoincidentes) {
          if (docItem.reemplazaClave || esBase) {
            await updateDoc(doc(db, "categorias_extra", docItem.id), {
              eliminada: true,
              actualizadoEn: serverTimestamp(),
            });
          } else {
            await deleteDoc(doc(db, "categorias_extra", docItem.id));
          }
        }
      } else {
        await addDoc(collection(db, "categorias_extra"), {
          nombre: limpia,
          clave,
          reemplazaClave: clave,
          eliminada: true,
          creadoEn: serverTimestamp(),
        });
      }

      if (salaActiva) {
        for (const juego of juegos) {
          const partes = separarCategorias(juego.genero);
          const tieneCategoria = partes.some(
            (p) => claveCategoria(p) === clave,
          );
          if (tieneCategoria) {
            const restantes = partes.filter((p) => claveCategoria(p) !== clave);
            await updateDoc(doc(db, "juegos_roblox", juego.id), {
              genero: unirCategoriasConBarras(restantes) || "General",
            });
          }
        }
        await registrarActividadSala(
          salaActiva.id,
          `eliminó la categoría "${limpia}"`,
        );
      }

      setCategoriasSeleccionadasNuevo((prev) =>
        prev.filter((c) => claveCategoria(c) !== clave),
      );

      if (categoriaAEditarClave === clave) {
        setCategoriaAEditarClave("");
        setNombreEditadoCategoriaAdmin("");
      }
      setMensajeAdminCategorias(`Categoría "${limpia}" eliminada.`);
    } catch (err) {
      console.error("Error al eliminar categoría como admin:", err);
      setMensajeAdminCategorias(
        "No se pudo eliminar la categoría. Revisá las reglas de Firestore para categorias_extra.",
      );
    } finally {
      setGuardandoCategoriaAdmin(false);
    }
  }

  async function sincronizarJuegoEnCatalogoAutomatico(datos: {
    titulo: string;
    categoria: string;
    placeId: string;
    imagenUrl: string;
  }) {
    const tituloLimpio = datos.titulo.trim();
    const claveTitulo = normalizarClaveJuego(tituloLimpio);
    if (!claveTitulo) return;

    const placeIdLimpio = normalizarPlaceId(datos.placeId);
    const categoriaLimpia =
      unirCategoriasConBarras(separarCategorias(datos.categoria)) || "General";
    const imagenLimpia = normalizarUrlSegura(datos.imagenUrl);

    const snapshotExtra = await getDocs(
      collection(db, "catalogo_juegos_extra"),
    );
    const coincidenciaExtra = snapshotExtra.docs.find((d) => {
      const data = d.data();
      const claveDoc = normalizarClaveJuego(String(data.titulo ?? ""));
      const pidDoc = normalizarPlaceId(String(data.placeId ?? ""));
      return (
        claveDoc === claveTitulo ||
        (Boolean(placeIdLimpio) && Boolean(pidDoc) && pidDoc === placeIdLimpio)
      );
    });

    if (coincidenciaExtra) {
      const dataActual = coincidenciaExtra.data();
      const actualizacion: Record<string, unknown> = {};
      if (categoriaLimpia) {
        actualizacion.categoria = categoriaLimpia;
      }
      if (placeIdLimpio) {
        actualizacion.placeId = placeIdLimpio;
      } else if (normalizarPlaceId(String(dataActual.placeId ?? ""))) {
        actualizacion.placeId = normalizarPlaceId(
          String(dataActual.placeId ?? ""),
        );
      }
      if (imagenLimpia) {
        actualizacion.imagenUrl = imagenLimpia;
      }
      if (Object.keys(actualizacion).length > 0) {
        actualizacion.actualizadoEn = serverTimestamp();
        await updateDoc(
          doc(db, "catalogo_juegos_extra", coincidenciaExtra.id),
          actualizacion,
        );
      }
      return;
    }

    const existeEnCatalogoBase = CATALOGO_ROBLOX_100.some((base) => {
      const claveBase = normalizarClaveJuego(base.titulo);
      const pidBase = normalizarPlaceId(base.placeId);
      return (
        claveBase === claveTitulo ||
        (Boolean(placeIdLimpio) &&
          Boolean(pidBase) &&
          pidBase === placeIdLimpio)
      );
    });

    if (existeEnCatalogoBase) {
      return;
    }

    await addDoc(collection(db, "catalogo_juegos_extra"), {
      titulo: tituloLimpio,
      tituloClave: claveTitulo,
      categoria: categoriaLimpia,
      placeId: placeIdLimpio,
      imagenUrl: imagenLimpia,
      creadoEn: serverTimestamp(),
    });
  }

  async function registrarActividadSala(salaId: string, texto: string) {
    const nuevoEvento: EventoSala = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      actor: nombreUsuarioActual,
      simbolo: simboloUsuarioActual,
      texto,
      hora: obtenerHoraActual(),
    };

    setSalaActiva((prev) =>
      prev && prev.id === salaId
        ? {
            ...prev,
            actividadReciente: [nuevoEvento, ...prev.actividadReciente].slice(
              0,
              12,
            ),
          }
        : prev,
    );

    try {
      const salaRef = doc(db, "salas_gaming", salaId);
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(salaRef);
        if (!snap.exists()) return;
        const prevEventos = normalizarActividad(snap.data().actividadReciente);
        transaction.update(salaRef, {
          actividadReciente: [nuevoEvento, ...prevEventos].slice(0, 12),
        });
      });
    } catch (err) {
      console.error("No se pudo registrar actividad en la sala:", err);
    }
  }

  async function consultarPortadaPorPlaceId(placeId: string): Promise<string> {
    const limpio = normalizarPlaceId(placeId);
    if (!limpio) return "";
    try {
      const resp = await fetch(
        `/api/roblox-thumbnail?placeId=${encodeURIComponent(limpio)}`,
      );
      if (!resp.ok) return "";
      const data = await resp.json();
      return typeof data?.imageUrl === "string"
        ? normalizarUrlSegura(data.imageUrl)
        : "";
    } catch {
      return "";
    }
  }

  async function seleccionarJuegoDelCatalogo(juego: JuegoCatalogoRoblox) {
    const pid = normalizarPlaceId(juego.placeId);
    setNuevoTitulo(juego.titulo);
    const partesCat = separarCategorias(juego.categoria).filter(
      (c) => claveCategoria(c) !== "general",
    );
    setCategoriasSeleccionadasNuevo(partesCat);
    setMostrarDesplegableCategorias(false);
    setPlaceIdConsulta(pid);
    setEstadoPortada("");

    if (pid) {
      setBuscandoPortada(true);
      const urlOficial = await consultarPortadaPorPlaceId(pid);
      setBuscandoPortada(false);
      if (urlOficial) {
        setNuevaImagenUrl(urlOficial);
        setEstadoPortada("Portada oficial cargada automáticamente.");
        return;
      }
    }

    const portadaCatalogo = normalizarUrlSegura(juego.imagenOficialApi ?? "");
    if (portadaCatalogo) {
      setNuevaImagenUrl(portadaCatalogo);
      setEstadoPortada("Portada del catálogo cargada.");
      return;
    }

    setNuevaImagenUrl("");
    setEstadoPortada(
      juego.verificado
        ? "No se pudo cargar la portada ahora; podés pegar una URL con https://."
        : "Este juego aún no tiene Place ID verificado: ingresá un Place ID o URL con https://.",
    );
  }

  async function manejarBuscarPortadaManual() {
    setEstadoPortada("");
    const limpio = normalizarPlaceId(placeIdConsulta);
    if (!limpio) {
      setEstadoPortada(
        "Ingresá un ID numérico de experiencia o pegá el link del juego de Roblox.",
      );
      return;
    }
    setPlaceIdConsulta(limpio);
    setBuscandoPortada(true);
    const urlOficial = await consultarPortadaPorPlaceId(limpio);
    setBuscandoPortada(false);
    if (urlOficial) {
      setNuevaImagenUrl(urlOficial);
      setEstadoPortada("Portada oficial encontrada.");
    } else {
      setEstadoPortada("No se encontró portada para ese Place ID.");
    }
  }

  async function sincronizarConectadoEnSalaTransaccion(
    salaId: string,
    etiqueta: string,
    emailKey: string,
    apodo: string,
  ): Promise<string[]> {
    const salaRef = doc(db, "salas_gaming", salaId);
    return await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(salaRef);
      if (!snap.exists()) return [etiqueta];
      const actuales = Array.isArray(snap.data().conectados)
        ? snap.data().conectados.map((u: unknown) => String(u))
        : [];
      const actualizada = sincronizarListaConectados(
        actuales,
        etiqueta,
        emailKey,
        apodo,
      );
      transaction.update(salaRef, { conectados: actualizada });
      return actualizada;
    });
  }

  function abrirPanelConfiguracion() {
    if (esAdminActivo) {
      setApodoDraft("Administrador");
      setAvatarUrlDraft("");
      setIconoDraft("estrella");
      setColorIdentDraft("azul");
      setColorPrincipalDraft(prefsAdmin.colorPrincipal);
      setTemaDraft(prefsAdmin.tema);
      setTamanoFuenteDraft(prefsAdmin.tamanoFuente);
    } else if (perfilActual) {
      setApodoDraft(perfilActual.apodo);
      setAvatarUrlDraft(perfilActual.avatarUrl);
      setIconoDraft(perfilActual.icono);
      setColorIdentDraft(perfilActual.colorIdentificativo);
      setColorPrincipalDraft(perfilActual.preferencias.colorPrincipal);
      setTemaDraft(perfilActual.preferencias.tema);
      setTamanoFuenteDraft(perfilActual.preferencias.tamanoFuente);
    } else if (usuarioGoogle) {
      setApodoDraft(
        usuarioGoogle.displayName?.trim() ||
          usuarioGoogle.email?.split("@")[0]?.trim() ||
          "Jugador",
      );
      setAvatarUrlDraft(normalizarUrlSegura(usuarioGoogle.photoURL ?? ""));
      setIconoDraft("estrella");
      setColorIdentDraft("violeta");
      setColorPrincipalDraft(preferenciasActivas.colorPrincipal);
      setTemaDraft(preferenciasActivas.tema);
      setTamanoFuenteDraft(preferenciasActivas.tamanoFuente);
    } else {
      const actualDemo = prefsDemo[integranteActivo] ?? PREFS_POR_DEFECTO;
      setApodoDraft(integranteActivo);
      setAvatarUrlDraft("");
      setIconoDraft(integranteActivo === "Usuario 1" ? "corazon" : "estrella");
      setColorIdentDraft(integranteActivo === "Usuario 1" ? "rosa" : "azul");
      setColorPrincipalDraft(actualDemo.colorPrincipal);
      setTemaDraft(actualDemo.tema);
      setTamanoFuenteDraft(actualDemo.tamanoFuente);
    }
    setErrorPerfil("");
    setMensajeGuardadoConfig("");
    setPanelConfigAbierto(true);
  }

  async function cargarOCrearPerfilUnicoPorGmail(user: User) {
    const emailKey = normalizarEmail(user.email);
    const apodoInicial =
      user.displayName?.trim() ||
      (emailKey ? emailKey.split("@")[0] : "") ||
      "Jugador";
    const fotoInicial = normalizarUrlSegura(user.photoURL ?? "");

    if (emailKey) {
      try {
        const refPerfil = doc(
          db,
          "perfiles_gmail",
          idSeguroDocumento(emailKey),
        );
        const snap = await getDoc(refPerfil);
        if (snap.exists()) {
          const data = snap.data();
          const perfilExistente: PerfilJugador = {
            emailKey,
            apodo: String(data.apodo ?? apodoInicial).trim() || apodoInicial,
            avatarUrl: normalizarUrlSegura(
              String(data.avatarUrl ?? fotoInicial),
            ),
            icono: normalizarIcono(data.icono),
            colorIdentificativo: normalizarColor(
              data.colorIdentificativo ?? data.color,
            ),
            preferencias: normalizarPreferencias(data.preferencias),
          };
          setPerfilActual(perfilExistente);
          try {
            window.localStorage.setItem(
              `${STORAGE_PERFIL_EMAIL_PREFIX}${emailKey}`,
              JSON.stringify(perfilExistente),
            );
          } catch {
            // ignorar
          }
          return;
        }
      } catch (err) {
        console.error("Error leyendo perfil por email en Firestore:", err);
      }

      try {
        const localRaw = window.localStorage.getItem(
          `${STORAGE_PERFIL_EMAIL_PREFIX}${emailKey}`,
        );
        if (localRaw) {
          const parsed = JSON.parse(localRaw) as Partial<PerfilJugador> & {
            color?: unknown;
          };
          const perfilLocal: PerfilJugador = {
            emailKey,
            apodo: String(parsed.apodo ?? apodoInicial).trim() || apodoInicial,
            avatarUrl: normalizarUrlSegura(
              String(parsed.avatarUrl ?? fotoInicial),
            ),
            icono: normalizarIcono(parsed.icono),
            colorIdentificativo: normalizarColor(
              parsed.colorIdentificativo ?? parsed.color,
            ),
            preferencias: normalizarPreferencias(parsed.preferencias),
          };
          setPerfilActual(perfilLocal);
          return;
        }
      } catch {
        // ignorar
      }
    }

    const perfilNuevo: PerfilJugador = {
      emailKey,
      apodo: apodoInicial.slice(0, 24),
      avatarUrl: fotoInicial,
      icono: "estrella",
      colorIdentificativo: "violeta",
      preferencias: { ...PREFS_POR_DEFECTO },
    };

    setPerfilActual(perfilNuevo);

    if (emailKey) {
      try {
        window.localStorage.setItem(
          `${STORAGE_PERFIL_EMAIL_PREFIX}${emailKey}`,
          JSON.stringify(perfilNuevo),
        );
      } catch {
        // ignorar
      }
      setDoc(
        doc(db, "perfiles_gmail", idSeguroDocumento(emailKey)),
        {
          email: emailKey,
          apodo: perfilNuevo.apodo,
          avatarUrl: perfilNuevo.avatarUrl,
          icono: perfilNuevo.icono,
          colorIdentificativo: perfilNuevo.colorIdentificativo,
          preferencias: perfilNuevo.preferencias,
          actualizadoEn: serverTimestamp(),
        },
        { merge: true },
      ).catch((err) =>
        console.error("No se pudo guardar perfil inicial en Firestore:", err),
      );
    }
  }

  useEffect(() => {
    try {
      const adminGuardado = window.sessionStorage.getItem(STORAGE_ADMIN_KEY);
      if (adminGuardado === "true") {
        setEsAdminActivo(true);
      }

      const demoGuardado = window.sessionStorage.getItem(STORAGE_DEMO_USER_KEY);
      if (demoGuardado === "Usuario 1" || demoGuardado === "Usuario 2") {
        setModoDemoActivo(true);
        setIntegranteActivo(demoGuardado);
      }

      const salaGuardadaRaw = window.sessionStorage.getItem(
        STORAGE_SALA_ACTIVA_KEY,
      );
      if (salaGuardadaRaw) {
        const parsed = JSON.parse(salaGuardadaRaw) as SalaGaming;
        if (parsed && parsed.id && parsed.nombre) {
          setSalaActiva({
            id: parsed.id,
            nombre: parsed.nombre,
            contrasena: parsed.contrasena ?? "",
            creadaPor: parsed.creadaPor ?? "",
            conectados: Array.isArray(parsed.conectados)
              ? parsed.conectados.map((u: unknown) => String(u))
              : [],
            actividadReciente: normalizarActividad(parsed.actividadReciente),
          });
        }
      }
    } catch (error) {
      console.error("Error al restaurar sesión:", error);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUsuarioGoogle(user);
      setAuthListo(true);

      if (user) {
        cargarOCrearPerfilUnicoPorGmail(user);
      } else {
        setPerfilActual(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    try {
      if (esAdminActivo) {
        window.sessionStorage.setItem(STORAGE_ADMIN_KEY, "true");
      } else {
        window.sessionStorage.removeItem(STORAGE_ADMIN_KEY);
      }
    } catch {
      // ignorar
    }
  }, [esAdminActivo]);

  useEffect(() => {
    try {
      if (modoDemoActivo) {
        window.sessionStorage.setItem(STORAGE_DEMO_USER_KEY, integranteActivo);
      } else {
        window.sessionStorage.removeItem(STORAGE_DEMO_USER_KEY);
      }
    } catch {
      // ignorar
    }
  }, [modoDemoActivo, integranteActivo]);

  useEffect(() => {
    try {
      if (salaActiva) {
        window.sessionStorage.setItem(
          STORAGE_SALA_ACTIVA_KEY,
          JSON.stringify(salaActiva),
        );
      } else {
        window.sessionStorage.removeItem(STORAGE_SALA_ACTIVA_KEY);
      }
    } catch {
      // ignorar
    }
  }, [salaActiva]);

  async function manejarGuardarConfiguracion(e: React.FormEvent) {
    e.preventDefault();
    setErrorPerfil("");
    setMensajeGuardadoConfig("");

    const apodoLimpio = apodoDraft.trim();
    if (!apodoLimpio) {
      setErrorPerfil("Escribí un apodo para tu perfil.");
      return;
    }

    const avatarCrudo = avatarUrlDraft.trim();
    const avatarValidado = normalizarUrlSegura(avatarCrudo);
    if (avatarCrudo && !avatarValidado) {
      setErrorPerfil(
        "Ingresá una URL válida con https:// o dejá el campo vacío.",
      );
      return;
    }

    setGuardandoPerfil(true);
    try {
      const nuevasPrefs: PreferenciasVisuales = {
        colorPrincipal: colorPrincipalDraft,
        tema: temaDraft,
        tamanoFuente: tamanoFuenteDraft,
      };

      if (esAdminActivo) {
        setPrefsAdmin(nuevasPrefs);
      } else if (usuarioGoogle) {
        const perfilEditado: PerfilJugador = {
          emailKey: emailKeyActual,
          apodo: apodoLimpio.slice(0, 24),
          avatarUrl: avatarValidado,
          icono: iconoDraft,
          colorIdentificativo: colorIdentDraft,
          preferencias: nuevasPrefs,
        };

        setPerfilActual(perfilEditado);

        if (emailKeyActual) {
          try {
            window.localStorage.setItem(
              `${STORAGE_PERFIL_EMAIL_PREFIX}${emailKeyActual}`,
              JSON.stringify(perfilEditado),
            );
          } catch {
            // ignorar
          }

          await setDoc(
            doc(db, "perfiles_gmail", idSeguroDocumento(emailKeyActual)),
            {
              email: emailKeyActual,
              apodo: perfilEditado.apodo,
              avatarUrl: perfilEditado.avatarUrl,
              icono: perfilEditado.icono,
              colorIdentificativo: perfilEditado.colorIdentificativo,
              preferencias: perfilEditado.preferencias,
              actualizadoEn: serverTimestamp(),
            },
            { merge: true },
          );
        }

        if (salaActiva) {
          const etiquetaActualizada = formatearEtiquetaConectado(perfilEditado);
          await sincronizarConectadoEnSalaTransaccion(
            salaActiva.id,
            etiquetaActualizada,
            emailKeyActual,
            perfilEditado.apodo,
          );
        }
      } else {
        setPrefsDemo((prev) => ({
          ...prev,
          [integranteActivo]: nuevasPrefs,
        }));
      }

      setMensajeGuardadoConfig("Preferencias guardadas para tu cuenta.");
      setTimeout(() => {
        setPanelConfigAbierto(false);
        setMensajeGuardadoConfig("");
      }, 550);
    } catch (err) {
      console.error("Error al guardar configuración:", err);
      setErrorPerfil("No se pudieron guardar los cambios.");
    } finally {
      setGuardandoPerfil(false);
    }
  }

  async function cargarSalasDisponibles() {
    setCargandoSalas(true);
    try {
      const snapshot = await getDocs(collection(db, "salas_gaming"));
      const lista: SalaGaming[] = snapshot.docs.map((documento) => {
        const data = documento.data();
        return {
          id: documento.id,
          nombre: String(data.nombre ?? ""),
          contrasena: String(data.contrasena ?? ""),
          creadaPor: String(data.creadaPor ?? ""),
          conectados: Array.isArray(data.conectados)
            ? data.conectados.map((u: unknown) => String(u))
            : [],
          actividadReciente: normalizarActividad(data.actividadReciente),
        };
      });
      setSalasGuardadas(lista);
    } catch (error) {
      console.error("Error al cargar salas:", error);
    } finally {
      setCargandoSalas(false);
    }
  }

  useEffect(() => {
    if (tieneUsuarioSeleccionado && !salaActiva) {
      cargarSalasDisponibles();
    }
  }, [tieneUsuarioSeleccionado, salaActiva]);

  useEffect(() => {
    if (!salaActiva || !tieneUsuarioSeleccionado) return;

    const salaRef = doc(db, "salas_gaming", salaActiva.id);

    sincronizarConectadoEnSalaTransaccion(
      salaActiva.id,
      etiquetaConectadoActual,
      emailKeyActual,
      nombreUsuarioActual,
    ).catch((err) =>
      console.error("No se pudo sincronizar usuario conectado:", err),
    );
    const usuarioAuth = auth.currentUser;
    if (usuarioAuth) {
      usuarioAuth
        .getIdToken()
        .then((idToken) =>
          fetch("/api/salas/unirse", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({ salaId: salaActiva.id }),
          }),
        )
        .catch((err) => {
          console.error("No se pudo sincronizar membresía de sala:", err);
        });
    }
    const unsubSala = onSnapshot(salaRef, (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      setSalaActiva((prev) =>
        prev
          ? {
              ...prev,
              nombre: String(data.nombre ?? prev.nombre),
              contrasena: String(data.contrasena ?? prev.contrasena),
              creadaPor: String(data.creadaPor ?? prev.creadaPor),
              conectados: Array.isArray(data.conectados)
                ? data.conectados.map((u: unknown) => String(u))
                : prev.conectados,
              actividadReciente: normalizarActividad(data.actividadReciente),
            }
          : null,
      );
    });

    return () => unsubSala();
  }, [
    salaActiva?.id,
    tieneUsuarioSeleccionado,
    etiquetaConectadoActual,
    emailKeyActual,
    nombreUsuarioActual,
  ]);

  function aplicarSnapshotJuegos(
    docs: Array<{ id: string; data: () => Record<string, unknown> }>,
  ) {
    const lista: JuegoRoblox[] = docs
      .map((documento) => {
        const data = documento.data();
        const creadoEnObj = data.creadoEn as { toMillis?: () => number } | null;
        const creadoEnMs =
          creadoEnObj && typeof creadoEnObj.toMillis === "function"
            ? creadoEnObj.toMillis()
            : 0;
        const titulo = String(data.titulo ?? "");
        const placeIdGuardado = normalizarPlaceId(String(data.placeId ?? ""));
        const placeIdResuelto =
          placeIdGuardado ||
          mapaPlaceIdPorTitulo.get(normalizarClaveJuego(titulo)) ||
          "";
        const generoFormateado =
          unirCategoriasConBarras(
            separarCategorias(String(data.genero ?? "")),
          ) || "General";

        return {
          id: documento.id,
          salaId: String(data.salaId ?? ""),
          titulo,
          genero: generoFormateado,
          placeId: placeIdResuelto,
          imagenUrl: normalizarUrlSegura(String(data.imagenUrl ?? "")),
          pendiente: Boolean(data.pendiente ?? false),
          calificaciones: extraerCalificacionesDesdeDoc(data),
          creadoEnMs,
        };
      })
      .sort((a, b) => b.creadoEnMs - a.creadoEnMs);

    setJuegos(lista);

    setPuntajeMioDraft((prev) => {
      const next = { ...prev };
      for (const item of lista) {
        const actual = item.calificaciones[nombreUsuarioActual];
        if (next[item.id] === undefined) {
          next[item.id] = actual?.puntaje ?? 0;
        }
      }
      return next;
    });

    setOpinionMiaDraft((prev) => {
      const next = { ...prev };
      for (const item of lista) {
        const actual = item.calificaciones[nombreUsuarioActual];
        if (next[item.id] === undefined) {
          next[item.id] = actual?.opinion ?? "";
        }
      }
      return next;
    });

    setImagenesEdicionDraft((prev) => {
      const next = { ...prev };
      for (const item of lista) {
        if (next[item.id] === undefined) {
          next[item.id] = item.imagenUrl;
        }
      }
      return next;
    });

    setGenerosEdicionDraft((prev) => {
      const next = { ...prev };
      for (const item of lista) {
        if (next[item.id] === undefined) {
          next[item.id] = item.genero;
        }
      }
      return next;
    });

    setPlaceIdsEdicionDraft((prev) => {
      const next = { ...prev };
      for (const item of lista) {
        if (next[item.id] === undefined) {
          next[item.id] = item.placeId;
        }
      }
      return next;
    });
  }

  useEffect(() => {
    if (!salaActiva) {
      setJuegos([]);
      return;
    }

    setCargandoLista(true);
    const consulta = query(
      collection(db, "juegos_roblox"),
      where("salaId", "==", salaActiva.id),
    );

    const unsubscribe = onSnapshot(
      consulta,
      (snapshot) => {
        aplicarSnapshotJuegos(snapshot.docs);
        setCargandoLista(false);
      },
      (error) => {
        console.error("Error al escuchar juegos de la sala:", error);
        setAvisoSala("No se pudieron cargar los juegos en tiempo real.");
        setCargandoLista(false);
      },
    );

    return () => unsubscribe();
  }, [salaActiva?.id, mapaPlaceIdPorTitulo]);

  async function recargarJuegosManualmente() {
    if (!salaActiva) return;
    setAvisoSala("");
    setRefrescandoManual(true);
    try {
      const consulta = query(
        collection(db, "juegos_roblox"),
        where("salaId", "==", salaActiva.id),
      );
      const snapshot = await getDocs(consulta);
      aplicarSnapshotJuegos(snapshot.docs);
    } catch (error) {
      console.error("Error al recargar juegos:", error);
      setAvisoSala("No se pudo actualizar la lista de juegos.");
    } finally {
      setRefrescandoManual(false);
    }
  }

  async function manejarContinuarConGoogle(forzarSelectorCuenta = false) {
    setErrorAuth("");
    setIniciandoGoogle(true);
    try {
      if (forzarSelectorCuenta && auth.currentUser) {
        await signOut(auth);
      }
      const proveedor = new GoogleAuthProvider();
      proveedor.setCustomParameters({ prompt: "select_account" });
      const credencial = await signInWithPopup(auth, proveedor);
      setEsAdminActivo(false);
      setModoDemoActivo(false);
      setSalaActiva(null);
      await cargarOCrearPerfilUnicoPorGmail(credencial.user);
    } catch (error) {
      console.error("Error al iniciar sesión con Google:", error);
      setErrorAuth(
        "No se pudo completar el inicio con Google. Podés usar correo y contraseña o la demo abajo.",
      );
    } finally {
      setIniciandoGoogle(false);
    }
  }

  async function manejarSubmitCorreo(e: React.FormEvent) {
    e.preventDefault();
    setErrorAuth("");

    const correoLimpio = emailCorreo.trim().toLowerCase();
    if (!correoLimpio || !passwordCorreo) {
      setErrorAuth("Completá tu correo electrónico y contraseña.");
      return;
    }

    setEnviandoCorreo(true);
    try {
      const credencial =
        modoAuthCorreo === "registro"
          ? await createUserWithEmailAndPassword(
              auth,
              correoLimpio,
              passwordCorreo,
            )
          : await signInWithEmailAndPassword(
              auth,
              correoLimpio,
              passwordCorreo,
            );

      setEsAdminActivo(false);
      setModoDemoActivo(false);
      setSalaActiva(null);
      await cargarOCrearPerfilUnicoPorGmail(credencial.user);

      const apodoCustom = apodoRegistroCorreo.trim().slice(0, 24);
      if (
        modoAuthCorreo === "registro" &&
        apodoCustom &&
        credencial.user.email
      ) {
        const emailKey = normalizarEmail(credencial.user.email);
        const perfilInicial: PerfilJugador = {
          emailKey,
          apodo: apodoCustom,
          avatarUrl: normalizarUrlSegura(credencial.user.photoURL ?? ""),
          icono: "estrella",
          colorIdentificativo: "violeta",
          preferencias: { ...PREFS_POR_DEFECTO },
        };
        setPerfilActual(perfilInicial);
        try {
          window.localStorage.setItem(
            `${STORAGE_PERFIL_EMAIL_PREFIX}${emailKey}`,
            JSON.stringify(perfilInicial),
          );
        } catch {
          // ignorar
        }
        await setDoc(
          doc(db, "perfiles_gmail", idSeguroDocumento(emailKey)),
          {
            email: emailKey,
            apodo: perfilInicial.apodo,
            avatarUrl: perfilInicial.avatarUrl,
            icono: perfilInicial.icono,
            colorIdentificativo: perfilInicial.colorIdentificativo,
            preferencias: perfilInicial.preferencias,
            actualizadoEn: serverTimestamp(),
          },
          { merge: true },
        );
      }

      setPasswordCorreo("");
      setApodoRegistroCorreo("");
    } catch (error: unknown) {
      const codigo =
        error && typeof error === "object" && "code" in error
          ? String((error as { code?: string }).code ?? "")
          : "";
      if (codigo === "auth/email-already-in-use") {
        setErrorAuth(
          "Ese correo ya está registrado. Cambiá a 'Iniciar sesión'.",
        );
      } else if (codigo === "auth/weak-password") {
        setErrorAuth("La contraseña debe tener al menos 6 caracteres.");
      } else if (
        codigo === "auth/invalid-credential" ||
        codigo === "auth/user-not-found"
      ) {
        setErrorAuth(
          "Correo o contraseña incorrectos, o cuenta no registrada.",
        );
      } else {
        setErrorAuth("No se pudo autenticar con correo y contraseña.");
      }
    } finally {
      setEnviandoCorreo(false);
    }
  }

  function manejarIngresarAdmin(e: React.FormEvent) {
    e.preventDefault();
    setErrorAuth("");

    if (claveAdminIngresada.trim() !== CLAVE_ADMIN) {
      setErrorAuth("Contraseña de administrador incorrecta.");
      return;
    }

    setEsAdminActivo(true);
    setModoDemoActivo(false);
    setSalaActiva(null);
    setClaveAdminIngresada("");
    setMostrarInputAdmin(false);
    setVerClaveAdmin(false);

    try {
      window.sessionStorage.setItem(STORAGE_ADMIN_KEY, "true");
    } catch {
      // ignorar
    }
  }

  async function manejarSalirAlInicio() {
    setErrorAuth("");
    setAvisoSala("");
    setModalRuletaAbierto(false);
    setJuegoGanadorRuleta(null);
    setSalaActiva(null);
    setPanelConfigAbierto(false);
    setMostrarGestorCategoriasAdmin(false);
    setMostrarGestorLogrosAdmin(false);
    limpiarFormularioLogroAdmin();
    setEsAdminActivo(false);
    setMostrarInputAdmin(false);
    setClaveAdminIngresada("");
    setVerClaveAdmin(false);
    setVerClaveUnirseSala(false);
    if (usuarioGoogle) {
      await signOut(auth);
    }
    setModoDemoActivo(false);
    try {
      window.sessionStorage.removeItem(STORAGE_ADMIN_KEY);
      window.sessionStorage.removeItem(STORAGE_DEMO_USER_KEY);
      window.sessionStorage.removeItem(STORAGE_SALA_ACTIVA_KEY);
    } catch {
      // ignorar
    }
  }

  async function manejarEliminarSala(sala: SalaGaming) {
    const creadorParsed = parsearEtiquetaConectado(sala.creadaPor || "Usuario");
    const esPropietario =
      esAdminActivo ||
      (emailKeyActual
        ? Boolean(creadorParsed.emailKey) &&
          creadorParsed.emailKey === emailKeyActual
        : creadorParsed.apodo.trim().toLowerCase() ===
          nombreUsuarioActual.trim().toLowerCase());

    if (!esPropietario) {
      setErrorUnirseSala("Solo el propietario de la sala puede eliminarla.");
      return;
    }

    setEliminandoSalaId(sala.id);
    try {
      const juegosSnap = await getDocs(
        query(collection(db, "juegos_roblox"), where("salaId", "==", sala.id)),
      );
      await Promise.all(
        juegosSnap.docs.map((juegoDoc) =>
          deleteDoc(doc(db, "juegos_roblox", juegoDoc.id)),
        ),
      );

      await deleteDoc(doc(db, "salas_gaming", sala.id));

      setSalasGuardadas((prev) => prev.filter((s) => s.id !== sala.id));
      setConfirmarEliminarSalaId(null);

      if (salaActiva?.id === sala.id) {
        setSalaActiva(null);
        try {
          window.sessionStorage.removeItem(STORAGE_SALA_ACTIVA_KEY);
        } catch {
          // ignorar
        }
      }
    } catch (error) {
      console.error("Error al eliminar la sala:", error);
      setErrorUnirseSala("No se pudo eliminar la sala.");
    } finally {
      setEliminandoSalaId(null);
    }
  }

  async function manejarCrearSala(e: React.FormEvent) {
    e.preventDefault();
    setErrorCrearSala("");

    const nombreLimpio = nombreNuevaSala.trim();
    const claveFinal =
      contrasenaNuevaSala.trim() || generarContrasenaAleatoria();

    if (!nombreLimpio) {
      setErrorCrearSala("Escribí un nombre para la sala.");
      return;
    }

    if (claveFinal.length < 4) {
      setErrorCrearSala("La contraseña debe tener al menos 4 caracteres.");
      return;
    }

    setCreandoSala(true);
    try {
      const consultaExistente = query(
        collection(db, "salas_gaming"),
        where("nombre", "==", nombreLimpio),
      );
      const snapshotExistente = await getDocs(consultaExistente);
      if (!snapshotExistente.empty) {
        setErrorCrearSala(
          "Ya existe una sala con ese nombre. Elegí otro nombre o unite desde la lista.",
        );
        return;
      }

      const eventoInicial: EventoSala = {
        id: `${Date.now()}-init`,
        actor: nombreUsuarioActual,
        simbolo: simboloUsuarioActual,
        texto: `creó la sala "${nombreLimpio}"`,
        hora: obtenerHoraActual(),
      };

      const docRef = await addDoc(collection(db, "salas_gaming"), {
        nombre: nombreLimpio,
        contrasena: claveFinal,
        creadaPor: etiquetaConectadoActual,
        conectados: [etiquetaConectadoActual],
        actividadReciente: [eventoInicial],
        creadoEn: serverTimestamp(),
      });

      const nuevaSala: SalaGaming = {
        id: docRef.id,
        nombre: nombreLimpio,
        contrasena: claveFinal,
        creadaPor: etiquetaConectadoActual,
        conectados: [etiquetaConectadoActual],
        actividadReciente: [eventoInicial],
      };

      setAvisoSala("");
      setNombreNuevaSala("");
      setContrasenaNuevaSala("");
      setPestana("juegos");
      setSalaActiva(nuevaSala);
    } catch (error) {
      console.error("Error al crear la sala:", error);
      setErrorCrearSala("No se pudo crear la sala en Firestore.");
    } finally {
      setCreandoSala(false);
    }
  }

  async function manejarUnirseASala(e: React.FormEvent) {
    e.preventDefault();
    setErrorUnirseSala("");

    const nombreBuscado = nombreUnirseSala.trim();
    const claveIngresada = contrasenaUnirseSala.trim();

    if (!nombreBuscado || !claveIngresada) {
      setErrorUnirseSala("Completá el nombre de la sala y su contraseña.");
      return;
    }

    setUniendoSala(true);
    try {
      const consulta = query(
        collection(db, "salas_gaming"),
        where("nombre", "==", nombreBuscado),
      );
      const snapshot = await getDocs(consulta);

      if (snapshot.empty) {
        setErrorUnirseSala("No se encontró ninguna sala con ese nombre.");
        return;
      }

      const docSala = snapshot.docs[0];
      const dataSala = docSala.data();
      const claveGuardada = String(dataSala.contrasena ?? "");

      if (claveGuardada !== claveIngresada && !esAdminActivo) {
        setErrorUnirseSala("La contraseña de la sala es incorrecta.");
        return;
      }

      const conectadosUnicos = await sincronizarConectadoEnSalaTransaccion(
        docSala.id,
        etiquetaConectadoActual,
        emailKeyActual,
        nombreUsuarioActual,
      );

      setAvisoSala("");
      setNombreUnirseSala("");
      setContrasenaUnirseSala("");
      setVerClaveUnirseSala(false);
      setPestana("juegos");
      setSalaActiva({
        id: docSala.id,
        nombre: String(dataSala.nombre ?? nombreBuscado),
        contrasena: claveGuardada,
        creadaPor: String(dataSala.creadaPor ?? ""),
        conectados: conectadosUnicos,
        actividadReciente: normalizarActividad(dataSala.actividadReciente),
      });
    } catch (error) {
      console.error("Error al unirse a la sala:", error);
      setErrorUnirseSala("Ocurrió un error al verificar la sala.");
    } finally {
      setUniendoSala(false);
    }
  }

  async function manejarCrearJuego(e: React.FormEvent) {
    e.preventDefault();
    if (!salaActiva || !nuevoTitulo.trim()) return;
    setAvisoSala("");

    const tituloLimpio = nuevoTitulo.trim();
    const claveTitulo = normalizarClaveJuego(tituloLimpio);
    const generoLimpio =
      unirCategoriasConBarras(categoriasSeleccionadasNuevo) || "General";
    const imagenCruda = nuevaImagenUrl.trim();
    const imagenLimpia = normalizarUrlSegura(imagenCruda);
    const placeIdLimpio =
      normalizarPlaceId(placeIdConsulta) ||
      mapaPlaceIdPorTitulo.get(claveTitulo) ||
      "";

    if (imagenCruda && !imagenLimpia) {
      setAvisoSala(
        "La URL de portada debe empezar con https:// o quedar vacía.",
      );
      return;
    }

    const yaExisteEnSala = juegos.some((j) => {
      const mismaClave = normalizarClaveJuego(j.titulo) === claveTitulo;
      const mismoPlaceId =
        Boolean(placeIdLimpio) &&
        Boolean(normalizarPlaceId(j.placeId)) &&
        normalizarPlaceId(j.placeId) === placeIdLimpio;
      return mismaClave || mismoPlaceId;
    });

    if (yaExisteEnSala) {
      setAvisoSala(
        `"${tituloLimpio}" ya está agregado en esta sala. No se permiten juegos duplicados.`,
      );
      return;
    }

    setCreandoJuego(true);
    try {
      await sincronizarJuegoEnCatalogoAutomatico({
        titulo: tituloLimpio,
        categoria: generoLimpio,
        placeId: placeIdLimpio,
        imagenUrl: imagenLimpia,
      });

      await addDoc(collection(db, "juegos_roblox"), {
        salaId: salaActiva.id,
        titulo: tituloLimpio,
        tituloClave: claveTitulo,
        genero: generoLimpio,
        placeId: placeIdLimpio,
        imagenUrl: imagenLimpia,
        pendiente: nuevoEsPendiente,
        calificaciones: {},
        creadoEn: serverTimestamp(),
      });

      await registrarActividadSala(
        salaActiva.id,
        nuevoEsPendiente
          ? `sumó "${tituloLimpio}" a pendientes y al catálogo`
          : `agregó "${tituloLimpio}" al catálogo`,
      );

      setNuevoTitulo("");
      setCategoriasSeleccionadasNuevo([]);
      setFiltroCategoriasNuevo("");
      setNuevaImagenUrl("");
      setPlaceIdConsulta("");
      setEstadoPortada("");
      setBusquedaCatalogo("");
      setMostrarDesplegableCategorias(false);
      setNuevoEsPendiente(false);
      setMostrarFormJuego(false);
    } catch (error) {
      console.error("Error al crear juego:", error);
      setAvisoSala("No se pudo guardar el juego en la sala.");
    } finally {
      setCreandoJuego(false);
    }
  }

  async function guardarCambiosJuego(item: JuegoRoblox) {
    if (!salaActiva) return;
    setAvisoSala("");

    const draftImagenCruda = (
      imagenesEdicionDraft[item.id] ?? item.imagenUrl
    ).trim();
    const draftImagen = normalizarUrlSegura(draftImagenCruda);
    if (draftImagenCruda && !draftImagen) {
      setAvisoSala("La URL de portada editada debe empezar con https://.");
      return;
    }

    const draftPlaceIdCrudo = (
      placeIdsEdicionDraft[item.id] ?? item.placeId
    ).trim();
    const draftPlaceId = normalizarPlaceId(draftPlaceIdCrudo);
    if (draftPlaceIdCrudo && !draftPlaceId) {
      setAvisoSala(
        "El Place ID debe ser numérico (o pegá el link completo del juego de Roblox).",
      );
      return;
    }

    setGuardandoId(item.id);
    try {
      const puntajeElegido =
        puntajeMioDraft[item.id] ??
        item.calificaciones[nombreUsuarioActual]?.puntaje ??
        0;
      const opinionElegida =
        opinionMiaDraft[item.id] ??
        item.calificaciones[nombreUsuarioActual]?.opinion ??
        "";
      const draftGenero =
        unirCategoriasConBarras(
          separarCategorias(generosEdicionDraft[item.id] ?? item.genero),
        ) || "General";

      const siguienteCalificaciones: Record<string, CalificacionJugador> = {
        ...item.calificaciones,
      };

      if (puntajeElegido > 0 || opinionElegida.trim().length > 0) {
        siguienteCalificaciones[nombreUsuarioActual] = {
          jugador: nombreUsuarioActual,
          simbolo: simboloUsuarioActual,
          color: colorIdentUsuarioActual,
          puntaje: puntajeElegido,
          opinion: opinionElegida.trim(),
        };
      } else {
        delete siguienteCalificaciones[nombreUsuarioActual];
      }

      await updateDoc(doc(db, "juegos_roblox", item.id), {
        genero: draftGenero,
        placeId: draftPlaceId,
        imagenUrl: draftImagen,
        calificaciones: siguienteCalificaciones,
      });

      setMostrarDesplegableCategoriasEditar(false);

      try {
        await sincronizarJuegoEnCatalogoAutomatico({
          titulo: item.titulo,
          categoria: draftGenero,
          placeId: draftPlaceId,
          imagenUrl: draftImagen,
        });
      } catch (errCatalogo) {
        console.warn(
          "No se pudo sincronizar el juego en el catálogo global:",
          errCatalogo,
        );
      }

      try {
        await registrarActividadSala(
          salaActiva.id,
          puntajeElegido > 0
            ? `puntuó "${item.titulo}" con ★ ${puntajeElegido}`
            : `actualizó "${item.titulo}"`,
        );
      } catch (errActividad) {
        console.warn(
          "No se pudo registrar la actividad de la sala:",
          errActividad,
        );
      }
    } catch (error) {
      console.error("Error al guardar cambios del juego:", error);
      setAvisoSala("No se pudieron guardar los cambios del juego.");
    } finally {
      setGuardandoId(null);
    }
  }

  async function alternarPendiente(item: JuegoRoblox) {
    if (!salaActiva) return;
    setAvisoSala("");
    const siguientePendiente = !item.pendiente;
    try {
      await updateDoc(doc(db, "juegos_roblox", item.id), {
        pendiente: siguientePendiente,
      });
      await registrarActividadSala(
        salaActiva.id,
        siguientePendiente
          ? `movió "${item.titulo}" a pendientes`
          : `marcó "${item.titulo}" como jugado`,
      );
    } catch (error) {
      console.error("Error al cambiar estado pendiente:", error);
      setAvisoSala("No se pudo mover el juego de estado.");
    }
  }

  async function eliminarJuego(id: string) {
    if (!salaActiva) return;
    setAvisoSala("");
    const objetivo = juegos.find((j) => j.id === id);
    try {
      await deleteDoc(doc(db, "juegos_roblox", id));
      if (juegoSeleccionadoId === id) {
        setJuegoSeleccionadoId(null);
      }
      if (objetivo) {
        await registrarActividadSala(
          salaActiva.id,
          `eliminó "${objetivo.titulo}"`,
        );
      }
    } catch (error) {
      console.error("Error al eliminar juego:", error);
      setAvisoSala("No se pudo eliminar el juego.");
    }
  }

  async function expulsarJugadorDeSala(etiquetaRaw: string) {
    if (!salaActiva || !esAdminActivo) return;
    setAvisoSala("");
    const quitado = parsearEtiquetaConectado(etiquetaRaw);
    try {
      const salaRef = doc(db, "salas_gaming", salaActiva.id);
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(salaRef);
        if (!snap.exists()) return;
        const actuales = Array.isArray(snap.data().conectados)
          ? snap.data().conectados.map((u: unknown) => String(u))
          : [];
        const actualizados = actuales.filter((u: string) => u !== etiquetaRaw);
        transaction.update(salaRef, { conectados: actualizados });
      });
      await registrarActividadSala(
        salaActiva.id,
        `quitó a ${quitado.apodo} de la sala`,
      );
    } catch (error) {
      console.error("Error al quitar jugador de la sala:", error);
      setAvisoSala("No se pudo quitar al jugador de la sala.");
    }
  }

  const juegosJugados = useMemo(
    () => juegos.filter((j) => !j.pendiente),
    [juegos],
  );

  const juegosPendientes = useMemo(
    () => juegos.filter((j) => j.pendiente),
    [juegos],
  );

  const juegosConImagen = useMemo(
    () => juegos.filter((j) => Boolean(normalizarUrlSegura(j.imagenUrl))),
    [juegos],
  );

  const candidatosRuleta = useMemo(() => {
    return modoRuletaActivo === "pendientes" ? juegosPendientes : juegos;
  }, [modoRuletaActivo, juegosPendientes, juegos]);

  function abrirModalRuleta(modo: ModoRuleta) {
    if (timerRuletaRef.current) {
      clearTimeout(timerRuletaRef.current);
      timerRuletaRef.current = null;
    }
    setAvisoSala("");
    setModoRuletaActivo(modo);
    setGirandoRuleta(false);
    setJuegoGanadorRuleta(null);
    setModalRuletaAbierto(true);
  }

  function girarRuletaAnimada() {
    if (girandoRuleta || candidatosRuleta.length === 0) return;

    const total = candidatosRuleta.length;
    const indiceGanador = Math.floor(Math.random() * total);
    const elegido = candidatosRuleta[indiceGanador];

    const anguloPorGajo = 360 / total;
    const centroGajoDeg = indiceGanador * anguloPorGajo + anguloPorGajo / 2;
    const objetivoModulo = (360 - (centroGajoDeg % 360) + 360) % 360;
    const actualModulo = ((rotacionRuletaDeg % 360) + 360) % 360;
    const delta = (objetivoModulo - actualModulo + 360) % 360;

    const nuevaRotacion = rotacionRuletaDeg + 360 * 6 + delta;

    setJuegoGanadorRuleta(null);
    setGirandoRuleta(true);
    setRotacionRuletaDeg(nuevaRotacion);

    if (timerRuletaRef.current) {
      clearTimeout(timerRuletaRef.current);
    }

    timerRuletaRef.current = setTimeout(() => {
      setGirandoRuleta(false);
      setJuegoGanadorRuleta(elegido);
      if (salaActiva) {
        registrarActividadSala(
          salaActiva.id,
          `giró la ruleta (${
            modoRuletaActivo === "pendientes" ? "Pendientes" : "Todos"
          }) y salió "${elegido.titulo}"`,
        );
      }
    }, 4300);
  }

  function irAlJuegoGanador(juego: JuegoRoblox) {
    const miCal = juego.calificaciones[nombreUsuarioActual];
    setPuntajeMioDraft((prev) => ({
      ...prev,
      [juego.id]: miCal?.puntaje ?? 0,
    }));
    setOpinionMiaDraft((prev) => ({
      ...prev,
      [juego.id]: miCal?.opinion ?? "",
    }));
    setImagenesEdicionDraft((prev) => ({
      ...prev,
      [juego.id]: juego.imagenUrl,
    }));
    setGenerosEdicionDraft((prev) => ({
      ...prev,
      [juego.id]: juego.genero,
    }));
    setPlaceIdsEdicionDraft((prev) => ({
      ...prev,
      [juego.id]: juego.placeId,
    }));
    setMostrarDesplegableCategoriasEditar(false);

    setModalRuletaAbierto(false);
    setJuegoGanadorRuleta(null);
    setPestana(juego.pendiente ? "pendientes" : "juegos");
    setBusqueda("");
    setFiltroRapido("todos");
    setJuegoSeleccionadoId(juego.id);
  }

  const rankingOrdenado = useMemo(() => {
    return [...juegosJugados]
      .map((j) => ({
        ...j,
        promedio: calcularPromedioGrupal(j.calificaciones),
      }))
      .sort((a, b) => {
        if (a.promedio === null && b.promedio === null) return 0;
        if (a.promedio === null) return 1;
        if (b.promedio === null) return -1;
        return b.promedio - a.promedio;
      });
  }, [juegosJugados]);

  const estadisticas = useMemo(() => {
    const totalRegistrados = juegos.length;
    const totalJugados = juegosJugados.length;
    const totalPendientes = juegosPendientes.length;

    const promediosValidos = juegosJugados
      .map((j) => calcularPromedioGrupal(j.calificaciones))
      .filter((p): p is number => p !== null);

    const promedioGeneral =
      promediosValidos.length > 0
        ? Number(
            (
              promediosValidos.reduce((acc, n) => acc + n, 0) /
              promediosValidos.length
            ).toFixed(1),
          )
        : null;

    const acumuladorJugadores: Record<
      string,
      { suma: number; cantidad: number; simbolo: string; color: ColorAcentoId }
    > = {};

    for (const juego of juegosJugados) {
      for (const cal of Object.values(juego.calificaciones)) {
        if (cal.puntaje > 0) {
          if (!acumuladorJugadores[cal.jugador]) {
            acumuladorJugadores[cal.jugador] = {
              suma: 0,
              cantidad: 0,
              simbolo: cal.simbolo,
              color: cal.color,
            };
          }
          acumuladorJugadores[cal.jugador].suma += cal.puntaje;
          acumuladorJugadores[cal.jugador].cantidad += 1;
        }
      }
    }

    const promediosPorJugador = Object.entries(acumuladorJugadores).map(
      ([jugador, datos]) => ({
        jugador,
        simbolo: datos.simbolo,
        color: datos.color,
        promedio: Number((datos.suma / datos.cantidad).toFixed(1)),
        votos: datos.cantidad,
      }),
    );

    return {
      totalRegistrados,
      totalJugados,
      totalPendientes,
      promedioGeneral,
      promediosPorJugador,
    };
  }, [juegos, juegosJugados, juegosPendientes]);

  const { logros: logrosSala, desbloqueadosCount: logrosDesbloqueadosCount } =
    useMemo<{
      logros: LogroCalculado[];
      desbloqueadosCount: number;
    }>(() => {
      const res = calcularLogrosSala(logrosDefinidosSala, juegos);
      return {
        logros: res.logros,
        desbloqueadosCount: res.desbloqueadosCount,
      };
    }, [logrosDefinidosSala, juegos]);

  const listaParaMostrar = useMemo(() => {
    let base: JuegoRoblox[] = [];
    if (pestana === "pendientes") base = juegosPendientes;
    else if (pestana === "ranking") base = rankingOrdenado;
    else if (pestana === "galeria") base = juegosConImagen;
    else base = juegosJugados;

    const q = busqueda.trim().toLowerCase();
    if (q) {
      base = base.filter((j) => {
        const textoOpiniones = Object.values(j.calificaciones)
          .map((c) => `${c.jugador} ${c.opinion}`)
          .join(" ")
          .toLowerCase();
        return (
          j.titulo.toLowerCase().includes(q) ||
          j.genero.toLowerCase().includes(q) ||
          textoOpiniones.includes(q)
        );
      });
    }

    if (filtroRapido === "favoritos") {
      base = base.filter((j) => {
        const prom = calcularPromedioGrupal(j.calificaciones);
        return prom !== null && prom >= 4;
      });
    } else if (filtroRapido === "falta_puntuar") {
      base = base.filter((j) => {
        const mia = j.calificaciones[nombreUsuarioActual];
        return !mia || mia.puntaje <= 0;
      });
    }

    const criterioEfectivo: CriterioOrden =
      pestana === "ranking" && ordenActual === "reciente"
        ? "mayor_puntaje"
        : ordenActual;

    const ordenada = [...base];
    if (criterioEfectivo === "alfabetico") {
      ordenada.sort((a, b) =>
        a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" }),
      );
    } else if (criterioEfectivo === "mayor_puntaje") {
      ordenada.sort((a, b) => {
        const pa = calcularPromedioGrupal(a.calificaciones);
        const pb = calcularPromedioGrupal(b.calificaciones);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pb - pa;
      });
    } else if (criterioEfectivo === "menor_puntaje") {
      ordenada.sort((a, b) => {
        const pa = calcularPromedioGrupal(a.calificaciones);
        const pb = calcularPromedioGrupal(b.calificaciones);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pa - pb;
      });
    } else {
      ordenada.sort((a, b) => b.creadoEnMs - a.creadoEnMs);
    }

    return ordenada;
  }, [
    pestana,
    juegosPendientes,
    rankingOrdenado,
    juegosConImagen,
    juegosJugados,
    busqueda,
    filtroRapido,
    ordenActual,
    nombreUsuarioActual,
  ]);

  const juegoDetalleActivo = useMemo(() => {
    if (!juegoSeleccionadoId) return null;
    return listaParaMostrar.find((j) => j.id === juegoSeleccionadoId) ?? null;
  }, [juegoSeleccionadoId, listaParaMostrar]);

  const fondoApp = esOscuro
    ? "bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-900 text-slate-100"
    : "bg-gradient-to-br from-purple-50/80 via-pink-50/50 to-sky-100/70 text-slate-800";

  const superficieCard = esOscuro
    ? "bg-slate-900/90 border-slate-800 text-slate-100"
    : "bg-white/95 border-purple-100/90 text-slate-800";

  const superficieSub = esOscuro
    ? "bg-slate-800/70 border-slate-700/80 text-slate-200"
    : "bg-purple-50/55 border-purple-100 text-slate-700";

  // Modal de Ruleta Visual (Pendientes y Todos los juegos)
  const modalRuleta = modalRuletaAbierto && (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <style>{`
        @keyframes caerPapelito {
          0% {
            transform: translateY(-18px) rotate(0deg) scale(0.8);
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          100% {
            transform: translateY(270px) rotate(540deg) scale(1.15);
            opacity: 0;
          }
        }
        @keyframes destelloGanador {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.03);
          }
        }
      `}</style>

      <div
        className={`relative w-full max-w-2xl rounded-3xl border shadow-2xl p-5 sm:p-7 space-y-5 max-h-[92vh] overflow-y-auto ${
          esOscuro
            ? "bg-slate-900 border-slate-700 text-slate-100"
            : "bg-white border-purple-100 text-slate-800"
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/20 pb-4">
          <div>
            <p
              className={`text-xs font-extrabold uppercase tracking-wider ${
                esOscuro
                  ? acentoActual.textoAcentoOscuro
                  : acentoActual.textoAcentoClaro
              }`}
            >
              🎲 Ruleta Aleatoria de la Sala
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
              ¿A qué jugamos hoy?
            </h2>
            <p className="text-xs opacity-75 mt-0.5">
              Elegí si querés sortear solo entre los juegos Pendientes o entre
              Todos los juegos de la sala.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (timerRuletaRef.current) clearTimeout(timerRuletaRef.current);
              setGirandoRuleta(false);
              setModalRuletaAbierto(false);
            }}
            className="rounded-xl px-2.5 py-1.5 text-xs font-bold opacity-70 hover:opacity-100 border border-slate-300/30"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={girandoRuleta}
            onClick={() => {
              setModoRuletaActivo("pendientes");
              setJuegoGanadorRuleta(null);
            }}
            className={`rounded-2xl border py-2.5 px-3 text-xs sm:text-sm font-extrabold transition-all disabled:opacity-50 ${
              modoRuletaActivo === "pendientes"
                ? "bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 text-white border-transparent shadow-sm"
                : `${superficieSub} opacity-80 hover:opacity-100`
            }`}
          >
            ⏳ Solo Pendientes ({juegosPendientes.length})
          </button>

          <button
            type="button"
            disabled={girandoRuleta}
            onClick={() => {
              setModoRuletaActivo("todos");
              setJuegoGanadorRuleta(null);
            }}
            className={`rounded-2xl border py-2.5 px-3 text-xs sm:text-sm font-extrabold transition-all disabled:opacity-50 ${
              modoRuletaActivo === "todos"
                ? "bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 text-white border-transparent shadow-sm"
                : `${superficieSub} opacity-80 hover:opacity-100`
            }`}
          >
            🎮 Todos los juegos ({juegos.length})
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 flex-wrap">
          {PALETA_RULETA_5_COLORES.map((c) => (
            <span
              key={c.id}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-slate-300/25"
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: c.hex }}
              />
              <span>{c.nombre}</span>
            </span>
          ))}
        </div>

        {candidatosRuleta.length === 0 ? (
          <div
            className={`rounded-2xl border border-dashed p-8 text-center text-sm ${superficieSub}`}
          >
            {modoRuletaActivo === "pendientes"
              ? "No hay juegos en Pendientes todavía. Agregá alguno o cambiá a 'Todos los juegos'."
              : "Todavía no hay juegos cargados en esta sala."}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="relative flex flex-col items-center justify-center pt-3">
              <div
                aria-hidden="true"
                className="z-20 -mb-3 flex flex-col items-center drop-shadow-md"
              >
                <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[24px] border-t-amber-400" />
              </div>

              <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full p-2 bg-gradient-to-tr from-purple-600 via-pink-500 via-blue-600 via-emerald-500 to-sky-400 shadow-xl">
                <svg
                  viewBox="0 0 320 320"
                  className="w-full h-full rounded-full overflow-hidden"
                  style={{
                    transform: `rotate(${rotacionRuletaDeg}deg)`,
                    transition: girandoRuleta
                      ? "transform 4.2s cubic-bezier(0.12, 0.85, 0.18, 1)"
                      : "none",
                  }}
                >
                  {candidatosRuleta.map((juego, idx) => {
                    const total = candidatosRuleta.length;
                    const angulo = 360 / total;
                    const inicio = idx * angulo;
                    const fin = (idx + 1) * angulo;
                    const medio = inicio + angulo / 2;
                    const colorGajo =
                      PALETA_RULETA_5_COLORES[
                        idx % PALETA_RULETA_5_COLORES.length
                      ];

                    if (total === 1) {
                      return (
                        <g key={juego.id}>
                          <circle
                            cx={160}
                            cy={160}
                            r={156}
                            fill={colorGajo.hex}
                          />
                          <text
                            x={160}
                            y={95}
                            fill="#ffffff"
                            fontSize="14"
                            fontWeight="800"
                            textAnchor="middle"
                          >
                            {juego.titulo.slice(0, 22)}
                          </text>
                        </g>
                      );
                    }

                    const pathD = calcularCoordenadasSectorSVG(
                      160,
                      160,
                      156,
                      inicio,
                      fin,
                    );
                    const radTexto = ((medio - 90) * Math.PI) / 180;
                    const radioTexto = total > 14 ? 104 : 98;
                    const tx = 160 + radioTexto * Math.cos(radTexto);
                    const ty = 160 + radioTexto * Math.sin(radTexto);
                    const maxChars =
                      total <= 6 ? 16 : total <= 12 ? 12 : total <= 20 ? 9 : 7;
                    const etiquetaCorta =
                      juego.titulo.length > maxChars
                        ? `${juego.titulo.slice(0, maxChars - 1)}…`
                        : juego.titulo;
                    const fontSize =
                      total <= 6
                        ? 12
                        : total <= 12
                          ? 10.5
                          : total <= 20
                            ? 9
                            : 7.5;

                    return (
                      <g key={juego.id}>
                        <path
                          d={pathD}
                          fill={colorGajo.hex}
                          stroke="#ffffff"
                          strokeWidth={total > 24 ? "0.8" : "1.6"}
                        />
                        <text
                          x={tx}
                          y={ty}
                          fill="#ffffff"
                          fontSize={fontSize}
                          fontWeight="800"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${medio + 90}, ${tx}, ${ty})`}
                        >
                          {etiquetaCorta}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <button
                  type="button"
                  disabled={girandoRuleta}
                  onClick={girarRuletaAnimada}
                  className="absolute inset-0 m-auto w-20 h-20 rounded-full bg-white text-slate-900 border-4 border-amber-400 shadow-lg font-extrabold text-xs uppercase tracking-wider flex flex-col items-center justify-center hover:scale-105 active:scale-95 transition-transform disabled:opacity-80 cursor-pointer"
                >
                  <span>{girandoRuleta ? "..." : "GIRAR"}</span>
                  <span className="text-[10px] font-bold text-purple-600">
                    🎲
                  </span>
                </button>
              </div>
            </div>

            {juegoGanadorRuleta && (
              <div
                style={{ animation: "destelloGanador 1.4s ease-in-out 2" }}
                className="relative overflow-hidden rounded-3xl border-2 border-amber-400 bg-gradient-to-br from-purple-600/20 via-pink-500/20 to-sky-500/20 p-5 shadow-xl space-y-4"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  {PARTICULAS_CELEBRACION.map((p, i) => (
                    <span
                      key={i}
                      style={{
                        left: p.left,
                        top: "-10px",
                        color: p.color,
                        animation: `caerPapelito ${p.dur} ease-out ${p.delay} infinite`,
                      }}
                      className="absolute text-lg font-extrabold select-none"
                    >
                      {p.forma}
                    </span>
                  ))}
                </div>

                <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4">
                  {normalizarUrlSegura(juegoGanadorRuleta.imagenUrl) ? (
                    <img
                      src={normalizarUrlSegura(juegoGanadorRuleta.imagenUrl)}
                      alt={juegoGanadorRuleta.titulo}
                      className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-2 border-white/80 shadow-md shrink-0"
                    />
                  ) : (
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 text-white flex items-center justify-center text-3xl font-extrabold shrink-0">
                      🎮
                    </div>
                  )}

                  <div className="flex-1 text-center sm:text-left space-y-1.5 min-w-0">
                    <span className="inline-block rounded-full bg-amber-400 text-slate-950 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
                      🎉 ¡Juego Elegido!
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                      {juegoGanadorRuleta.titulo}
                    </h3>
                    <p className="text-xs font-semibold opacity-80">
                      {juegoGanadorRuleta.genero} ·{" "}
                      {juegoGanadorRuleta.pendiente
                        ? "En Pendientes"
                        : "Ya jugado"}
                    </p>

                    <div className="pt-2 flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => irAlJuegoGanador(juegoGanadorRuleta)}
                        className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold shadow-sm ${acentoActual.botonPrimario}`}
                      >
                        Ir al juego en la sala →
                      </button>

                      {construirUrlRoblox(juegoGanadorRuleta.placeId) && (
                        <a
                          href={construirUrlRoblox(juegoGanadorRuleta.placeId)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 text-xs sm:text-sm font-extrabold shadow-sm"
                        >
                          ▶ Abrir en Roblox
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div
              className={`rounded-2xl border p-3.5 space-y-2 ${superficieSub}`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Juegos en esta ruleta ({candidatosRuleta.length}):</span>
                <button
                  type="button"
                  disabled={girandoRuleta}
                  onClick={girarRuletaAnimada}
                  className="underline font-extrabold disabled:opacity-50"
                >
                  {girandoRuleta ? "Girando..." : "Girar ahora"}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {candidatosRuleta.map((j, idx) => {
                  const colorGajo =
                    PALETA_RULETA_5_COLORES[
                      idx % PALETA_RULETA_5_COLORES.length
                    ];
                  return (
                    <span
                      key={j.id}
                      style={{ backgroundColor: colorGajo.hex }}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                    >
                      <span>{j.titulo}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Modal exclusivo de Administrador para agregar, modificar y eliminar logros de la sala
  const modalLogrosAdmin = esAdminActivo &&
    salaActiva &&
    mostrarGestorLogrosAdmin && (
      <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
        <div
          className={`w-full max-w-2xl rounded-3xl border shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto ${
            esOscuro
              ? "bg-slate-900 border-slate-700 text-slate-100"
              : "bg-white border-purple-100 text-slate-800"
          }`}
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-200/20 pb-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                🛡️ Exclusivo Administrador · {salaActiva.nombre}
              </p>
              <h2 className="text-xl font-extrabold mt-0.5">
                Gestionar Logros ({logrosDefinidosSala.length})
              </h2>
              <p className="text-xs opacity-70 mt-0.5">
                Agregá logros nuevos, editá los existentes o quitá logros solo
                en esta sala.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMostrarGestorLogrosAdmin(false);
                limpiarFormularioLogroAdmin();
                setMensajeAdminLogros("");
              }}
              className="rounded-xl px-2.5 py-1.5 text-xs font-bold opacity-70 hover:opacity-100 border border-slate-300/30"
            >
              ✕
            </button>
          </div>

          <form
            onSubmit={manejarGuardarLogroAdmin}
            className={`rounded-2xl border p-4 space-y-3 ${superficieSub}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider opacity-85">
                {logroEditandoId ? "Modificar logro" : "Crear nuevo logro"}
              </span>
              {logroEditandoId && (
                <button
                  type="button"
                  onClick={limpiarFormularioLogroAdmin}
                  className="text-xs underline opacity-75 hover:opacity-100"
                >
                  Cancelar edición
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  Ícono
                </label>
                <input
                  type="text"
                  value={iconoLogroDraft}
                  onChange={(e) => setIconoLogroDraft(e.target.value)}
                  maxLength={6}
                  className={`w-full rounded-xl border px-3 py-2 text-sm text-center ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold mb-1">
                  Título del logro
                </label>
                <input
                  type="text"
                  value={tituloLogroDraft}
                  onChange={(e) => setTituloLogroDraft(e.target.value)}
                  placeholder="Ej: Maestros de la Ruleta"
                  className={`w-full rounded-xl border px-3 py-2 text-sm ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Descripción
              </label>
              <input
                type="text"
                value={descripcionLogroDraft}
                onChange={(e) => setDescripcionLogroDraft(e.target.value)}
                placeholder="Ej: Completar 15 juegos jugados en la sala."
                className={`w-full rounded-xl border px-3 py-2 text-sm ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  Categoría
                </label>
                <select
                  value={categoriaLogroDraft}
                  onChange={(e) =>
                    setCategoriaLogroDraft(e.target.value as CategoriaLogro)
                  }
                  className={`w-full rounded-xl border px-2.5 py-2 text-xs font-bold ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                >
                  {CATEGORIAS_LOGRO.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  Métrica
                </label>
                <select
                  value={metricaLogroDraft}
                  onChange={(e) =>
                    setMetricaLogroDraft(e.target.value as MetricaLogro)
                  }
                  className={`w-full rounded-xl border px-2.5 py-2 text-xs font-bold ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                >
                  {METRICAS_LOGRO.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.etiqueta}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  Meta
                </label>
                <input
                  type="number"
                  min={1}
                  value={metaLogroDraft}
                  onChange={(e) =>
                    setMetaLogroDraft(Math.max(1, Number(e.target.value) || 1))
                  }
                  className={`w-full rounded-xl border px-3 py-2 text-sm ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={guardandoLogroAdmin || !tituloLogroDraft.trim()}
                className={`rounded-xl px-4 py-2 text-xs font-bold shadow-xs disabled:opacity-50 ${acentoActual.botonPrimario}`}
              >
                {guardandoLogroAdmin
                  ? "Guardando..."
                  : logroEditandoId
                    ? "Guardar cambios"
                    : "+ Agregar logro"}
              </button>
            </div>
          </form>

          {mensajeAdminLogros && (
            <p className="text-xs font-bold rounded-xl border px-3 py-2 bg-amber-500/10 border-amber-500/30 text-amber-300">
              {mensajeAdminLogros}
            </p>
          )}

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {logrosDefinidosSala.map((logro) => (
              <div
                key={logro.id}
                className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-3 ${superficieSub}`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold truncate">
                    {logro.icono} {logro.titulo}{" "}
                    <span className="opacity-65 font-semibold">
                      (Meta: {logro.meta} · {logro.metrica})
                    </span>
                  </p>
                  <p className="text-[11px] opacity-75 truncate">
                    {logro.descripcion}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => prepararEdicionLogroAdmin(logro)}
                    className="px-2.5 py-1 rounded-lg border border-slate-400/30 text-xs font-bold hover:bg-purple-500/15"
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    disabled={guardandoLogroAdmin}
                    onClick={() => manejarEliminarLogroAdmin(logro)}
                    className="px-2.5 py-1 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs font-bold hover:bg-rose-500/20 disabled:opacity-40"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );

  // Modal exclusivo de Administrador para agregar, modificar y eliminar categorías
  const modalCategoriasAdmin = esAdminActivo &&
    mostrarGestorCategoriasAdmin && (
      <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div
          className={`w-full max-w-xl rounded-3xl border shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto ${
            esOscuro
              ? "bg-slate-900 border-slate-700 text-slate-100"
              : "bg-white border-purple-100 text-slate-800"
          }`}
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-200/20 pb-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-blue-400">
                🛡️ Exclusivo Administrador
              </p>
              <h2 className="text-xl font-extrabold mt-0.5">
                Gestionar Categorías ({categoriasDisponibles.length})
              </h2>
              <p className="text-xs opacity-70 mt-0.5">
                Agregá nuevas categorías, modificá nombres existentes o eliminá
                las que no quieras usar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMostrarGestorCategoriasAdmin(false);
                setCategoriaAEditarClave("");
                setNombreEditadoCategoriaAdmin("");
                setMensajeAdminCategorias("");
              }}
              className="rounded-xl px-2.5 py-1.5 text-xs font-bold opacity-70 hover:opacity-100 border border-slate-300/30"
            >
              ✕
            </button>
          </div>

          <form
            onSubmit={manejarAgregarCategoriaAdmin}
            className={`rounded-2xl border p-4 space-y-2.5 ${superficieSub}`}
          >
            <label className="block text-xs font-extrabold uppercase tracking-wider opacity-80">
              Agregar nueva categoría
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={nuevaCategoriaAdmin}
                onChange={(e) => setNuevaCategoriaAdmin(e.target.value)}
                placeholder="Ej: Cooperativo, Battle Royale, Ritmo..."
                className={`flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />
              <button
                type="submit"
                disabled={
                  guardandoCategoriaAdmin || !nuevaCategoriaAdmin.trim()
                }
                className={`rounded-xl px-4 py-2 text-xs font-bold shadow-xs disabled:opacity-50 ${acentoActual.botonPrimario}`}
              >
                + Agregar
              </button>
            </div>
          </form>

          {categoriaAEditarClave && (
            <form
              onSubmit={manejarModificarCategoriaAdmin}
              className={`rounded-2xl border p-4 space-y-2.5 ${superficieSub}`}
            >
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold uppercase tracking-wider opacity-80">
                  Modificar categoría seleccionada
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCategoriaAEditarClave("");
                    setNombreEditadoCategoriaAdmin("");
                  }}
                  className="text-xs underline opacity-75 hover:opacity-100"
                >
                  Cancelar edición
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={nombreEditadoCategoriaAdmin}
                  onChange={(e) =>
                    setNombreEditadoCategoriaAdmin(e.target.value)
                  }
                  placeholder="Nuevo nombre de la categoría"
                  className={`flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                />
                <button
                  type="submit"
                  disabled={
                    guardandoCategoriaAdmin ||
                    !nombreEditadoCategoriaAdmin.trim()
                  }
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-bold shadow-xs disabled:opacity-50"
                >
                  Guardar cambio
                </button>
              </div>
            </form>
          )}

          {mensajeAdminCategorias && (
            <p className="text-xs font-bold rounded-xl border px-3 py-2 bg-blue-500/10 border-blue-500/30 text-blue-400">
              {mensajeAdminCategorias}
            </p>
          )}

          <div className="space-y-2">
            <p className="text-xs font-bold opacity-75">
              Tocá ✎ para modificar o ✕ para eliminar una categoría:
            </p>
            <div className="flex flex-wrap gap-1.5 max-h-64 overflow-y-auto p-1">
              {categoriasDisponibles.map((cat) => {
                const clave = claveCategoria(cat);
                const enEdicion = categoriaAEditarClave === clave;
                return (
                  <div
                    key={cat}
                    className={`inline-flex items-center rounded-xl border text-xs font-bold overflow-hidden ${
                      enEdicion
                        ? acentoActual.bordeActivo
                        : esOscuro
                          ? "bg-slate-800 border-slate-700 text-slate-200"
                          : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMensajeAdminCategorias("");
                        setCategoriaAEditarClave(clave);
                        setNombreEditadoCategoriaAdmin(cat);
                      }}
                      className="px-2.5 py-1.5 hover:bg-purple-500/15 transition-colors"
                      title={`Modificar "${cat}"`}
                    >
                      ✎ {cat}
                    </button>
                    <button
                      type="button"
                      disabled={guardandoCategoriaAdmin}
                      onClick={() => manejarEliminarCategoriaAdmin(cat)}
                      className="px-2.5 py-1.5 border-l border-slate-400/20 text-rose-400 hover:bg-rose-500/20 disabled:opacity-40 transition-colors"
                      title={`Eliminar "${cat}"`}
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );

  const modalConfiguracion = panelConfigAbierto && (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`w-full max-w-lg rounded-3xl border shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto ${
          esOscuro
            ? "bg-slate-900 border-slate-700 text-slate-100"
            : "bg-white border-purple-100 text-slate-800"
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/20 pb-4">
          <div>
            <p
              className={`text-xs font-extrabold uppercase tracking-wider ${
                esOscuro
                  ? acentoActual.textoAcentoOscuro
                  : acentoActual.textoAcentoClaro
              }`}
            >
              {esAdminActivo
                ? "Perfil Administrador"
                : emailKeyActual
                  ? `Independiente para ${emailKeyActual}`
                  : "Preferencias de tu perfil"}
            </p>
            <h2 className="text-xl font-extrabold mt-0.5">
              Configuración y Personalización
            </h2>
            <p className="text-xs opacity-70 mt-0.5">
              Estos ajustes son propios de tu cuenta y no cambian la pantalla de
              la otra persona.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPanelConfigAbierto(false)}
            className="rounded-xl px-2.5 py-1.5 text-xs font-bold opacity-70 hover:opacity-100 border border-slate-300/30"
          >
            ✕
          </button>
        </div>

        <form onSubmit={manejarGuardarConfiguracion} className="space-y-5">
          {!esAdminActivo && (
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider opacity-75">
                Identidad y perfil
              </h3>

              <div className="flex items-center gap-3.5">
                <AvatarJugador
                  nombre={apodoDraft || "Jugador"}
                  avatarUrl={avatarUrlDraft}
                  simbolo={obtenerSimboloIcono(iconoDraft)}
                  color={colorIdentDraft}
                  oscuro={esOscuro}
                  tamano="lg"
                />
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Apodo
                    </label>
                    <input
                      type="text"
                      value={apodoDraft}
                      onChange={(e) => setApodoDraft(e.target.value)}
                      maxLength={24}
                      className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none ${
                        esOscuro
                          ? "bg-slate-800 border-slate-700 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      URL de avatar (opcional)
                    </label>
                    <input
                      type="text"
                      value={avatarUrlDraft}
                      onChange={(e) => setAvatarUrlDraft(e.target.value)}
                      placeholder="https://..."
                      className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none ${
                        esOscuro
                          ? "bg-slate-800 border-slate-700 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="block text-xs font-semibold mb-1.5">
                    Ícono
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {ICONOS_JUGADOR.map((ic) => {
                      const sel = iconoDraft === ic.id;
                      return (
                        <button
                          key={ic.id}
                          type="button"
                          onClick={() => setIconoDraft(ic.id)}
                          className={`rounded-xl border py-2 text-center transition-all ${
                            sel
                              ? COLORES_ACENTO[colorPrincipalDraft].bordeActivo
                              : esOscuro
                                ? "border-slate-700 bg-slate-800/60"
                                : "border-slate-200 bg-slate-50/70"
                          }`}
                        >
                          <span className="text-base">{ic.simbolo}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold mb-1.5">
                    Color identificativo
                  </span>
                  <div className="flex items-center gap-2 pt-1">
                    {(
                      [
                        "azul",
                        "verde",
                        "celeste",
                        "violeta",
                        "rosa",
                      ] as ColorAcentoId[]
                    ).map((colId) => {
                      const sel = colorIdentDraft === colId;
                      return (
                        <button
                          key={colId}
                          type="button"
                          title={COLORES_ACENTO[colId].etiqueta}
                          onClick={() => setColorIdentDraft(colId)}
                          className={`w-7 h-7 rounded-full ${COLORES_ACENTO[colId].swatch} transition-transform ${
                            sel
                              ? "scale-115 ring-2 ring-offset-2 ring-amber-400"
                              : "opacity-80 hover:opacity-100"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3 border-t border-slate-200/20 pt-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider opacity-75">
              Apariencia de tu interfaz
            </h3>

            <div>
              <span className="block text-xs font-semibold mb-1.5">
                Modo de tema
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    ["claro", "☀️ Modo Claro"],
                    ["oscuro", "🌙 Modo Oscuro"],
                  ] as Array<[ModoTema, string]>
                ).map(([idTema, labelTema]) => {
                  const sel = temaDraft === idTema;
                  return (
                    <button
                      key={idTema}
                      type="button"
                      onClick={() => setTemaDraft(idTema)}
                      className={`rounded-2xl border py-2.5 px-3 text-xs font-bold transition-all ${
                        sel
                          ? COLORES_ACENTO[colorPrincipalDraft].bordeActivo
                          : esOscuro
                            ? "border-slate-700 bg-slate-800/60"
                            : "border-slate-200 bg-slate-50/70"
                      }`}
                    >
                      {labelTema}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold mb-1.5">
                Color principal
              </span>
              <div className="grid grid-cols-5 gap-2">
                {(
                  [
                    "azul",
                    "verde",
                    "celeste",
                    "violeta",
                    "rosa",
                  ] as ColorAcentoId[]
                ).map((colId) => {
                  const info = COLORES_ACENTO[colId];
                  const sel = colorPrincipalDraft === colId;
                  return (
                    <button
                      key={colId}
                      type="button"
                      onClick={() => setColorPrincipalDraft(colId)}
                      className={`rounded-2xl border py-2 px-2 flex flex-col items-center gap-1 text-[11px] font-bold transition-all ${
                        sel
                          ? info.bordeActivo
                          : esOscuro
                            ? "border-slate-700 bg-slate-800/60"
                            : "border-slate-200 bg-slate-50/70"
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full ${info.swatch}`} />
                      <span>{info.etiqueta}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold mb-1.5">
                Tamaño de texto
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["pequena", "Pequeño"],
                    ["normal", "Normal"],
                    ["grande", "Grande"],
                  ] as Array<[TamanoFuente, string]>
                ).map(([tamId, labelTam]) => {
                  const sel = tamanoFuenteDraft === tamId;
                  return (
                    <button
                      key={tamId}
                      type="button"
                      onClick={() => setTamanoFuenteDraft(tamId)}
                      className={`rounded-xl border py-2 text-xs font-bold transition-all ${
                        sel
                          ? COLORES_ACENTO[colorPrincipalDraft].bordeActivo
                          : esOscuro
                            ? "border-slate-700 bg-slate-800/60"
                            : "border-slate-200 bg-slate-50/70"
                      }`}
                    >
                      {labelTam}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {errorPerfil && (
            <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
              {errorPerfil}
            </p>
          )}

          {mensajeGuardadoConfig && (
            <p className="text-xs font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
              {mensajeGuardadoConfig}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPanelConfigAbierto(false)}
              className="rounded-xl border border-slate-300/30 px-4 py-2 text-xs font-bold opacity-80 hover:opacity-100"
            >
              Cerrar
            </button>
            <button
              type="submit"
              disabled={guardandoPerfil}
              className={`rounded-xl px-5 py-2 text-xs font-bold shadow-sm disabled:opacity-50 ${
                COLORES_ACENTO[colorPrincipalDraft].botonPrimario
              }`}
            >
              {guardandoPerfil ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // 1. Pantalla de inicio
  if (!tieneUsuarioSeleccionado) {
    return (
      <main
        className={`min-h-screen ${fondoApp} ${claseTamanoBase} flex items-center justify-center p-4 sm:p-6`}
      >
        <div
          className={`w-full max-w-md rounded-3xl border shadow-xl p-7 sm:p-8 text-center space-y-6 ${superficieCard}`}
        >
          <div className="mx-auto w-20 h-20 rounded-3xl border border-purple-200/70 bg-gradient-to-br from-purple-100 via-pink-50 to-sky-100 flex items-center justify-center shadow-xs">
            <span className="text-3xl leading-none select-none">🎮</span>
          </div>

          <div className="space-y-2">
            <h1
              className={`text-3xl font-extrabold tracking-tight ${
                esOscuro
                  ? acentoActual.textoAcentoOscuro
                  : acentoActual.textoAcentoClaro
              }`}
            >
              Gaming With Our Memories ♥
            </h1>
            <p className="text-sm opacity-75 leading-relaxed">
              Un espacio gamer y romántico para registrar partidas, puntuar
              juegos, compartir opiniones y guardar sus mejores recuerdos.
            </p>
          </div>

          <div className="space-y-4 pt-1">
            <button
              type="button"
              disabled={iniciandoGoogle || !authListo}
              onClick={() => manejarContinuarConGoogle(false)}
              className={`w-full flex items-center justify-center gap-3 rounded-2xl px-5 py-3.5 text-sm font-bold shadow-xs transition-all disabled:opacity-60 ${acentoActual.botonPrimario}`}
            >
              <span className="w-6 h-6 rounded-full bg-white text-slate-900 text-xs font-extrabold flex items-center justify-center">
                G
              </span>
              <span>
                {iniciandoGoogle
                  ? "Conectando con Google..."
                  : "Continuar con Google"}
              </span>
            </button>

            <form
              onSubmit={manejarSubmitCorreo}
              className={`rounded-2xl border p-3.5 space-y-2.5 text-left ${superficieSub}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">
                  {modoAuthCorreo === "login"
                    ? "Correo y contraseña"
                    : "Crear cuenta con correo"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setErrorAuth("");
                    setModoAuthCorreo((prev) =>
                      prev === "login" ? "registro" : "login",
                    );
                  }}
                  className={`text-xs font-bold underline ${
                    esOscuro
                      ? acentoActual.textoAcentoOscuro
                      : acentoActual.textoAcentoClaro
                  }`}
                >
                  {modoAuthCorreo === "login"
                    ? "Crear cuenta"
                    : "Ya tengo cuenta"}
                </button>
              </div>

              {modoAuthCorreo === "registro" && (
                <input
                  type="text"
                  value={apodoRegistroCorreo}
                  onChange={(e) => setApodoRegistroCorreo(e.target.value)}
                  placeholder="Tu apodo (opcional)"
                  maxLength={24}
                  className={`w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                />
              )}

              <input
                type="email"
                value={emailCorreo}
                onChange={(e) => setEmailCorreo(e.target.value)}
                placeholder="correo@ejemplo.com"
                className={`w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />

              <input
                type="password"
                value={passwordCorreo}
                onChange={(e) => setPasswordCorreo(e.target.value)}
                placeholder="Contraseña (mín. 6 caracteres)"
                className={`w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />

              <button
                type="submit"
                disabled={enviandoCorreo || !authListo}
                className="w-full rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition-all"
              >
                {enviandoCorreo
                  ? "Procesando..."
                  : modoAuthCorreo === "login"
                    ? "Iniciar sesión con correo"
                    : "Registrar y entrar"}
              </button>
            </form>

            <div className="flex items-center gap-3 text-[11px] font-semibold tracking-wider opacity-50 uppercase">
              <span className="h-px flex-1 bg-current opacity-30" />
              <span>O EXPLORA SIN CUENTA</span>
              <span className="h-px flex-1 bg-current opacity-30" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setErrorAuth("");
                  setEsAdminActivo(false);
                  setSalaActiva(null);
                  setIntegranteActivo("Usuario 1");
                  setModoDemoActivo(true);
                }}
                className="rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-105 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-xs transition-all"
              >
                ♥ Usuario 1
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorAuth("");
                  setEsAdminActivo(false);
                  setSalaActiva(null);
                  setIntegranteActivo("Usuario 2");
                  setModoDemoActivo(true);
                }}
                className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-105 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-xs transition-all"
              >
                ★ Usuario 2
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200/30">
              {!mostrarInputAdmin ? (
                <button
                  type="button"
                  onClick={() => {
                    setErrorAuth("");
                    setMostrarInputAdmin(true);
                  }}
                  className={`w-full rounded-2xl border px-4 py-2.5 text-xs font-bold transition-all ${superficieSub} opacity-80 hover:opacity-100`}
                >
                  🛡️ Administrador
                </button>
              ) : (
                <form
                  onSubmit={manejarIngresarAdmin}
                  className="space-y-2.5 text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold opacity-85">
                      🛡️ Acceso Administrador
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMostrarInputAdmin(false);
                        setClaveAdminIngresada("");
                        setVerClaveAdmin(false);
                        setErrorAuth("");
                      }}
                      className="text-xs font-semibold opacity-70 hover:opacity-100"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="flex gap-1.5">
                    <input
                      type={verClaveAdmin ? "text" : "password"}
                      value={claveAdminIngresada}
                      onChange={(e) => setClaveAdminIngresada(e.target.value)}
                      placeholder="Ingresá la contraseña"
                      autoFocus
                      className={`flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                        esOscuro
                          ? "bg-slate-800 border-slate-700 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setVerClaveAdmin((prev) => !prev)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold ${superficieSub}`}
                    >
                      {verClaveAdmin ? "Ocultar" : "Ver"}
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all"
                  >
                    Entrar como Administrador
                  </button>
                </form>
              )}
            </div>
          </div>

          {errorAuth && (
            <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
              {errorAuth}
            </p>
          )}
        </div>
      </main>
    );
  }

  // 2. Pantalla de Salas
  if (!salaActiva) {
    return (
      <main
        className={`min-h-screen ${fondoApp} ${claseTamanoBase} p-4 sm:p-8 flex items-center justify-center`}
      >
        {modalConfiguracion}
        {modalCategoriasAdmin}

        <div
          className={`w-full max-w-4xl rounded-3xl border shadow-sm p-5 sm:p-8 space-y-6 ${superficieCard}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/20 pb-5">
            <div className="flex items-center gap-3.5">
              <AvatarJugador
                nombre={nombreUsuarioActual}
                avatarUrl={avatarUsuarioActual}
                simbolo={simboloUsuarioActual}
                color={colorIdentUsuarioActual}
                oscuro={esOscuro}
                tamano="lg"
              />
              <div>
                <p
                  className={`text-xs font-extrabold uppercase tracking-wider ${
                    esOscuro
                      ? acentoActual.textoAcentoOscuro
                      : acentoActual.textoAcentoClaro
                  }`}
                >
                  Gaming With Our Memories · Salas Compartidas
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold mt-0.5">
                  {esAdminActivo
                    ? "Panel de Administración de Salas"
                    : "Creá o unite a una sala"}
                </h1>
                <p className="text-xs opacity-70 mt-1">
                  {simboloUsuarioActual} {nombreUsuarioActual}
                  {esAdminActivo
                    ? " · Control total de salas y categorías"
                    : ` · Tema: ${preferenciasActivas.tema} · Color: ${acentoActual.etiqueta}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {esAdminActivo && (
                <button
                  type="button"
                  onClick={() => {
                    setMensajeAdminCategorias("");
                    setMostrarGestorCategoriasAdmin(true);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border border-blue-400/50 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25"
                >
                  🏷️ Categorías ({categoriasDisponibles.length})
                </button>
              )}
              <button
                type="button"
                onClick={abrirPanelConfiguracion}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border border-purple-300/40 bg-purple-500/10 hover:bg-purple-500/20"
              >
                ⚙️ Configuración
              </button>
              {usuarioGoogle && (
                <button
                  type="button"
                  onClick={() => manejarContinuarConGoogle(true)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300/30 hover:bg-slate-500/10"
                >
                  Cambiar cuenta
                </button>
              )}
              <button
                type="button"
                onClick={cargarSalasDisponibles}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300/30 hover:bg-slate-500/10"
              >
                Actualizar salas
              </button>
              <button
                type="button"
                onClick={manejarSalirAlInicio}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300/30 opacity-75 hover:opacity-100"
              >
                Inicio
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <form
              onSubmit={manejarCrearSala}
              className={`rounded-2xl border p-5 space-y-4 ${superficieSub}`}
            >
              <div>
                <h2 className="text-lg font-bold">Crear una sala nueva</h2>
                <p className="text-xs opacity-70 mt-0.5">
                  Armá un espacio propio y compartí el nombre y clave.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Nombre de la sala
                </label>
                <input
                  type="text"
                  value={nombreNuevaSala}
                  onChange={(e) => setNombreNuevaSala(e.target.value)}
                  placeholder="Ej: Nuestras tardes de Roblox"
                  className={`w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Contraseña de la sala
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={contrasenaNuevaSala}
                    onChange={(e) => setContrasenaNuevaSala(e.target.value)}
                    placeholder="Contraseña o Generar clave"
                    className={`flex-1 rounded-xl border px-3.5 py-2 text-sm font-mono focus:outline-none ${
                      esOscuro
                        ? "bg-slate-900 border-slate-700 text-white"
                        : "bg-white border-slate-200 text-slate-800"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setContrasenaNuevaSala(generarContrasenaAleatoria())
                    }
                    className={`px-3 py-2 rounded-xl border text-xs font-bold shrink-0 ${
                      esOscuro
                        ? COLORES_ACENTO[preferenciasActivas.colorPrincipal]
                            .pillOscuro
                        : COLORES_ACENTO[preferenciasActivas.colorPrincipal]
                            .pillClaro
                    }`}
                  >
                    Generar clave
                  </button>
                </div>
              </div>

              {errorCrearSala && (
                <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                  {errorCrearSala}
                </p>
              )}

              <button
                type="submit"
                disabled={creandoSala}
                className={`w-full rounded-xl px-4 py-2.5 text-sm font-bold shadow-xs transition-all disabled:opacity-50 ${acentoActual.botonPrimario}`}
              >
                {creandoSala ? "Creando sala..." : "Crear y entrar a la sala"}
              </button>
            </form>

            <form
              onSubmit={manejarUnirseASala}
              className={`rounded-2xl border p-5 space-y-4 ${superficieSub}`}
            >
              <div>
                <h2 className="text-lg font-bold">Unirse a una sala</h2>
                <p className="text-xs opacity-70 mt-0.5">
                  Ingresá el nombre de la sala y su contraseña para entrar.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Nombre de la sala
                </label>
                <input
                  type="text"
                  value={nombreUnirseSala}
                  onChange={(e) => setNombreUnirseSala(e.target.value)}
                  placeholder="Nombre exacto de la sala"
                  className={`w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Contraseña de la sala
                </label>
                <div className="flex gap-1.5">
                  <input
                    type={verClaveUnirseSala ? "text" : "password"}
                    value={contrasenaUnirseSala}
                    onChange={(e) => setContrasenaUnirseSala(e.target.value)}
                    placeholder="Ingresá la contraseña"
                    className={`flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                      esOscuro
                        ? "bg-slate-900 border-slate-700 text-white"
                        : "bg-white border-slate-200 text-slate-800"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setVerClaveUnirseSala((prev) => !prev)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold shrink-0 ${
                      esOscuro
                        ? "bg-slate-900 border-slate-700 text-slate-200"
                        : "bg-white border-slate-200 text-slate-700"
                    }`}
                  >
                    {verClaveUnirseSala ? "Ocultar" : "Ver"}
                  </button>
                </div>
              </div>

              {errorUnirseSala && (
                <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                  {errorUnirseSala}
                </p>
              )}

              <button
                type="submit"
                disabled={uniendoSala}
                className="w-full rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-all"
              >
                {uniendoSala ? "Verificando..." : "Unirse a la sala"}
              </button>
            </form>
          </div>

          <section className="border-t border-slate-200/20 pt-5 space-y-3">
            <h3 className="text-sm font-bold">
              Salas ya creadas ({salasGuardadas.length})
            </h3>

            {cargandoSalas ? (
              <p className="text-xs opacity-70">Cargando salas...</p>
            ) : salasGuardadas.length === 0 ? (
              <p className="text-xs opacity-70">
                Todavía no hay salas creadas. Creá la primera arriba.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {salasGuardadas.map((sala) => {
                  const creadorParsed = parsearEtiquetaConectado(
                    sala.creadaPor || "Usuario",
                  );
                  const esMiSala = emailKeyActual
                    ? Boolean(creadorParsed.emailKey) &&
                      creadorParsed.emailKey === emailKeyActual
                    : creadorParsed.apodo.trim().toLowerCase() ===
                      nombreUsuarioActual.trim().toLowerCase();

                  const puedeGestionarSala = esMiSala || esAdminActivo;

                  return (
                    <div
                      key={sala.id}
                      className={`rounded-2xl border p-4 flex items-center justify-between gap-3 ${superficieSub}`}
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">
                          {sala.nombre}
                        </p>
                        <p className="text-xs opacity-75 flex items-center gap-1 mt-0.5 truncate">
                          <span>Creada por:</span>
                          <span>{creadorParsed.simbolo}</span>
                          <span className="font-semibold">
                            {creadorParsed.apodo}
                          </span>
                        </p>
                        {puedeGestionarSala && (
                          <p className="text-[11px] font-mono opacity-80 mt-0.5">
                            Clave: {sala.contrasena}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {puedeGestionarSala && (
                          <>
                            {confirmarEliminarSalaId === sala.id ? (
                              <>
                                <button
                                  type="button"
                                  disabled={eliminandoSalaId === sala.id}
                                  onClick={() => manejarEliminarSala(sala)}
                                  className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-xs font-bold text-white"
                                >
                                  {eliminandoSalaId === sala.id
                                    ? "Borrando..."
                                    : "Confirmar"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmarEliminarSalaId(null)
                                  }
                                  className="px-2 py-1.5 rounded-xl border border-slate-300/40 text-xs font-semibold"
                                >
                                  No
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmarEliminarSalaId(sala.id)
                                }
                                className="px-2.5 py-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-semibold"
                              >
                                Eliminar
                              </button>
                            )}
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            if (puedeGestionarSala) {
                              setAvisoSala("");
                              setPestana("juegos");
                              setSalaActiva(sala);
                            } else {
                              setNombreUnirseSala(sala.nombre);
                              setContrasenaUnirseSala("");
                              setVerClaveUnirseSala(false);
                              setErrorUnirseSala("");
                            }
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold ${acentoActual.botonPrimario}`}
                        >
                          {puedeGestionarSala ? "Entrar" : "Seleccionar"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    );
  }

  // 3. Espacio principal dentro de la sala
  const conectadosSinDuplicados = sincronizarListaConectados(
    salaActiva.conectados,
    etiquetaConectadoActual,
    emailKeyActual,
    nombreUsuarioActual,
  ).map((raw) => {
    const parsed = parsearEtiquetaConectado(raw);
    const esYo = emailKeyActual
      ? parsed.emailKey === emailKeyActual
      : parsed.apodo.trim().toLowerCase() ===
        nombreUsuarioActual.trim().toLowerCase();
    return {
      raw,
      simbolo: esYo ? simboloUsuarioActual : parsed.simbolo,
      apodo: esYo ? nombreUsuarioActual : parsed.apodo,
      color: esYo ? colorIdentUsuarioActual : parsed.color,
      esYo,
    };
  });

  const urlRobloxDetalle = juegoDetalleActivo
    ? construirUrlRoblox(juegoDetalleActivo.placeId)
    : "";

  const categoriasSeleccionadasEditarDetalle = juegoDetalleActivo
    ? separarCategorias(
        generosEdicionDraft[juegoDetalleActivo.id] ?? juegoDetalleActivo.genero,
      ).filter((c) => claveCategoria(c) !== "general")
    : [];

  return (
    <main className={`min-h-screen ${fondoApp} ${claseTamanoBase} pb-14`}>
      {modalConfiguracion}
      {modalCategoriasAdmin}
      {modalLogrosAdmin}
      {modalRuleta}

      <div className="max-w-6xl mx-auto px-3 sm:px-8 pt-5 sm:pt-6 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎮</span>
            <span
              className={`text-sm sm:text-base font-extrabold tracking-wide ${
                esOscuro
                  ? acentoActual.textoAcentoOscuro
                  : acentoActual.textoAcentoClaro
              }`}
            >
              Gaming With Our Memories ♥
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {esAdminActivo && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMensajeAdminCategorias("");
                    setMostrarGestorCategoriasAdmin(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/50 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 px-3 py-1 text-xs font-bold transition-all"
                >
                  <span>🏷️ Gestionar categorías</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMensajeAdminLogros("");
                    limpiarFormularioLogroAdmin();
                    setMostrarGestorLogrosAdmin(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 px-3 py-1 text-xs font-bold transition-all"
                >
                  <span>🏆 Gestionar logros</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={abrirPanelConfiguracion}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold transition-all ${superficieCard}`}
            >
              <AvatarJugador
                nombre={nombreUsuarioActual}
                avatarUrl={avatarUsuarioActual}
                simbolo={simboloUsuarioActual}
                color={colorIdentUsuarioActual}
                oscuro={esOscuro}
                tamano="sm"
              />
              <span>
                {simboloUsuarioActual} {nombreUsuarioActual}
              </span>
              <span className="opacity-65">⚙️</span>
            </button>
          </div>
        </div>

        <header
          className={`rounded-3xl border shadow-xs p-4 sm:p-6 space-y-4 ${superficieCard}`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold">
                  {salaActiva.nombre}
                </h1>
                <span
                  className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border ${superficieSub}`}
                >
                  Clave: {salaActiva.contrasena}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap mt-2">
                <span className="text-xs opacity-65 mr-0.5">En la sala:</span>
                {conectadosSinDuplicados.map((jugador) => {
                  const estilos = COLORES_ACENTO[jugador.color];
                  return (
                    <span
                      key={jugador.raw}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        esOscuro ? estilos.pillOscuro : estilos.pillClaro
                      }`}
                    >
                      <span>{jugador.simbolo}</span>
                      <span>{jugador.apodo}</span>
                      {esAdminActivo && !jugador.esYo && (
                        <button
                          type="button"
                          onClick={() => expulsarJugadorDeSala(jugador.raw)}
                          title={`Quitar a ${jugador.apodo} de la sala`}
                          className="ml-0.5 rounded-full px-1 text-[10px] font-extrabold opacity-75 hover:opacity-100 hover:bg-black/15"
                        >
                          ✕
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => abrirModalRuleta("todos")}
                className="rounded-full bg-gradient-to-r from-purple-600 via-pink-500 to-sky-500 hover:brightness-105 text-white px-3.5 py-2 text-xs sm:text-sm font-extrabold shadow-xs transition-all"
              >
                🎲 Ruleta: Todos ({juegos.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  setPestana("juegos");
                  setMostrarFormJuego(true);
                  setTimeout(() => {
                    formAgregarRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                    });
                    tituloInputRef.current?.focus();
                  }, 60);
                }}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold shadow-xs transition-all ${acentoActual.botonPrimario}`}
              >
                + Agregar Juego
              </button>

              <button
                type="button"
                disabled={refrescandoManual}
                onClick={recargarJuegosManualmente}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${superficieSub}`}
              >
                {refrescandoManual ? "Actualizando..." : "↻ Actualizar"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAvisoSala("");
                  setSalaActiva(null);
                }}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold ${superficieSub}`}
              >
                Cambiar de sala
              </button>

              <button
                type="button"
                onClick={manejarSalirAlInicio}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold opacity-80 hover:opacity-100 ${superficieSub}`}
              >
                Inicio
              </button>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 sm:gap-2 flex-wrap border-t border-slate-200/20 pt-3.5 text-xs sm:text-sm">
            {(
              [
                ["juegos", "Catálogo de Juegos", juegosJugados.length],
                ["ranking", "Ranking General", rankingOrdenado.length],
                ["estadisticas", "Estadísticas", null],
                [
                  "logros",
                  "🏆 Logros",
                  `${logrosDesbloqueadosCount}/${logrosSala.length}`,
                ],
                ["pendientes", "Juegos Pendientes", juegosPendientes.length],
                ["galeria", "Galería de Capturas", juegosConImagen.length],
              ] as Array<[PestanaActiva, string, number | string | null]>
            ).map(([idPestana, etiqueta, contador]) => {
              const activa = pestana === idPestana;
              return (
                <button
                  key={idPestana}
                  type="button"
                  onClick={() => {
                    setPestana(idPestana);
                    setJuegoSeleccionadoId(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition-all ${
                    activa
                      ? acentoActual.botonPrimario
                      : `${superficieSub} opacity-80 hover:opacity-100`
                  }`}
                >
                  <span>{etiqueta}</span>
                  {contador !== null && (
                    <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-black/15">
                      {contador}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </header>

        {pestana === "pendientes" && (
          <div
            className={`rounded-3xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${superficieCard}`}
          >
            <div>
              <h2 className="text-base sm:text-lg font-extrabold">
                ⏳ Ruleta de Juegos Pendientes
              </h2>
              <p className="text-xs opacity-75 mt-0.5">
                ¿No saben cuál de sus {juegosPendientes.length} juegos
                pendientes estrenar hoy? Hagan girar la ruleta con los colores
                de la sala.
              </p>
            </div>
            <button
              type="button"
              onClick={() => abrirModalRuleta("pendientes")}
              className="rounded-2xl bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 hover:brightness-105 text-white px-4 py-2.5 text-xs sm:text-sm font-extrabold shadow-sm shrink-0"
            >
              🎲 Girar ruleta de Pendientes ({juegosPendientes.length})
            </button>
          </div>
        )}

        {avisoSala && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-500 px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3">
            <span>{avisoSala}</span>
            <button
              type="button"
              onClick={() => setAvisoSala("")}
              className="text-xs font-extrabold underline shrink-0"
            >
              Cerrar
            </button>
          </div>
        )}

        {pestana !== "estadisticas" && pestana !== "logros" && (
          <div
            className={`rounded-2xl border shadow-xs p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 ${superficieCard}`}
          >
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por título, género, jugador u opinión..."
              className={`flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                esOscuro
                  ? "bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-400"
                  : "bg-slate-50/90 border-slate-200 text-slate-800 placeholder:text-slate-400"
              }`}
            />

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setFiltroRapido("todos")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filtroRapido === "todos"
                    ? acentoActual.botonPrimario
                    : `${superficieSub} opacity-80 hover:opacity-100`
                }`}
              >
                Todos
              </button>
              <button
                type="button"
                onClick={() => setFiltroRapido("favoritos")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filtroRapido === "favoritos"
                    ? "bg-amber-400 text-slate-900"
                    : `${superficieSub} opacity-80 hover:opacity-100`
                }`}
              >
                ★ Destacados 4★+
              </button>
              <button
                type="button"
                onClick={() => setFiltroRapido("falta_puntuar")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filtroRapido === "falta_puntuar"
                    ? "bg-rose-500 text-white"
                    : `${superficieSub} opacity-80 hover:opacity-100`
                }`}
              >
                Sin mi voto
              </button>

              <select
                value={ordenActual}
                onChange={(e) =>
                  setOrdenActual(e.target.value as CriterioOrden)
                }
                aria-label="Ordenar juegos"
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold focus:outline-none ${
                  esOscuro
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              >
                <option value="reciente">Orden: Más recientes</option>
                <option value="mayor_puntaje">Orden: Mayor puntaje</option>
                <option value="menor_puntaje">Orden: Menor puntaje</option>
                <option value="alfabetico">Orden: A – Z</option>
              </select>
            </div>
          </div>
        )}

        {mostrarFormJuego &&
          pestana !== "estadisticas" &&
          pestana !== "logros" && (
            <section
              className={`rounded-3xl border shadow-xs p-4 sm:p-6 space-y-4 ${superficieCard}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold uppercase tracking-wider opacity-85">
                  Agregar juego a &ldquo;{salaActiva.nombre}&rdquo;
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setMostrarFormJuego(false);
                    setMostrarDesplegableCategorias(false);
                  }}
                  className="text-xs font-semibold opacity-65 hover:opacity-100"
                >
                  Ocultar
                </button>
              </div>

              <div
                className={`rounded-2xl border p-3.5 space-y-2.5 ${superficieSub}`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold">
                    Buscar en el catálogo ({catalogoCompleto.length} juegos)
                  </label>
                  {busquedaCatalogo && (
                    <button
                      type="button"
                      onClick={() => setBusquedaCatalogo("")}
                      className="text-[11px] font-semibold underline"
                    >
                      Limpiar filtro
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={busquedaCatalogo}
                  onChange={(e) => setBusquedaCatalogo(e.target.value)}
                  placeholder="Escribí un juego o categoría (ej: Brookhaven, Doors, Terror, Moda)..."
                  className={`w-full rounded-xl px-3 py-2 border text-xs sm:text-sm focus:outline-none ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                />

                <div className="flex flex-wrap gap-1.5">
                  {sugerenciasCatalogo.map((juegoCat) => (
                    <button
                      key={juegoCat.id}
                      type="button"
                      onClick={() => seleccionarJuegoDelCatalogo(juegoCat)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold transition-colors ${
                        esOscuro
                          ? "bg-slate-900/90 border-slate-700 hover:bg-slate-800"
                          : "bg-white border-slate-200 hover:bg-purple-50"
                      }`}
                    >
                      <span>{juegoCat.titulo}</span>
                      <span className="text-[10px] opacity-60">
                        · {juegoCat.categoria}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <form
                ref={formAgregarRef}
                onSubmit={manejarCrearJuego}
                className="space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Título del juego
                    </label>
                    <input
                      ref={tituloInputRef}
                      type="text"
                      value={nuevoTitulo}
                      onChange={(e) => setNuevoTitulo(e.target.value)}
                      placeholder="Nombre del juego"
                      className={`w-full rounded-xl px-3 py-2 border text-sm focus:outline-none ${
                        esOscuro
                          ? "bg-slate-800 border-slate-700 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                    />
                  </div>

                  <div className="relative" ref={selectorCatNuevoRef}>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <label className="block text-xs font-semibold">
                        Categoría o género
                      </label>
                      {categoriasSeleccionadasNuevo.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setCategoriasSeleccionadasNuevo([])}
                          className="text-[11px] font-bold opacity-70 hover:opacity-100 underline"
                        >
                          Limpiar
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setMostrarDesplegableCategorias((prev) => !prev)
                      }
                      className={`w-full rounded-xl px-3 py-2 border text-sm text-left flex items-center justify-between gap-2 focus:outline-none ${
                        esOscuro
                          ? "bg-slate-800 border-slate-700 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                    >
                      <span className="truncate">
                        {categoriasSeleccionadasNuevo.length > 0
                          ? unirCategoriasConBarras(
                              categoriasSeleccionadasNuevo,
                            )
                          : "Elegí una o varias..."}
                      </span>
                      <span className="text-xs opacity-65 shrink-0">
                        {mostrarDesplegableCategorias ? "▲" : "▼"}
                      </span>
                    </button>

                    {mostrarDesplegableCategorias && (
                      <div
                        className={`absolute z-30 left-0 right-0 mt-1 rounded-2xl border p-2.5 shadow-xl space-y-2 ${
                          esOscuro
                            ? "bg-slate-900 border-slate-700 text-slate-100"
                            : "bg-white border-purple-100 text-slate-800"
                        }`}
                      >
                        <input
                          type="text"
                          value={filtroCategoriasNuevo}
                          onChange={(e) =>
                            setFiltroCategoriasNuevo(e.target.value)
                          }
                          placeholder="Filtrar categoría..."
                          className={`w-full rounded-xl px-2.5 py-1.5 border text-xs focus:outline-none ${
                            esOscuro
                              ? "bg-slate-800 border-slate-700 text-white"
                              : "bg-slate-50 border-slate-200 text-slate-800"
                          }`}
                        />

                        <div className="max-h-44 overflow-y-auto flex flex-wrap gap-1.5 pr-0.5">
                          {categoriasFiltradasNuevo.map((cat) => {
                            const activa = categoriasSeleccionadasNuevo.some(
                              (c) => claveCategoria(c) === claveCategoria(cat),
                            );
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => alternarCategoriaNuevo(cat)}
                                className={`rounded-xl px-2.5 py-1 text-xs font-bold border transition-all ${
                                  activa
                                    ? acentoActual.botonPrimario
                                    : esOscuro
                                      ? "bg-slate-800/90 border-slate-700 text-slate-200 hover:bg-slate-800"
                                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-purple-50"
                                }`}
                              >
                                {activa ? `✓ ${cat}` : cat}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-200/20">
                          <span className="text-[11px] opacity-70 truncate">
                            {categoriasSeleccionadasNuevo.length > 0
                              ? `Vista: ${unirCategoriasConBarras(categoriasSeleccionadasNuevo)}`
                              : "Sin seleccionar (usará General)"}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setMostrarDesplegableCategorias(false)
                            }
                            className="text-xs font-extrabold underline shrink-0 ml-2"
                          >
                            Listo
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Place ID de Roblox (opcional)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={placeIdConsulta}
                        onChange={(e) => setPlaceIdConsulta(e.target.value)}
                        placeholder="Ej: 4924922222 o URL"
                        className={`w-full rounded-xl px-3 py-2 border text-sm focus:outline-none ${
                          esOscuro
                            ? "bg-slate-800 border-slate-700 text-white"
                            : "bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      />
                      <button
                        type="button"
                        disabled={buscandoPortada}
                        onClick={manejarBuscarPortadaManual}
                        className={`px-2.5 py-2 rounded-xl border text-xs font-bold shrink-0 disabled:opacity-50 ${superficieSub}`}
                      >
                        {buscandoPortada ? "..." : "Portada"}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      URL de portada / imagen
                    </label>
                    <input
                      type="text"
                      value={nuevaImagenUrl}
                      onChange={(e) => setNuevaImagenUrl(e.target.value)}
                      placeholder="https://... o se completa sola"
                      className={`w-full rounded-xl px-3 py-2 border text-sm focus:outline-none ${
                        esOscuro
                          ? "bg-slate-800 border-slate-700 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                    />
                  </div>
                </div>

                {estadoPortada && (
                  <p
                    className={`text-xs font-medium rounded-xl px-3 py-1.5 border ${superficieSub}`}
                  >
                    {estadoPortada}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-[11px] opacity-70">
                      Se guarda automáticamente en el catálogo sin duplicados.
                    </span>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={nuevoEsPendiente}
                        onChange={(e) => setNuevoEsPendiente(e.target.checked)}
                        className="rounded border-slate-300"
                      />
                      Juego pendiente
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={creandoJuego || !nuevoTitulo.trim()}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-2xs transition-all disabled:opacity-50 ${acentoActual.botonPrimario}`}
                  >
                    {creandoJuego ? "Guardando..." : "Guardar juego"}
                  </button>
                </div>
              </form>
            </section>
          )}

        {pestana === "logros" ? (
          <section className="space-y-4">
            <div
              className={`rounded-3xl border shadow-xs p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${superficieCard}`}
            >
              <div>
                <p
                  className={`text-xs font-extrabold uppercase tracking-wider ${
                    esOscuro
                      ? acentoActual.textoAcentoOscuro
                      : acentoActual.textoAcentoClaro
                  }`}
                >
                  Retos e Insignias de la Sala
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
                  Progreso de &ldquo;{salaActiva.nombre}&rdquo;
                </h2>
                <p className="text-xs opacity-75 mt-1">
                  Se desbloquean automáticamente a medida que cargan juegos,
                  categorías y reseñas juntos.
                </p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-2xl sm:text-3xl font-extrabold text-amber-400">
                  {logrosDesbloqueadosCount} / {logrosSala.length}
                </p>
                <p className="text-xs opacity-70 font-semibold">
                  Insignias desbloqueadas
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {logrosSala.map((logro) => {
                return (
                  <article
                    key={logro.id}
                    className={`rounded-3xl border p-5 flex flex-col justify-between space-y-4 transition-all ${superficieCard} ${
                      logro.desbloqueado
                        ? "border-amber-400/80 shadow-md"
                        : "opacity-80"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl border ${
                            logro.desbloqueado
                              ? "bg-amber-400/20 border-amber-400"
                              : superficieSub
                          }`}
                        >
                          {logro.icono}
                        </span>
                        <span
                          className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                            logro.desbloqueado
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                              : `${superficieSub} opacity-75`
                          }`}
                        >
                          {logro.desbloqueado ? "✓ Completado" : "En progreso"}
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold">
                        {logro.titulo}
                      </h3>
                      <p className="text-xs opacity-75 leading-relaxed">
                        {logro.descripcion}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>Progreso</span>
                        <span>
                          {logro.actualClamped} / {logro.meta}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-400/20 overflow-hidden">
                        <div
                          style={{ width: `${logro.porcentaje}%` }}
                          className={`h-full rounded-full transition-all ${
                            logro.desbloqueado
                              ? "bg-gradient-to-r from-amber-400 to-emerald-400"
                              : "bg-gradient-to-r from-purple-500 to-pink-500"
                          }`}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : pestana === "estadisticas" ? (
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              className={`rounded-3xl border shadow-xs p-5 ${superficieCard}`}
            >
              <p className="text-xs font-bold opacity-60 uppercase">
                Juegos jugados
              </p>
              <p className="text-3xl font-extrabold mt-1">
                {estadisticas.totalJugados}
              </p>
              <p className="text-xs opacity-70 mt-1">
                Pendientes: {estadisticas.totalPendientes} · Total:{" "}
                {estadisticas.totalRegistrados}
              </p>
            </div>

            <div
              className={`rounded-3xl border shadow-xs p-5 ${superficieCard}`}
            >
              <p className="text-xs font-bold opacity-60 uppercase">
                Promedio grupal
              </p>
              <p className="text-3xl font-extrabold text-amber-400 mt-1">
                {estadisticas.promedioGeneral !== null
                  ? `★ ${estadisticas.promedioGeneral} / 5`
                  : "Sin puntajes"}
              </p>
            </div>

            <div
              className={`rounded-3xl border shadow-xs p-5 ${superficieCard}`}
            >
              <p className="text-xs font-bold opacity-60 uppercase">
                Promedio por jugador
              </p>
              {estadisticas.promediosPorJugador.length === 0 ? (
                <p className="text-xs opacity-70 mt-2">
                  Todavía no hay votos cargados.
                </p>
              ) : (
                <div className="space-y-1.5 mt-2">
                  {estadisticas.promediosPorJugador.map((p) => (
                    <div
                      key={p.jugador}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="font-bold">
                        <span>{p.simbolo}</span> {p.jugador}{" "}
                        <span className="opacity-60 font-normal">
                          ({p.votos})
                        </span>
                      </span>
                      <span className="font-extrabold text-amber-400">
                        ★ {p.promedio}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        ) : cargandoLista ? (
          <div
            className={`rounded-3xl border p-10 text-center text-sm ${superficieCard}`}
          >
            Cargando juegos de la sala...
          </div>
        ) : listaParaMostrar.length === 0 ? (
          <div
            className={`rounded-3xl border border-dashed p-10 text-center text-sm ${superficieCard}`}
          >
            No hay juegos que coincidan con esta vista o filtro.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section
              className={
                juegoDetalleActivo
                  ? "lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
                  : "lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5"
              }
            >
              {listaParaMostrar.map((item, indice) => {
                const promedio = calcularPromedioGrupal(item.calificaciones);
                const votos = Object.values(item.calificaciones).filter(
                  (c) => c.puntaje > 0 || c.opinion.trim().length > 0,
                );
                const seleccionado = juegoSeleccionadoId === item.id;
                const imagenTarjeta = normalizarUrlSegura(item.imagenUrl);
                const urlRobloxTarjeta = construirUrlRoblox(item.placeId);
                const etiquetaGeneroTarjeta = unirCategoriasConBarras(
                  separarCategorias(item.genero),
                );

                return (
                  <article
                    key={item.id}
                    onClick={() => {
                      const miCal = item.calificaciones[nombreUsuarioActual];
                      setPuntajeMioDraft((prev) => ({
                        ...prev,
                        [item.id]: miCal?.puntaje ?? 0,
                      }));
                      setOpinionMiaDraft((prev) => ({
                        ...prev,
                        [item.id]: miCal?.opinion ?? "",
                      }));
                      setImagenesEdicionDraft((prev) => ({
                        ...prev,
                        [item.id]: item.imagenUrl,
                      }));
                      setGenerosEdicionDraft((prev) => ({
                        ...prev,
                        [item.id]: item.genero,
                      }));
                      setPlaceIdsEdicionDraft((prev) => ({
                        ...prev,
                        [item.id]: item.placeId,
                      }));
                      setMostrarDesplegableCategoriasEditar(false);
                      setJuegoSeleccionadoId(seleccionado ? null : item.id);
                    }}
                    className={`rounded-3xl border shadow-xs hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col ${superficieCard} ${
                      seleccionado ? acentoActual.bordeActivo : ""
                    }`}
                  >
                    <div className="relative h-44 w-full bg-slate-800/30 overflow-hidden">
                      {imagenTarjeta ? (
                        <img
                          src={imagenTarjeta}
                          alt={item.titulo}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs opacity-60">
                          Sin portada
                        </div>
                      )}

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {pestana === "ranking" && (
                            <span
                              className={`rounded-full text-xs font-extrabold px-2.5 py-0.5 ${acentoActual.botonPrimario}`}
                            >
                              #{indice + 1}
                            </span>
                          )}
                          {etiquetaGeneroTarjeta && (
                            <span
                              className={`rounded-full px-3 py-0.5 text-xs font-semibold backdrop-blur ${
                                esOscuro
                                  ? "bg-slate-900/85 text-slate-200"
                                  : "bg-white/95 text-slate-700"
                              }`}
                            >
                              {etiquetaGeneroTarjeta}
                            </span>
                          )}
                        </div>

                        {urlRobloxTarjeta && (
                          <a
                            href={urlRobloxTarjeta}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title="Abrir experiencia en Roblox"
                            className="rounded-full px-2.5 py-1 text-[11px] font-extrabold bg-emerald-600/95 hover:bg-emerald-500 text-white shadow-xs shrink-0"
                          >
                            ▶ Jugar
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <h3 className="text-base font-extrabold line-clamp-1">
                          {item.titulo}
                        </h3>

                        {votos.length > 0 ? (
                          <div className="space-y-1">
                            {votos.map((cal) => (
                              <div
                                key={cal.jugador}
                                className="flex items-center justify-between text-xs"
                              >
                                <span className="font-semibold truncate">
                                  <span>{cal.simbolo}</span> {cal.jugador}
                                </span>
                                <span className="font-bold text-amber-400 shrink-0">
                                  {cal.puntaje > 0
                                    ? `★ ${cal.puntaje.toFixed(1)}`
                                    : "—"}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs opacity-55 italic">
                            Tocá para puntuar y opinar
                          </p>
                        )}
                      </div>

                      <div
                        className={`rounded-2xl border px-3 py-2 text-center text-xs font-extrabold ${superficieSub}`}
                      >
                        ★{" "}
                        {promedio !== null
                          ? `${promedio} Promedio`
                          : "Sin puntaje"}
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            {juegoDetalleActivo && (
              <aside
                className={`lg:col-span-4 rounded-3xl border shadow-lg p-5 space-y-4 lg:sticky lg:top-5 ${superficieCard}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider opacity-70">
                    Detalle y puntuación
                  </span>
                  <button
                    type="button"
                    onClick={() => setJuegoSeleccionadoId(null)}
                    className="rounded-xl px-2.5 py-1 text-xs font-bold border border-slate-300/30 opacity-75 hover:opacity-100"
                  >
                    ✕
                  </button>
                </div>

                {normalizarUrlSegura(juegoDetalleActivo.imagenUrl) && (
                  <img
                    src={normalizarUrlSegura(juegoDetalleActivo.imagenUrl)}
                    alt={juegoDetalleActivo.titulo}
                    className="w-full h-44 object-cover rounded-2xl"
                  />
                )}

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-xl font-extrabold">
                      {juegoDetalleActivo.titulo}
                    </h3>
                    {juegoDetalleActivo.genero && (
                      <span
                        className={`inline-block mt-1 rounded-full px-3 py-0.5 text-xs font-semibold border ${superficieSub}`}
                      >
                        {unirCategoriasConBarras(
                          separarCategorias(juegoDetalleActivo.genero),
                        )}
                      </span>
                    )}
                  </div>

                  {urlRobloxDetalle && (
                    <a
                      href={urlRobloxDetalle}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 text-xs font-extrabold shadow-xs shrink-0"
                    >
                      ▶ Abrir en Roblox
                    </a>
                  )}
                </div>

                {Object.values(juegoDetalleActivo.calificaciones).some(
                  (c) => c.opinion.trim().length > 0,
                ) && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold opacity-75">
                      Opiniones en la sala
                    </p>
                    {Object.values(juegoDetalleActivo.calificaciones)
                      .filter((c) => c.opinion.trim().length > 0)
                      .map((c) => (
                        <div
                          key={c.jugador}
                          className={`rounded-2xl border p-3 text-xs space-y-1 ${superficieSub}`}
                        >
                          <div className="flex items-center justify-between font-bold">
                            <span>
                              {c.simbolo} {c.jugador}
                            </span>
                            <span className="text-amber-400">
                              ★ {c.puntaje || "—"}
                            </span>
                          </div>
                          <p className="leading-relaxed opacity-90">
                            {c.opinion}
                          </p>
                        </div>
                      ))}
                  </div>
                )}

                <div
                  className={`rounded-2xl border p-3.5 space-y-3 ${superficieSub}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">
                      Tu calificación ({nombreUsuarioActual})
                    </span>
                  </div>

                  <SelectorEstrellas
                    valor={
                      puntajeMioDraft[juegoDetalleActivo.id] ??
                      juegoDetalleActivo.calificaciones[nombreUsuarioActual]
                        ?.puntaje ??
                      0
                    }
                    onChange={(val) =>
                      setPuntajeMioDraft((prev) => ({
                        ...prev,
                        [juegoDetalleActivo.id]: val,
                      }))
                    }
                  />

                  <div>
                    <label className="block text-[11px] font-semibold mb-1">
                      Tu opinión personal
                    </label>
                    <textarea
                      rows={2}
                      value={
                        opinionMiaDraft[juegoDetalleActivo.id] ??
                        juegoDetalleActivo.calificaciones[nombreUsuarioActual]
                          ?.opinion ??
                        ""
                      }
                      onChange={(e) =>
                        setOpinionMiaDraft((prev) => ({
                          ...prev,
                          [juegoDetalleActivo.id]: e.target.value,
                        }))
                      }
                      placeholder="Escribí un recuerdo o reseña..."
                      className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${
                        esOscuro
                          ? "bg-slate-900 border-slate-700 text-white"
                          : "bg-white border-slate-200 text-slate-800"
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="relative" ref={selectorCatEditarRef}>
                      <label className="block text-[11px] font-semibold mb-1">
                        Categoría / género
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setMostrarDesplegableCategoriasEditar((prev) => !prev)
                        }
                        className={`w-full rounded-xl border px-2.5 py-1.5 text-xs text-left flex items-center justify-between gap-1.5 ${
                          esOscuro
                            ? "bg-slate-900 border-slate-700 text-white"
                            : "bg-white border-slate-200 text-slate-800"
                        }`}
                      >
                        <span className="truncate">
                          {categoriasSeleccionadasEditarDetalle.length > 0
                            ? unirCategoriasConBarras(
                                categoriasSeleccionadasEditarDetalle,
                              )
                            : "Elegir categorías..."}
                        </span>
                        <span className="text-[10px] opacity-65 shrink-0">
                          {mostrarDesplegableCategoriasEditar ? "▲" : "▼"}
                        </span>
                      </button>

                      {mostrarDesplegableCategoriasEditar && (
                        <div
                          className={`absolute z-30 left-0 right-0 mt-1 rounded-2xl border p-2 shadow-xl space-y-2 ${
                            esOscuro
                              ? "bg-slate-900 border-slate-700 text-slate-100"
                              : "bg-white border-purple-100 text-slate-800"
                          }`}
                        >
                          <input
                            type="text"
                            value={filtroCategoriasEditar}
                            onChange={(e) =>
                              setFiltroCategoriasEditar(e.target.value)
                            }
                            placeholder="Filtrar..."
                            className={`w-full rounded-lg px-2 py-1 border text-[11px] focus:outline-none ${
                              esOscuro
                                ? "bg-slate-800 border-slate-700 text-white"
                                : "bg-slate-50 border-slate-200 text-slate-800"
                            }`}
                          />

                          <div className="max-h-36 overflow-y-auto flex flex-wrap gap-1">
                            {categoriasFiltradasEditar.map((cat) => {
                              const activa =
                                categoriasSeleccionadasEditarDetalle.some(
                                  (c) =>
                                    claveCategoria(c) === claveCategoria(cat),
                                );
                              return (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() =>
                                    alternarCategoriaEditar(
                                      juegoDetalleActivo.id,
                                      cat,
                                    )
                                  }
                                  className={`rounded-lg px-2 py-0.5 text-[11px] font-bold border transition-all ${
                                    activa
                                      ? acentoActual.botonPrimario
                                      : esOscuro
                                        ? "bg-slate-800 border-slate-700 text-slate-200"
                                        : "bg-slate-50 border-slate-200 text-slate-700"
                                  }`}
                                >
                                  {activa ? `✓ ${cat}` : cat}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex justify-end pt-1 border-t border-slate-200/20">
                            <button
                              type="button"
                              onClick={() =>
                                setMostrarDesplegableCategoriasEditar(false)
                              }
                              className="text-[11px] font-extrabold underline"
                            >
                              Listo
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        Place ID de Roblox
                      </label>
                      <input
                        type="text"
                        value={
                          placeIdsEdicionDraft[juegoDetalleActivo.id] ??
                          juegoDetalleActivo.placeId
                        }
                        onChange={(e) =>
                          setPlaceIdsEdicionDraft((prev) => ({
                            ...prev,
                            [juegoDetalleActivo.id]: e.target.value,
                          }))
                        }
                        placeholder="Ej: 77900175935766"
                        className={`w-full rounded-xl border px-2.5 py-1.5 text-xs ${
                          esOscuro
                            ? "bg-slate-900 border-slate-700 text-white"
                            : "bg-white border-slate-200 text-slate-800"
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold mb-1">
                      URL de portada
                    </label>
                    <input
                      type="text"
                      value={
                        imagenesEdicionDraft[juegoDetalleActivo.id] ??
                        juegoDetalleActivo.imagenUrl
                      }
                      onChange={(e) =>
                        setImagenesEdicionDraft((prev) => ({
                          ...prev,
                          [juegoDetalleActivo.id]: e.target.value,
                        }))
                      }
                      placeholder="https://..."
                      className={`w-full rounded-xl border px-2.5 py-1.5 text-xs ${
                        esOscuro
                          ? "bg-slate-900 border-slate-700 text-white"
                          : "bg-white border-slate-200 text-slate-800"
                      }`}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => alternarPendiente(juegoDetalleActivo)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold ${superficieSub}`}
                    >
                      {juegoDetalleActivo.pendiente
                        ? "A jugados"
                        : "A pendientes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => eliminarJuego(juegoDetalleActivo.id)}
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500 px-3 py-2 text-xs font-semibold hover:bg-rose-500/20"
                    >
                      Eliminar
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={guardandoId === juegoDetalleActivo.id}
                    onClick={() => guardarCambiosJuego(juegoDetalleActivo)}
                    className={`rounded-xl px-4 py-2 text-xs font-bold shadow-xs disabled:opacity-50 ${acentoActual.botonPrimario}`}
                  >
                    {guardandoId === juegoDetalleActivo.id
                      ? "Guardando..."
                      : "Guardar cambios"}
                  </button>
                </div>
              </aside>
            )}
          </div>
        )}

        <section
          className={`rounded-3xl border shadow-xs p-4 sm:p-5 space-y-3 ${superficieCard}`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider opacity-75">
              Actividad reciente de la sala
            </h2>
            <span className="text-[11px] opacity-60">
              Últimos {salaActiva.actividadReciente.length} movimientos
            </span>
          </div>

          {salaActiva.actividadReciente.length === 0 ? (
            <p className="text-xs opacity-65">
              Todavía no hay movimientos registrados en esta sala.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {salaActiva.actividadReciente.map((ev) => (
                <li
                  key={ev.id}
                  className={`rounded-2xl border px-3.5 py-2 text-xs flex items-center justify-between gap-3 ${superficieSub}`}
                >
                  <span className="truncate">
                    <span>{ev.simbolo}</span>{" "}
                    <strong className="font-bold">{ev.actor}</strong>{" "}
                    <span className="opacity-90">{ev.texto}</span>
                  </span>
                  {ev.hora && (
                    <span className="text-[11px] font-mono opacity-60 shrink-0">
                      {ev.hora}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
