"use client";

import { type ColorAcentoId, type JuegoRoblox } from "@/types/gwom";
import {
  AvatarJugador,
  type EstilosColorAcento,
} from "@/components/AvatarJugador";

interface PromedioJugadorResumen {
  jugador: string;
  simbolo: string;
  color: ColorAcentoId;
  promedio: number;
  votos: number;
}

interface JuegoConPromedio extends JuegoRoblox {
  promedio: number | null;
}

interface VistaEstadisticasProps {
  esOscuro: boolean;
  acentoActual: EstilosColorAcento;
  superficieCard: string;
  superficieSub: string;
  coloresAcento: Record<ColorAcentoId, EstilosColorAcento>;
  estadisticas: {
    totalRegistrados: number;
    totalJugados: number;
    totalPendientes: number;
    promedioGeneral: number | null;
    promediosPorJugador: PromedioJugadorResumen[];
  };
  estadisticasExtra: {
    totalVotos: number;
    totalResenas: number;
    conPlaceId: number;
    topCategorias: Array<{ etiqueta: string; cantidad: number }>;
    resenasPorJugador: Record<string, number>;
  };
  logrosDesbloqueadosCount: number;
  logrosTotalesCount: number;
  juegosConImagenCount: number;
  nombreUsuarioActual: string;
  avatarUsuarioActual: string;
  rankingOrdenado: JuegoConPromedio[];
  onIrARanking: () => void;
}

/**
 * Panel de estadísticas generales de la sala, promedios por jugador, géneros y podio.
 */
