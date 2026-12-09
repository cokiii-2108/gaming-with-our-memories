"use client";

import { type JuegoRoblox } from "@/types/gwom";
import { normalizarUrlSegura } from "@/lib/gwomHelpers";
import { calcularPromedioGrupal, construirUrlRoblox } from "@/lib/juegosSync";
import { type EstilosColorAcento } from "@/components/AvatarJugador";

interface VistaGaleriaProps {
  lista: JuegoRoblox[];
  hayDetalleActivo: boolean;
  juegoSeleccionadoId: string | null;
  esOscuro: boolean;
  acentoActual: EstilosColorAcento;
  superficieCard: string;
  superficieSub: string;
  onSeleccionarJuego: (item: JuegoRoblox) => void;
}

/**
 * Galería visual de capturas/portadas de juegos con promedio en portada y botón jugar inferior.
 */
export function VistaGaleria({
  lista,
  hayDetalleActivo,
  juegoSeleccionadoId,
  esOscuro,
  acentoActual,
  superficieCard,
  superficieSub,
  onSeleccionarJuego,
}: VistaGaleriaProps) {
  return (
    <section
      className={
        hayDetalleActivo
          ? "lg:col-span-8 space-y-5"
          : "lg:col-span-12 space-y-5"
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
        <p className="text-xs font-extrabold uppercase tracking-wider opacity-75">
          🖼️ {lista.length}{" "}
          {lista.length === 1 ? "captura guardada" : "capturas guardadas"}
        </p>
        <p className="text-xs opacity-65">
          Hacé clic en una portada para ver reseñas o editar su imagen
        </p>
      </div>

      <div
        className={
          hayDetalleActivo
            ? "grid grid-cols-1 sm:grid-cols-2 gap-4"
            : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        }
      >
        {lista.map((item) => {
          const promedio = calcularPromedioGrupal(item.calificaciones);
          const seleccionado = juegoSeleccionadoId === item.id;
          const imagenTarjeta = normalizarUrlSegura(item.imagenUrl);
          const urlRobloxTarjeta = construirUrlRoblox(item.placeId);

          return (
            <article
              key={item.id}
              onClick={() => onSeleccionarJuego(item)}
              className={`group rounded-3xl border shadow-xs hover:shadow-lg transition-all cursor-pointer overflow-hidden flex flex-col ${superficieCard} ${
                seleccionado ? acentoActual.bordeActivo : ""
              }`}
            >
              <div className="relative aspect-video w-full bg-slate-900/30 overflow-hidden">
                {imagenTarjeta ? (
                  <img
                    src={imagenTarjeta}
                    alt={item.titulo}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs opacity-60">
                    Sin portada
                  </div>
                )}

                <div className="absolute top-3 right-3 flex items-center justify-end">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-extrabold backdrop-blur shadow-xs ${
                      esOscuro
                        ? "bg-slate-900/85 text-amber-300 border border-slate-700/70"
                        : "bg-white/95 text-amber-600 border border-amber-200/80"
                    }`}
                  >
                    ★ {promedio !== null ? `${promedio} / 5` : "Sin puntaje"}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold truncate">
                    {item.titulo}
                  </h3>
                  <span className="text-[11px] font-bold opacity-65 shrink-0">
                    {item.pendiente ? "⏳ Pendiente" : "✓ Jugado"}
                  </span>
                </div>

                {urlRobloxTarjeta ? (
                  <a
                    href={urlRobloxTarjeta}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    title="Abrir experiencia en Roblox"
                    className="block w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 text-center text-xs font-extrabold shadow-xs transition-colors"
                  >
                    ▶ Jugar
                  </a>
                ) : (
                  <span
                    className={`block w-full rounded-2xl border px-3 py-2 text-center text-xs font-semibold opacity-70 ${superficieSub}`}
                  >
                    Tocá para ver detalle
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
