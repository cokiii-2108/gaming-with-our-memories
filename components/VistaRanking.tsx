"use client";

import { useState } from "react";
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

interface ConfigPuestoPodio {
  indiceLista: number; // 0 = 1ro, 1 = 2do, 2 = 3ro
  puestoNumero: 1 | 2 | 3;
  etiquetaPuesto: string;
  medalla: string;
  ordenVisualDesktop: string;
  alturaEscalera: string;
  bordeCard: string;
  badgePuesto: string;
  bloqueEscalera: string;
  textoEscalera: string;
  hazLuz: string;
  coloresSerpentina: string[];
}

const PARTICULAS_PODIO = [
  { left: "10%", delay: "0s", dur: "2.4s", tipo: "✦" },
  { left: "22%", delay: "0.25s", dur: "2.8s", tipo: "🎗️" },
  { left: "36%", delay: "0.1s", dur: "2.2s", tipo: "★" },
  { left: "50%", delay: "0.35s", dur: "2.6s", tipo: "✨" },
  { left: "64%", delay: "0.15s", dur: "2.5s", tipo: "★" },
  { left: "78%", delay: "0.3s", dur: "2.7s", tipo: "✦" },
  { left: "88%", delay: "0.05s", dur: "2.3s", tipo: "✨" },
];

function obtenerConfigPuesto(
  puestoNumero: 1 | 2 | 3,
  esOscuro: boolean,
): ConfigPuestoPodio {
  if (puestoNumero === 1) {
    return {
      indiceLista: 0,
      puestoNumero: 1,
      etiquetaPuesto: "1.º Lugar · Oro",
      medalla: "🥇 1.º",
      ordenVisualDesktop: "order-1 md:order-2",
      alturaEscalera: "h-24 sm:h-28",
      bordeCard: esOscuro
        ? "border-amber-400 ring-2 ring-amber-400/40 shadow-[0_0_35px_rgba(251,191,36,0.28)]"
        : "border-amber-400 ring-2 ring-amber-300/70 shadow-[0_0_30px_rgba(245,158,11,0.25)]",
      badgePuesto:
        "bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-slate-950 font-black",
      bloqueEscalera: esOscuro
        ? "bg-gradient-to-b from-amber-400/35 via-amber-500/20 to-slate-900/90 border-amber-400/70"
        : "bg-gradient-to-b from-amber-200 via-amber-100 to-white border-amber-400",
      textoEscalera: esOscuro ? "text-amber-300" : "text-amber-600",
      hazLuz:
        "bg-[radial-gradient(ellipse_at_top,rgba(253,224,71,0.42),transparent_72%)]",
      coloresSerpentina: ["#facc15", "#f59e0b", "#fef08a", "#fbbf24"],
    };
  }

  if (puestoNumero === 2) {
    return {
      indiceLista: 1,
      puestoNumero: 2,
      etiquetaPuesto: "2.º Lugar · Plata",
      medalla: "🥈 2.º",
      ordenVisualDesktop: "order-2 md:order-1",
      alturaEscalera: "h-18 sm:h-20",
      bordeCard: esOscuro
        ? "border-slate-300/80 ring-2 ring-slate-300/30 shadow-[0_0_28px_rgba(226,232,240,0.22)]"
        : "border-slate-400 ring-2 ring-slate-300/60 shadow-[0_0_24px_rgba(148,163,184,0.25)]",
      badgePuesto:
        "bg-gradient-to-r from-slate-200 via-white to-slate-300 text-slate-900 font-black",
      bloqueEscalera: esOscuro
        ? "bg-gradient-to-b from-slate-300/30 via-slate-400/15 to-slate-900/90 border-slate-300/60"
        : "bg-gradient-to-b from-slate-200 via-slate-100 to-white border-slate-400",
      textoEscalera: esOscuro ? "text-slate-200" : "text-slate-700",
      hazLuz:
        "bg-[radial-gradient(ellipse_at_top,rgba(226,232,240,0.38),transparent_72%)]",
      coloresSerpentina: ["#e2e8f0", "#cbd5e1", "#f8fafc", "#94a3b8"],
    };
  }

  return {
    indiceLista: 2,
    puestoNumero: 3,
    etiquetaPuesto: "3.º Lugar · Bronce",
    medalla: "🥉 3.º",
    ordenVisualDesktop: "order-3 md:order-3",
    alturaEscalera: "h-14 sm:h-15",
    bordeCard: esOscuro
      ? "border-orange-400/80 ring-2 ring-orange-400/30 shadow-[0_0_26px_rgba(251,146,60,0.24)]"
      : "border-orange-400 ring-2 ring-orange-300/60 shadow-[0_0_22px_rgba(234,88,12,0.2)]",
    badgePuesto:
      "bg-gradient-to-r from-amber-600 via-orange-500 to-amber-700 text-white font-black",
    bloqueEscalera: esOscuro
      ? "bg-gradient-to-b from-orange-500/30 via-amber-700/20 to-slate-900/90 border-orange-400/60"
      : "bg-gradient-to-b from-orange-200 via-amber-100 to-white border-orange-400",
    textoEscalera: esOscuro ? "text-orange-300" : "text-orange-700",
    hazLuz:
      "bg-[radial-gradient(ellipse_at_top,rgba(251,146,60,0.38),transparent_72%)]",
    coloresSerpentina: ["#fb923c", "#d97706", "#fdba74", "#b45309"],
  };
}