export function VistaEstadisticas({
  esOscuro,
  acentoActual,
  superficieCard,
  superficieSub,
  coloresAcento,
  estadisticas,
  estadisticasExtra,
  logrosDesbloqueadosCount,
  logrosTotalesCount,
  juegosConImagenCount,
  nombreUsuarioActual,
  avatarUsuarioActual,
  rankingOrdenado,
  onIrARanking,
}: VistaEstadisticasProps) {
  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className={`rounded-3xl border shadow-xs p-5 flex flex-col justify-between space-y-3 ${superficieCard}`}
        >
          <div>
            <p className="text-xs font-bold opacity-60 uppercase tracking-wider">
              Juegos jugados
            </p>
            <p className="text-3xl font-extrabold mt-1">
              {estadisticas.totalJugados}
            </p>
            <p className="text-xs opacity-75 mt-1">
              Pendientes: {estadisticas.totalPendientes} · Total:{" "}
              {estadisticas.totalRegistrados}
            </p>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-400/20 overflow-hidden">
            <div
              style={{
                width: `${
                  estadisticas.totalRegistrados > 0
                    ? Math.round(
                        (estadisticas.totalJugados /
                          estadisticas.totalRegistrados) *
                          100,
                      )
                    : 0
                }%`,
              }}
              className={`h-full rounded-full ${acentoActual.swatch}`}
            />
          </div>
        </div>

        <div
          className={`rounded-3xl border shadow-xs p-5 flex flex-col justify-between space-y-2 ${superficieCard}`}
        >
          <div>
            <p className="text-xs font-bold opacity-60 uppercase tracking-wider">
              Promedio grupal
            </p>
            <p className="text-3xl font-extrabold text-amber-400 mt-1">
              {estadisticas.promedioGeneral !== null
                ? `★ ${estadisticas.promedioGeneral} / 5`
                : "Sin puntajes"}
            </p>
          </div>
          <p className="text-xs opacity-75">
            {estadisticasExtra.totalVotos} votos ·{" "}
            {estadisticasExtra.totalResenas} reseñas escritas
          </p>
        </div>

        <div
          className={`rounded-3xl border shadow-xs p-5 flex flex-col justify-between space-y-3 ${superficieCard}`}
        >
          <div>
            <p className="text-xs font-bold opacity-60 uppercase tracking-wider">
              Insignias de la sala
            </p>
            <p className="text-3xl font-extrabold mt-1">
              {logrosDesbloqueadosCount} / {logrosTotalesCount}
            </p>
            <p className="text-xs opacity-75 mt-1">
              {logrosTotalesCount > 0
                ? Math.round(
                    (logrosDesbloqueadosCount / logrosTotalesCount) * 100,
                  )
                : 0}
              % de logros completados
            </p>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-400/20 overflow-hidden">
            <div
              style={{
                width: `${
                  logrosTotalesCount > 0
                    ? Math.round(
                        (logrosDesbloqueadosCount / logrosTotalesCount) * 100,
                      )
                    : 0
                }%`,
              }}
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
            />
          </div>
        </div>

        <div
          className={`rounded-3xl border shadow-xs p-5 flex flex-col justify-between space-y-2 ${superficieCard}`}
        >
          <div>
            <p className="text-xs font-bold opacity-60 uppercase tracking-wider">
              Portadas y Roblox
            </p>
            <p className="text-3xl font-extrabold mt-1">
              {juegosConImagenCount} / {estadisticas.totalRegistrados}
            </p>
          </div>
          <p className="text-xs opacity-75">
            Con enlace a Roblox: {estadisticasExtra.conPlaceId} juegos
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className={`lg:col-span-7 rounded-3xl border shadow-xs p-5 sm:p-6 lg:p-7 space-y-4 ${superficieCard}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p
                className={`text-xs font-extrabold uppercase tracking-wider ${
                  esOscuro
                    ? acentoActual.textoAcentoOscuro
                    : acentoActual.textoAcentoClaro
                }`}
              >
                Participación en la sala
              </p>
              <h3 className="text-lg font-extrabold">Promedio por jugador</h3>
            </div>
            <span className="text-xs opacity-65 font-semibold">
              {estadisticas.promediosPorJugador.length} jugadores
            </span>
          </div>

          {estadisticas.promediosPorJugador.length === 0 ? (
            <p className="text-xs opacity-70 py-4">
              Todavía no hay votos cargados en juegos jugados.
            </p>
          ) : (
            <div className="space-y-3.5">
              {estadisticas.promediosPorJugador.map((p) => {
                const estilosJugador = coloresAcento[p.color];
                const resenasJugador =
                  estadisticasExtra.resenasPorJugador[p.jugador] ?? 0;
                const pct = Math.min(100, Math.round((p.promedio / 5) * 100));
                return (
                  <div
                    key={p.jugador}
                    className={`rounded-2xl border p-4 space-y-3 ${superficieSub}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <AvatarJugador
                          nombre={p.jugador}
                          avatarUrl={
                            p.jugador === nombreUsuarioActual
                              ? avatarUsuarioActual
                              : undefined
                          }
                          simbolo={p.simbolo}
                          color={p.color}
                          estilosColor={estilosJugador}
                          oscuro={esOscuro}
                          tamano="md"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold truncate">
                            <span>{p.simbolo}</span> {p.jugador}
                          </p>
                          <p className="text-xs opacity-70">
                            {p.votos} {p.votos === 1 ? "voto" : "votos"} ·{" "}
                            {resenasJugador}{" "}
                            {resenasJugador === 1 ? "reseña" : "reseñas"}
                          </p>
                        </div>
                      </div>

                      <span className="text-base font-extrabold text-amber-400 shrink-0">
                        ★ {p.promedio} / 5
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-400/20 overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full rounded-full transition-all ${estilosJugador.swatch}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div
            className={`rounded-3xl border shadow-xs p-5 sm:p-6 space-y-4 ${superficieCard}`}
          >
            <div>
              <p
                className={`text-xs font-extrabold uppercase tracking-wider ${
                  esOscuro
                    ? acentoActual.textoAcentoOscuro
                    : acentoActual.textoAcentoClaro
                }`}
              >
                Distribución
              </p>
              <h3 className="text-lg font-extrabold">Géneros más presentes</h3>
            </div>

            {estadisticasExtra.topCategorias.length === 0 ? (
              <p className="text-xs opacity-70">
                Todavía no hay categorías registradas en la sala.
              </p>
            ) : (
              <div className="space-y-3.5">
                {estadisticasExtra.topCategorias.map((cat) => {
                  const maxCat =
                    estadisticasExtra.topCategorias[0]?.cantidad || 1;
                  const pct = Math.round((cat.cantidad / maxCat) * 100);
                  return (
                    <div key={cat.etiqueta} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="truncate">{cat.etiqueta}</span>
                        <span className="opacity-75 shrink-0">
                          {cat.cantidad}{" "}
                          {cat.cantidad === 1 ? "juego" : "juegos"}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-400/20 overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-full ${acentoActual.swatch}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div
            className={`rounded-3xl border shadow-xs p-5 sm:p-6 space-y-3 ${superficieCard}`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold">🏆 Podio actual</h3>
              {rankingOrdenado.length > 0 && (
                <button
                  type="button"
                  onClick={onIrARanking}
                  className="text-xs font-bold underline opacity-80 hover:opacity-100 cursor-pointer"
                >
                  Ver ranking →
                </button>
              )}
            </div>

            {rankingOrdenado.length === 0 ? (
              <p className="text-xs opacity-70">
                Todavía no hay juegos jugados para armar el podio.
              </p>
            ) : (
              <div className="space-y-2">
                {rankingOrdenado.slice(0, 3).map((j, idx) => (
                  <div
                    key={j.id}
                    className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-3 ${superficieSub}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-base shrink-0">
                        {idx === 0 ? "🥇" : idx === 1 ? "🥈" : "🥉"}
                      </span>
                      <span className="text-xs sm:text-sm font-bold truncate">
                        {j.titulo}
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-amber-400 shrink-0">
                      {j.promedio !== null ? `★ ${j.promedio}` : "—"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
