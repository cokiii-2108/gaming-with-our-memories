import {
  type ColorAcentoId,
  type EventoSala,
  type IconoJugadorId,
  type ModoTema,
  type PerfilJugador,
  type PreferenciasVisuales,
  type TamanoFuente,
  ICONOS_JUGADOR,
  PREFS_POR_DEFECTO,
} from "@/types/gwom";

export function normalizarEmail(email?: string | null): string {
  return (email ?? "").trim().toLowerCase();
}

export function idSeguroDocumento(emailKey: string): string {
  return encodeURIComponent(emailKey);
}

export function normalizarColor(valor: unknown): ColorAcentoId {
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

export function normalizarIcono(valor: unknown): IconoJugadorId {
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

export function normalizarTema(valor: unknown): ModoTema {
  return valor === "oscuro" ? "oscuro" : "claro";
}

export function normalizarTamanoFuente(valor: unknown): TamanoFuente {
  if (valor === "pequena" || valor === "normal" || valor === "grande") {
    return valor;
  }
  return "normal";
}

export function normalizarPreferencias(raw: unknown): PreferenciasVisuales {
  if (!raw || typeof raw !== "object") return { ...PREFS_POR_DEFECTO };
  const obj = raw as Record<string, unknown>;
  return {
    colorPrincipal: normalizarColor(obj.colorPrincipal),
    tema: normalizarTema(obj.tema),
    tamanoFuente: normalizarTamanoFuente(obj.tamanoFuente),
  };
}

export function normalizarActividad(raw: unknown): EventoSala[] {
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

export function obtenerHoraActual(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function obtenerSimboloIcono(icono: IconoJugadorId): string {
  return ICONOS_JUGADOR.find((i) => i.id === icono)?.simbolo ?? "★";
}

export function obtenerIniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "GW";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0] ?? ""}${partes[1][0] ?? ""}`.toUpperCase();
}

export function normalizarUrlSegura(urlRaw: string): string {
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

export function formatearEtiquetaConectado(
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

export function parsearEtiquetaConectado(raw: string): {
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

export function sincronizarListaConectados(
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

export function generarContrasenaAleatoria(longitud = 8): string {
  const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let resultado = "";
  for (let i = 0; i < longitud; i++) {
    const indice = Math.floor(Math.random() * caracteres.length);
    resultado += caracteres[indice];
  }
  return resultado;
}

export function calcularCoordenadasSectorSVG(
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
