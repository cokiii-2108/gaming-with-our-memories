"use client";

import { CATEGORIAS_LOGRO, type CategoriaLogro } from "@/data/logrosRoblox50";
import { type LogroCalculado } from "@/lib/calcularLogros";
import { type EstilosColorAcento } from "@/components/AvatarJugador";

interface VistaLogrosProps {
  nombreSala: string;
  esOscuro: boolean;
  acentoActual: EstilosColorAcento;
  superficieCard: string;
  superficieSub: string;
  logrosSala: LogroCalculado[];
  logrosDesbloqueadosCount: number;
  logrosFiltrados: LogroCalculado[];
  filtroEstadoLogros: "todos" | "desbloqueados" | "en_progreso";
  filtroCategoriaLogros: "todas" | CategoriaLogro;
  onCambiarEstadoFiltro: (
    estado: "todos" | "desbloqueados" | "en_progreso",
  ) => void;
  onCambiarCategoriaFiltro: (cat: "todas" | CategoriaLogro) => void;
}

/**
 * Pestaña de logros e insignias de la sala con barra de progreso y filtros locales.
 */
export function VistaLogros({
  nombreSala,
  esOscuro,
  acentoActual,
  superficieCard,
  superficieSub,
  logrosSala,
  logrosDesbloqueadosCount,
  logrosFiltrados,
  filtroEstadoLogros,
  filtroCategoriaLogros,
  onCambiarEstadoFiltro,
  onCambiarCategoriaFiltro,
}: VistaLogrosProps) {
  const porcentajeTotalLogros =
    logrosSala.length > 0
      ? Math.round((logrosDesbloqueadosCount / logrosSala.length) * 100)
      : 0;

  return (
    <section className="space-y-5">
      <div
        className={`rounded-3xl border shadow-xs p-5 sm:p-6 space-y-4 ${superficieCard}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p
              className={`text-xs font-extrabold uppercase tracking-wider ${
                esOscuro
                  ? acentoActual.textoAcentoOscuro
                  : acentoActual.textoAcentoClaro
              }`}
            >
              Retos e Insignias de la Sala
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              Progreso de &ldquo;{nombreSala}&rdquo;
            </h2>
            <p className="text-xs opacity-75">
              Se desbloquean automáticamente a medida que cargan juegos,
              categorías y reseñas juntos.
            </p>
          </div>

          <div className="flex items-center gap-4 lg:gap-5 shrink-0">
            <div
              className={`rounded-2xl border px-4 py-2.5 text-center ${superficieSub}`}
            >
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-400 leading-none">
                {logrosDesbloqueadosCount} / {logrosSala.length}
              </p>
              <p className="text-[11px] opacity-75 font-semibold mt-1">
                Insignias desbloqueadas
              </p>
            </div>

            <div
              className={`rounded-2xl border px-4 py-2.5 text-center ${superficieSub}`}
            >
              <p className="text-2xl sm:text-3xl font-extrabold leading-none">
                {porcentajeTotalLogros}%
              </p>
              <p className="text-[11px] opacity-75 font-semibold mt-1">
                Completado
              </p>
            </div>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-400/20 overflow-hidden">
          <div
            style={{ width: `${porcentajeTotalLogros}%` }}
            className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-400 transition-all"
          />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-200/15">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                ["todos", `Todos (${logrosSala.length})`],
                [
                  "desbloqueados",
                  `✓ Completados (${logrosDesbloqueadosCount})`,
                ],
                [
                  "en_progreso",
                  `En progreso (${logrosSala.length - logrosDesbloqueadosCount})`,
                ],
              ] as const
            ).map(([estadoId, etiqueta]) => {
              const activo = filtroEstadoLogros === estadoId;
              return (
                <button
                  key={estadoId}
                  type="button"
                  onClick={() => onCambiarEstadoFiltro(estadoId)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activo
                      ? acentoActual.botonPrimario
                      : `${superficieSub} opacity-80 hover:opacity-100`
                  }`}
                >
                  {etiqueta}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => onCambiarCategoriaFiltro("todas")}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                filtroCategoriaLogros === "todas"
                  ? "bg-amber-400 text-slate-950"
                  : `${superficieSub} opacity-80 hover:opacity-100`
              }`}
            >
              Todas las categorías
            </button>
            {CATEGORIAS_LOGRO.map((cat) => {
              const activa = filtroCategoriaLogros === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCambiarCategoriaFiltro(cat)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                    activa
                      ? "bg-amber-400 text-slate-950"
                      : `${superficieSub} opacity-80 hover:opacity-100`
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {logrosFiltrados.length === 0 ? (
        <div
          className={`rounded-3xl border border-dashed p-10 text-center text-sm ${superficieCard}`}
        >
          No hay logros que coincidan con el filtro seleccionado.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-stretch">
          {logrosFiltrados.map((logro) => (
            <article
              key={logro.id}
              className={`h-full rounded-3xl border p-5 flex flex-col justify-between space-y-4 transition-all ${superficieCard} ${
                logro.desbloqueado
                  ? "border-amber-400/80 shadow-md"
                  : "opacity-85"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl border shrink-0 ${
                      logro.desbloqueado
                        ? "bg-amber-400/20 border-amber-400"
                        : superficieSub
                    }`}
                  >
                    {logro.icono}
                  </span>
                  <span
                    className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full shrink-0 ${
                      logro.desbloqueado
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                        : `${superficieSub} opacity-80`
                    }`}
                  >
                    {logro.desbloqueado ? "✓ Completado" : "En progreso"}
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-60">
                    {logro.categoria}
                  </p>
                  <h3 className="text-base font-extrabold leading-snug">
                    {logro.titulo}
                  </h3>
                  <p className="text-xs opacity-75 leading-relaxed line-clamp-2">
                    {logro.descripcion}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="opacity-75">{logro.porcentaje}%</span>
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
          ))}
        </div>
      )}
    </section>
  );
}