/**
 * Vista de Ranking General: Podio interactivo (3.º -> 2.º -> 1.º) con luces y serpentinas,
 * y lista general ordenada desde el 4.º puesto.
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
  // 0 = ninguno revelado | 1 = 3.º revelado | 2 = 3.º y 2.º revelados | 3 = podio completo
  const [pasoRevelado, setPasoRevelado] = useState<number>(0);
  const [ultimoPuestoAnimado, setUltimoPuestoAnimado] = useState<
    1 | 2 | 3 | null
  >(null);

  const totalTop = Math.min(3, lista.length);

  const estaRevelado = (puesto: 1 | 2 | 3) => {
    if (totalTop === 0) return false;
    if (totalTop === 1) return pasoRevelado >= 1;
    if (totalTop === 2) {
      if (puesto === 2) return pasoRevelado >= 1;
      if (puesto === 1) return pasoRevelado >= 2;
      return false;
    }
    if (puesto === 3) return pasoRevelado >= 1;
    if (puesto === 2) return pasoRevelado >= 2;
    return pasoRevelado >= 3;
  };

  const manejarSiguienteRevelacion = () => {
    const siguientePaso = Math.min(totalTop, pasoRevelado + 1);
    setPasoRevelado(siguientePaso);

    if (totalTop === 3) {
      setUltimoPuestoAnimado(
        siguientePaso === 1 ? 3 : siguientePaso === 2 ? 2 : 1,
      );
    } else if (totalTop === 2) {
      setUltimoPuestoAnimado(siguientePaso === 1 ? 2 : 1);
    } else if (totalTop === 1) {
      setUltimoPuestoAnimado(1);
    }
  };

  const manejarRevelarTodo = () => {
    setPasoRevelado(totalTop);
    setUltimoPuestoAnimado(1);
  };

  const manejarReiniciarPodio = () => {
    setPasoRevelado(0);
    setUltimoPuestoAnimado(null);
  };

  const textoBotonPrincipal = () => {
    if (totalTop === 3) {
      if (pasoRevelado === 0) return "✨ Revelar podio (3.º lugar)";
      if (pasoRevelado === 1) return "🥈 Revelar 2.º lugar";
      if (pasoRevelado === 2) return "🏆 Revelar 1.º lugar";
      return "🎉 Podio revelado";
    }
    if (totalTop === 2) {
      if (pasoRevelado === 0) return "🥈 Revelar podio (2.º lugar)";
      if (pasoRevelado === 1) return "🏆 Revelar 1.º lugar";
      return "🎉 Podio revelado";
    }
    return pasoRevelado === 0 ? "🏆 Revelar 1.º lugar" : "🎉 Podio revelado";
  };

  // Orden visual en escritorio: 2.º izquierda, 1.º centro, 3.º derecha
  const puestosOrdenadosPodio: Array<1 | 2 | 3> = [2, 1, 3];

  return (
    <section
      className={
        hayDetalleActivo
          ? "lg:col-span-8 space-y-6"
          : "lg:col-span-12 space-y-6"
      }
    >
      <style>{`
        @keyframes serpentinaPodio {
          0% {
            transform: translateY(-16px) rotate(0deg) scale(0.75);
            opacity: 0;
          }
          18% {
            opacity: 1;
          }
          100% {
            transform: translateY(235px) rotate(480deg) scale(1.15);
            opacity: 0;
          }
        }
        @keyframes entradaPodio {
          0% {
            opacity: 0;
            transform: translateY(14px) scale(0.96);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>

      {/* Escenario del Podio Top 3 */}
      {lista.length > 0 && (
        <div
          className={`relative overflow-hidden rounded-3xl border p-5 sm:p-6 lg:p-8 space-y-6 ${superficieCard}`}
        >
          {/* Reflectores superiores ambientales */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 opacity-80 bg-[radial-gradient(circle_at_22%_0%,rgba(226,232,240,0.16),transparent_45%),radial-gradient(circle_at_50%_0%,rgba(250,204,21,0.22),transparent_50%),radial-gradient(circle_at_78%_0%,rgba(251,146,60,0.16),transparent_45%)]"
          />

          {/* Cabecera y controles de revelación */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/15 pb-4">
            <div>
              <p
                className={`text-xs font-extrabold uppercase tracking-wider ${
                  esOscuro
                    ? acentoActual.textoAcentoOscuro
                    : acentoActual.textoAcentoClaro
                }`}
              >
                🏆 Ceremonia de Premiación
              </p>
              <h2 className="text-lg sm:text-xl font-extrabold">
                Podio de los mejores juegos
              </h2>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {pasoRevelado < totalTop ? (
                <>
                  <button
                    type="button"
                    onClick={manejarSiguienteRevelacion}
                    className={`rounded-2xl px-4 py-2 text-xs sm:text-sm font-extrabold shadow-md transition-transform active:scale-95 cursor-pointer ${acentoActual.botonPrimario}`}
                  >
                    {textoBotonPrincipal()}
                  </button>

                  {totalTop > 1 && (
                    <button
                      type="button"
                      onClick={manejarRevelarTodo}
                      className={`rounded-2xl border px-3 py-2 text-xs font-bold opacity-80 hover:opacity-100 cursor-pointer ${superficieSub}`}
                    >
                      Revelar todo
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={manejarReiniciarPodio}
                  className={`rounded-2xl border px-3.5 py-2 text-xs font-extrabold opacity-85 hover:opacity-100 cursor-pointer ${superficieSub}`}
                >
                  ↺ Volver a ocultar podio
                </button>
              )}
            </div>
          </div>

          {/* Columnas del podio: 2 (izquierda), 1 (centro), 3 (derecha) */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 items-end pt-2">
            {puestosOrdenadosPodio.map((puestoNumero) => {
              const config = obtenerConfigPuesto(puestoNumero, esOscuro);
              const item = lista[config.indiceLista];

              if (!item) return null;

              const revelado = estaRevelado(puestoNumero);
              const recienRevelado = ultimoPuestoAnimado === puestoNumero;
              const promedio = calcularPromedioGrupal(item.calificaciones);
              const seleccionado = juegoSeleccionadoId === item.id;
              const imagenTarjeta = normalizarUrlSegura(item.imagenUrl);
              const urlRobloxTarjeta = construirUrlRoblox(item.placeId);

              return (
                <div
                  key={item.id}
                  className={`flex flex-col ${config.ordenVisualDesktop}`}
                >
                  {/* Tarjeta del juego (oculta o revelada) */}
                  {!revelado ? (
                    <div
                      onClick={manejarSiguienteRevelacion}
                      title="Tocá para revelar el siguiente puesto del podio"
                      className={`rounded-t-3xl border border-b-0 p-6 flex flex-col items-center justify-center text-center min-h-[230px] cursor-pointer transition-all hover:opacity-95 select-none ${superficieSub}`}
                    >
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-extrabold mb-3 ${config.badgePuesto}`}
                      >
                        {config.etiquetaPuesto}
                      </span>
                      <div className="w-14 h-14 rounded-2xl border border-dashed border-current/30 flex items-center justify-center text-2xl font-black opacity-75 mb-2">
                        ?
                      </div>
                      <p className="text-sm font-extrabold opacity-85">
                        Puesto #{puestoNumero} oculto
                      </p>
                      <p className="text-[11px] opacity-60 mt-1">
                        Usá &ldquo;Revelar podio&rdquo; para descubrirlo
                      </p>
                    </div>
                  ) : (
                    <article
                      onClick={() => onSeleccionarJuego(item)}
                      style={
                        recienRevelado
                          ? { animation: "entradaPodio 0.55s ease-out" }
                          : undefined
                      }
                      className={`relative rounded-t-3xl border border-b-0 transition-all cursor-pointer overflow-hidden flex flex-col ${superficieCard} ${config.bordeCard} ${
                        seleccionado ? acentoActual.bordeActivo : ""
                      }`}
                    >
                      {/* Haz de luz superior del puesto */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 z-10 ${config.hazLuz}`}
                      />

                      {/* Serpentinas y brillos del color del puesto */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
                      >
                        {PARTICULAS_PODIO.map((part, idxPart) => (
                          <span
                            key={idxPart}
                            style={{
                              left: part.left,
                              top: "-10px",
                              color:
                                config.coloresSerpentina[
                                  idxPart % config.coloresSerpentina.length
                                ],
                              animation: `serpentinaPodio ${part.dur} ease-out ${part.delay} infinite`,
                            }}
                            className="absolute text-sm sm:text-base font-extrabold select-none drop-shadow"
                          >
                            {part.tipo}
                          </span>
                        ))}
                      </div>

                      <div
                        className={`relative w-full bg-slate-800/30 overflow-hidden ${
                          puestoNumero === 1 ? "h-44" : "h-36"
                        }`}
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

                        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-1.5">
                          <span
                            className={`rounded-full text-xs px-2.5 py-1 shadow-sm ${config.badgePuesto}`}
                          >
                            {config.medalla}
                          </span>

                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-extrabold backdrop-blur shadow-xs ${
                              esOscuro
                                ? "bg-slate-900/85 text-amber-300 border border-slate-700/70"
                                : "bg-white/95 text-amber-600 border border-amber-200/80"
                            }`}
                          >
                            ★{" "}
                            {promedio !== null
                              ? `${promedio} / 5`
                              : "Sin puntaje"}
                          </span>
                        </div>
                      </div>

                      <div className="relative z-20 p-4 flex-1 flex flex-col justify-between gap-3">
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
                  )}

                  {/* Escalón físico del podio con número gigante (2, 1, 3) */}
                  <div
                    className={`rounded-b-3xl border flex flex-col items-center justify-center select-none shadow-inner ${config.alturaEscalera} ${config.bloqueEscalera}`}
                  >
                    <span
                      className={`text-3xl sm:text-4xl font-black tracking-tight leading-none ${config.textoEscalera}`}
                    >
                      {puestoNumero}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-70 mt-0.5">
                      {puestoNumero === 1
                        ? "Oro"
                        : puestoNumero === 2
                          ? "Plata"
                          : "Bronce"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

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
