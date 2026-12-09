"use client";

import {
  type JuegoRoblox,
  type ModoRuleta,
  PALETA_RULETA_5_COLORES,
  PARTICULAS_CELEBRACION,
} from "@/types/gwom";
import {
  calcularCoordenadasSectorSVG,
  normalizarUrlSegura,
} from "@/lib/gwomHelpers";
import { construirUrlRoblox } from "@/lib/juegosSync";
import { type EstilosColorAcento } from "@/components/AvatarJugador";

interface ModalRuletaProps {
  esOscuro: boolean;
  acentoActual: EstilosColorAcento;
  superficieSub: string;
  modoRuletaActivo: ModoRuleta;
  girandoRuleta: boolean;
  rotacionRuletaDeg: number;
  candidatosRuleta: JuegoRoblox[];
  juegosPendientesCount: number;
  juegosTotalesCount: number;
  juegoGanadorRuleta: JuegoRoblox | null;
  onCerrar: () => void;
  onCambiarModo: (modo: ModoRuleta) => void;
  onGirar: () => void;
  onIrAlJuegoGanador: (juego: JuegoRoblox) => void;
}

/**
 * Modal de Ruleta SVG aleatoria de la sala (Pendientes o Todos los juegos).
 */
export function ModalRuleta({
  esOscuro,
  acentoActual,
  superficieSub,
  modoRuletaActivo,
  girandoRuleta,
  rotacionRuletaDeg,
  candidatosRuleta,
  juegosPendientesCount,
  juegosTotalesCount,
  juegoGanadorRuleta,
  onCerrar,
  onCambiarModo,
  onGirar,
  onIrAlJuegoGanador,
}: ModalRuletaProps) {
  return (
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
        className={`relative w-full max-w-2xl lg:max-w-5xl rounded-3xl border shadow-2xl p-5 sm:p-7 lg:p-8 space-y-5 lg:space-y-6 max-h-[92vh] overflow-y-auto ${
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
            onClick={onCerrar}
            className="rounded-xl px-2.5 py-1.5 text-xs font-bold opacity-70 hover:opacity-100 border border-slate-300/30 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start lg:items-center">
          <div className="lg:col-span-6 flex flex-col items-center justify-center space-y-4">
            {candidatosRuleta.length === 0 ? (
              <div
                className={`w-full rounded-3xl border border-dashed p-8 lg:p-12 text-center text-sm ${superficieSub}`}
              >
                {modoRuletaActivo === "pendientes"
                  ? "No hay juegos en Pendientes todavía. Agregá alguno o cambiá a 'Todos los juegos'."
                  : "Todavía no hay juegos cargados en esta sala."}
              </div>
            ) : (
              <div className="relative flex flex-col items-center justify-center pt-2">
                <div
                  aria-hidden="true"
                  className="z-20 -mb-3 flex flex-col items-center drop-shadow-md"
                >
                  <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[26px] border-t-amber-400" />
                </div>

                <div className="relative w-72 h-72 sm:w-80 sm:h-80 lg:w-[400px] lg:h-[400px] rounded-full p-2.5 bg-gradient-to-tr from-purple-600 via-pink-500 via-blue-600 via-emerald-500 to-sky-400 shadow-2xl">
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
                              y={92}
                              fill="#ffffff"
                              stroke="rgba(15, 23, 42, 0.5)"
                              strokeWidth="2.4"
                              paintOrder="stroke"
                              fontSize="14"
                              fontWeight="800"
                              textAnchor="middle"
                            >
                              {juego.titulo.slice(0, 24)}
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
                      const radioTexto = total > 16 ? 106 : 100;
                      const tx = 160 + radioTexto * Math.cos(radTexto);
                      const ty = 160 + radioTexto * Math.sin(radTexto);
                      const maxChars =
                        total <= 8
                          ? 18
                          : total <= 16
                            ? 14
                            : total <= 24
                              ? 10
                              : 8;
                      const etiquetaCorta =
                        juego.titulo.length > maxChars
                          ? `${juego.titulo.slice(0, maxChars - 1)}…`
                          : juego.titulo;
                      const fontSize =
                        total <= 8
                          ? 12
                          : total <= 16
                            ? 10
                            : total <= 24
                              ? 8.5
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
                            stroke="rgba(15, 23, 42, 0.5)"
                            strokeWidth={total > 12 ? "1.6" : "2.2"}
                            strokeLinejoin="round"
                            paintOrder="stroke"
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
                    onClick={onGirar}
                    className="absolute inset-0 m-auto w-20 h-20 lg:w-24 lg:h-24 rounded-full bg-white text-slate-900 border-4 border-amber-400 shadow-lg font-extrabold text-xs lg:text-sm uppercase tracking-wider flex flex-col items-center justify-center hover:scale-105 active:scale-95 transition-transform disabled:opacity-80 cursor-pointer"
                  >
                    <span>{girandoRuleta ? "..." : "GIRAR"}</span>
                    <span className="text-[10px] lg:text-xs font-bold text-purple-600">
                      🎲
                    </span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 flex-wrap pt-1">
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
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={girandoRuleta}
                onClick={() => onCambiarModo("pendientes")}
                className={`rounded-2xl border py-2.5 px-3 text-xs sm:text-sm font-extrabold transition-all disabled:opacity-50 cursor-pointer ${
                  modoRuletaActivo === "pendientes"
                    ? "bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 text-white border-transparent shadow-sm"
                    : `${superficieSub} opacity-80 hover:opacity-100`
                }`}
              >
                ⏳ Solo Pendientes ({juegosPendientesCount})
              </button>

              <button
                type="button"
                disabled={girandoRuleta}
                onClick={() => onCambiarModo("todos")}
                className={`rounded-2xl border py-2.5 px-3 text-xs sm:text-sm font-extrabold transition-all disabled:opacity-50 cursor-pointer ${
                  modoRuletaActivo === "todos"
                    ? "bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 text-white border-transparent shadow-sm"
                    : `${superficieSub} opacity-80 hover:opacity-100`
                }`}
              >
                🎮 Todos los juegos ({juegosTotalesCount})
              </button>
            </div>

            {candidatosRuleta.length > 0 && (
              <button
                type="button"
                disabled={girandoRuleta}
                onClick={onGirar}
                className={`w-full rounded-2xl py-3 px-4 text-sm font-extrabold shadow-md transition-all cursor-pointer disabled:opacity-60 ${acentoActual.botonPrimario}`}
              >
                {girandoRuleta
                  ? "🎲 Girando la ruleta..."
                  : "🎲 ¡Girar ruleta ahora!"}
              </button>
            )}

            {juegoGanadorRuleta && (
              <div
                style={{ animation: "destelloGanador 1.4s ease-in-out 2" }}
                className="relative overflow-hidden rounded-3xl border-2 border-amber-400 bg-gradient-to-br from-purple-600/20 via-pink-500/20 to-sky-500/20 p-4 sm:p-5 shadow-xl space-y-3"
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
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-white/80 shadow-md shrink-0"
                    />
                  ) : (
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 text-white flex items-center justify-center text-3xl font-extrabold shrink-0">
                      🎮
                    </div>
                  )}

                  <div className="flex-1 text-center sm:text-left space-y-1.5 min-w-0">
                    <span className="inline-block rounded-full bg-amber-400 text-slate-950 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
                      🎉 ¡Juego Elegido!
                    </span>
                    <h3 className="text-xl sm:text-2xl font-extrabold leading-tight">
                      {juegoGanadorRuleta.titulo}
                    </h3>
                    <p className="text-xs font-semibold opacity-80">
                      {juegoGanadorRuleta.genero} ·{" "}
                      {juegoGanadorRuleta.pendiente
                        ? "En Pendientes"
                        : "Ya jugado"}
                    </p>

                    <div className="pt-1.5 flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onIrAlJuegoGanador(juegoGanadorRuleta)}
                        className={`rounded-xl px-4 py-2 text-xs font-extrabold shadow-sm cursor-pointer ${acentoActual.botonPrimario}`}
                      >
                        Ir al juego en la sala →
                      </button>

                      {construirUrlRoblox(juegoGanadorRuleta.placeId) && (
                        <a
                          href={construirUrlRoblox(juegoGanadorRuleta.placeId)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 text-xs font-extrabold shadow-sm"
                        >
                          ▶ Abrir en Roblox
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {candidatosRuleta.length > 0 && (
              <div
                className={`rounded-2xl border p-4 space-y-2.5 ${superficieSub}`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>
                    Opciones en esta ruleta ({candidatosRuleta.length})
                  </span>
                  <span className="text-[11px] opacity-65">
                    Cada color coincide con su sector
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 lg:max-h-72 overflow-y-auto pr-1">
                  {candidatosRuleta.map((j, idx) => {
                    const colorGajo =
                      PALETA_RULETA_5_COLORES[
                        idx % PALETA_RULETA_5_COLORES.length
                      ];
                    return (
                      <div
                        key={j.id}
                        title={j.titulo}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-bold ${
                          esOscuro
                            ? "bg-slate-900/75 border-slate-700/70 text-slate-100"
                            : "bg-white/90 border-slate-200/80 text-slate-800"
                        }`}
                      >
                        <span
                          style={{ backgroundColor: colorGajo.hex }}
                          className="w-5 h-5 rounded-full text-[10px] font-extrabold text-white flex items-center justify-center shrink-0"
                        >
                          {idx + 1}
                        </span>
                        <span className="truncate">{j.titulo}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
