"use client";

import { type ColorAcentoId } from "@/types/gwom";
import { normalizarUrlSegura, obtenerIniciales } from "@/lib/gwomHelpers";

export interface EstilosColorAcento {
  etiqueta: string;
  swatch: string;
  botonPrimario: string;
  textoAcentoClaro: string;
  textoAcentoOscuro: string;
  pillClaro: string;
  pillOscuro: string;
  bordeActivo: string;
}

interface AvatarJugadorProps {
  nombre: string;
  avatarUrl?: string;
  simbolo: string;
  color: ColorAcentoId;
  estilosColor: EstilosColorAcento;
  oscuro: boolean;
  tamano?: "sm" | "md" | "lg";
}

export function AvatarJugador({
  nombre,
  avatarUrl,
  simbolo,
  color,
  estilosColor,
  oscuro,
  tamano = "sm",
}: AvatarJugadorProps) {
  const dim =
    tamano === "lg"
      ? "w-14 h-14 text-base"
      : tamano === "md"
        ? "w-9 h-9 text-xs"
        : "w-7 h-7 text-[11px]";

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
      title={`${simbolo} ${nombre} [${color}]`}
      className={`${dim} rounded-full flex items-center justify-center font-extrabold border shrink-0 ${
        oscuro ? estilosColor.pillOscuro : estilosColor.pillClaro
      }`}
    >
      <span>{obtenerIniciales(nombre)}</span>
    </div>
  );
}
