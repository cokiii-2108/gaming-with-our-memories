"use client";

import { type JuegoRoblox } from "@/types/gwom";
import { normalizarUrlSegura } from "@/lib/gwomHelpers";
import { calcularPromedioGrupal, construirUrlRoblox } from "@/lib/juegosSync";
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

function obtenerEstilosPodio(indice: number, esOscuro: boolean) {
  if (indice === 0) {
    return {
      puestoTexto: "1.º",
      medalla: "🥇 1.º",
      bordePodio: esOscuro
        ? "border-amber-400/80 ring-1 ring-amber-400/30 shadow-lg"
        : "border-amber-400 ring-1 ring-amber-300/60 shadow-lg",
      elevacionDesktop: "md:-translate-y-1.5",
      badgePuesto: "bg-amber-400 text-slate-950 font-black",
      alturaPortada: "h-48",
    };
  }

  if (indice === 1) {
    return {
      puestoTexto: "2.º",
      medalla: "🥈 2.º",
      bordePodio: esOscuro
        ? "border-slate-300/45 shadow-md"
        : "border-slate-400/60 shadow-md",
      elevacionDesktop: "md:translate-y-0.5",
      badgePuesto: esOscuro
        ? "bg-slate-200 text-slate-900 font-extrabold"
        : "bg-slate-700 text-white font-extrabold",
      alturaPortada: "h-44",
    };
  }

  return {
    puestoTexto: "3.º",
    medalla: "🥉 3.º",
    bordePodio: esOscuro
      ? "border-orange-400/45 shadow-sm"
      : "border-orange-300/80 shadow-sm",
    elevacionDesktop: "md:translate-y-1",
    badgePuesto: "bg-orange-500 text-white font-extrabold",
    alturaPortada: "h-44",
  };
}

/**
 * Vista de Ranking General: Podio Top 3 (1.º, 2.º y 3.º) y lista general desde el 4.º puesto.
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
          ? "lg:col-span-8 space-y-6"
          : "lg:col-span-12 space-y-6"
      }
    >
      {/* Podio Top 3 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span
            className={`text-xs font-extrabold uppercase tracking-wider ${
              esOscuro ? "text-amber-300/90" : "text-amber-700"
            }`}
          >
            Podio de la sala
          </span>
          <span className="text-xs opacity-65">Top 3</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          {lista.slice(0, 3).map((item, indice) => {
            const promedio = calcularPromedioGrupal(item.calificaciones);
            const seleccionado = juegoSeleccionadoId === item.id;
            const imagenTarjeta = normalizarUrlSegura(item.imagenUrl);
            const urlRobloxTarjeta = construirUrlRoblox(item.placeId);
            const estiloPodio = obtenerEstilosPodio(indice, esOscuro);

            return (
              <article
                key={item.id}
                onClick={() => onSeleccionarJuego(item)}
                className={`rounded-3xl border transition-all cursor-pointer overflow-hidden flex flex-col ${superficieCard} ${estiloPodio.bordePodio} ${estiloPodio.elevacionDesktop} ${
                  seleccionado ? acentoActual.bordeActivo : ""
                }`}
              >
                <div
                  className={`relative w-full bg-slate-800/30 overflow-hidden ${estiloPodio.alturaPortada}`}
                >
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
                      className={`rounded-full text-xs px-3 py-1 shadow-xs ${estiloPodio.badgePuesto}`}
                    >
                      {estiloPodio.medalla}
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
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wide opacity-60">
                      Puesto {estiloPodio.puestoTexto}
                    </span>
                    <h3 className="text-base font-extrabold line-clamp-1">
                      {item.titulo}
                    </h3>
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
      </div>

      {/* Resto del ranking desde el 4.º puesto (sin formato de podio) */}
      {lista.length > 3 && (
        <div className="space-y-2.5 pt-1">
          <div className="px-1">
            <span className="text-xs font-bold uppercase tracking-wider opacity-65">
              Resto del ranking
            </span>
          </div>

          {lista.slice(3).map((item, offsetIdx) => {
            const puestoNumero = offsetIdx + 4;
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
                    className={`w-12 h-9 rounded-xl border flex items-center justify-center text-xs font-extrabold ${superficieSub}`}
                  >
                    {puestoNumero}.º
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
