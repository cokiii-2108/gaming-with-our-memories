"use client";

import { type JuegoRoblox } from "@/types/gwom";
import { normalizarUrlSegura } from "@/lib/gwomHelpers";
import {
  calcularPromedioGrupal,
  construirUrlRoblox,
} from "@/lib/juegosSync";
import { type EstilosColorAcento } from "@/components/AvatarJugador";

interface VistaRankingProps {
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
 * Vista de Ranking General: Podio Top 3 en grilla de escritorio y filas ordenadas desde #4.
 */
export function VistaRanking({
  lista,
  hayDetalleActivo,
  juegoSeleccionadoId,
  esOscuro,
  acentoActual,
  superficieCard,
  superficieSub,
  onSeleccionarJuego,
}: VistaRankingProps) {
  return (
    <section
      className={
        hayDetalleActivo
          ? "lg:col-span-8 space-y-5"
          : "lg:col-span-12 space-y-5"
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {lista.slice(0, 3).map((item, indice) => {
          const promedio = calcularPromedioGrupal(item.calificaciones);
          const seleccionado = juegoSeleccionadoId === item.id;
          const imagenTarjeta = normalizarUrlSegura(item.imagenUrl);
          const urlRobloxTarjeta = construirUrlRoblox(item.placeId);
          const medalla =
            indice === 0 ? "🥇 #1" : indice === 1 ? "🥈 #2" : "🥉 #3";

          return (
            <article
              key={item.id}
              onClick={() => onSeleccionarJuego(item)}
              className={`rounded-3xl border shadow-xs hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col ${superficieCard} ${
                indice === 0 ? "border-amber-400/80 shadow-md" : ""
              } ${seleccionado ? acentoActual.bordeActivo : ""}`}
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
                  <span
                    className={`rounded-full text-xs font-extrabold px-2.5 py-1 shadow-xs ${
                      indice === 0
                        ? "bg-amber-400 text-slate-950"
                        : acentoActual.botonPrimario
                    }`}
                  >
                    {medalla}
                  </span>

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
                <h3 className="text-base font-extrabold line-clamp-1">
                  {item.titulo}
                </h3>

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

      {lista.length > 3 && (
        <div className="space-y-2.5">
          {lista.slice(3).map((item, offsetIdx) => {
            const indice = offsetIdx + 3;
            const promedio = calcularPromedioGrupal(item.calificaciones);
            const seleccionado = juegoSeleccionadoId === item.id;
            const imagenTarjeta = normalizarUrlSegura(item.imagenUrl);
            const urlRobloxTarjeta = construirUrlRoblox(item.placeId);

            return (
              <article
                key={item.id}
                onClick={() => onSeleccionarJuego(item)}
                className={`rounded-2xl border p-3.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4 cursor-pointer transition-all hover:shadow-md ${superficieCard} ${
                  seleccionado ? acentoActual.bordeActivo : ""
                }`}
              >
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`w-11 h-9 rounded-xl border flex items-center justify-center text-xs font-extrabold ${superficieSub}`}
                  >
                    #{indice + 1}
                  </span>

                  {imagenTarjeta ? (
                    <img
                      src={imagenTarjeta}
                      alt={item.titulo}
                      className="w-24 h-14 rounded-xl object-cover shrink-0"
                    />
                  ) : (
                    <div
                      className={`w-24 h-14 rounded-xl border flex items-center justify-center text-[11px] opacity-60 shrink-0 ${superficieSub}`}
                    >
                      Sin portada
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold truncate">
                    {item.titulo}
                  </h3>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 justify-between sm:justify-end">
                  <span
                    className={`rounded-xl border px-3.5 py-1.5 text-xs font-extrabold text-amber-400 ${superficieSub}`}
                  >
                    ★ {promedio !== null ? `${promedio} / 5` : "Sin puntaje"}
                  </span>

                  {urlRobloxTarjeta ? (
                    <a
                      href={urlRobloxTarjeta}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      title="Abrir experiencia en Roblox"
                      className="rounded-xl px-3.5 py-1.5 text-xs font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs"
                    >
                      ▶ Jugar
                    </a>
                  ) : (
                    <span
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold opacity-70 ${superficieSub}`}
                    >
                      Ver detalle
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
