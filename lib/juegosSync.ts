import { type CalificacionJugador } from "@/types/gwom";
import { normalizarColor } from "@/lib/gwomHelpers";

export function normalizarClaveJuego(titulo: string): string {
  return titulo
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function normalizarPlaceId(raw: string): string {
  const limpio = raw.trim();
  if (/^\d+$/.test(limpio)) return limpio;
  const matchUrl = limpio.match(/roblox\.com\/(?:[a-z]{2}\/)?games\/(\d+)/i);
  return matchUrl ? matchUrl[1] : "";
}

export function construirUrlRoblox(placeId: string): string {
  const idValido = normalizarPlaceId(placeId);
  return idValido ? `https://www.roblox.com/games/${idValido}` : "";
}

export function calcularPromedioGrupal(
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

export function extraerCalificacionesDesdeDoc(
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
