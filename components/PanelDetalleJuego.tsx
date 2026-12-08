"use client";

import { type RefObject } from "react";
import { type JuegoRoblox } from "@/types/gwom";
import {
  claveCategoria,
  separarCategorias,
  unirCategoriasConBarras,
} from "@/data/categoriasRoblox50";
import { normalizarUrlSegura } from "@/lib/gwomHelpers";
import { calcularPromedioGrupal } from "@/lib/juegosSync";
import { type EstilosColorAcento } from "@/components/AvatarJugador";
import { SelectorEstrellas } from "@/components/SelectorEstrellas";

interface PanelDetalleJuegoProps {
  juego: JuegoRoblox;
  esOscuro: boolean;
  acentoActual: EstilosColorAcento;
  superficieCard: string;
  superficieSub: string;
  nombreUsuarioActual: string;
  urlRobloxDetalle: string;
  puntajeMio: number;
  opinionMia: string;
  placeIdEdicion: string;
  imagenEdicion: string;
  categoriasSeleccionadas: string[];
  mostrarDesplegableCategorias: boolean;
  filtroCategoriasEditar: string;
  categoriasFiltradas: string[];
  guardando: boolean;
  selectorCatEditarRef: RefObject<HTMLDivElement | null>;
  onCerrar: () => void;
  onCambiarPuntaje: (val: number) => void;
  onCambiarOpinion: (val: string) => void;
  onAlternarDesplegableCategorias: () => void;
  onCerrarDesplegableCategorias: () => void;
  onCambiarFiltroCategorias: (val: string) => void;
  onAlternarCategoria: (cat: string) => void;
  onCambiarPlaceId: (val: string) => void;
  onCambiarImagen: (val: string) => void;
  onAlternarPendiente: () => void;
  onEliminar: () => void;
  onGuardar: () => void;
}

/**
 * Panel lateral de detalle, reseñas de la sala y edición/puntuación de un juego.
 */
export function PanelDetalleJuego({
  juego,
  esOscuro,
  acentoActual,
  superficieCard,
  superficieSub,
  nombreUsuarioActual,
  urlRobloxDetalle,
  puntajeMio,
  opinionMia,
  placeIdEdicion,
  imagenEdicion,
  categoriasSeleccionadas,
  mostrarDesplegableCategorias,
  filtroCategoriasEditar,
  categoriasFiltradas,
  guardando,
  selectorCatEditarRef,
  onCerrar,
  onCambiarPuntaje,
  onCambiarOpinion,
  onAlternarDesplegableCategorias,
  onCerrarDesplegableCategorias,
  onCambiarFiltroCategorias,
  onAlternarCategoria,
  onCambiarPlaceId,
  onCambiarImagen,
  onAlternarPendiente,
  onEliminar,
  onGuardar,
}: PanelDetalleJuegoProps) {
  const promDetalle = calcularPromedioGrupal(juego.calificaciones);

  return (
    <aside
      className={`lg:col-span-4 rounded-3xl border shadow-lg flex flex-col lg:sticky lg:top-5 lg:max-h-[min(calc(100vh-2.5rem),44rem)] overflow-hidden ${superficieCard}`}
    >
      <div className="flex items-center justify-between gap-2 px-5 pt-4 pb-3 border-b border-slate-200/15 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider opacity-70">
            Detalle y puntuación
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold border ${superficieSub} text-amber-400`}
          >
            ★ {promDetalle !== null ? `${promDetalle} / 5` : "—"}
          </span>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          className="rounded-xl px-2.5 py-1 text-xs font-bold border border-slate-300/30 opacity-75 hover:opacity-100 cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="p-5 space-y-3.5 lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
        {normalizarUrlSegura(juego.imagenUrl) && (
          <img
            src={normalizarUrlSegura(juego.imagenUrl)}
            alt={juego.titulo}
            className="w-full h-36 sm:h-40 object-cover rounded-2xl"
          />
        )}

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-xl font-extrabold leading-tight">
              {juego.titulo}
            </h3>
            {separarCategorias(juego.genero).length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {separarCategorias(juego.genero).map((cat) => (
                  <span
                    key={cat}
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${superficieSub}`}
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}
          </div>

          {urlRobloxDetalle && (
            <a
              href={urlRobloxDetalle}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 text-xs font-extrabold shadow-xs shrink-0"
            >
              ▶ Abrir en Roblox
            </a>
          )}
        </div>

        {Object.values(juego.calificaciones).some(
          (c) => c.puntaje > 0 || c.opinion.trim().length > 0,
        ) && (
          <div className="space-y-2">
            <p className="text-xs font-bold opacity-75">
              Calificaciones y opiniones en la sala
            </p>
            {Object.values(juego.calificaciones)
              .filter((c) => c.puntaje > 0 || c.opinion.trim().length > 0)
              .map((c) => (
                <div
                  key={c.jugador}
                  className={`rounded-2xl border p-3 text-xs space-y-1 ${superficieSub}`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>
                      {c.simbolo} {c.jugador}
                    </span>
                    <span className="text-amber-400">
                      ★ {c.puntaje > 0 ? c.puntaje.toFixed(1) : "—"}
                    </span>
                  </div>
                  {c.opinion.trim().length > 0 && (
                    <p className="leading-relaxed opacity-90">{c.opinion}</p>
                  )}
                </div>
              ))}
          </div>
        )}

        <div className={`rounded-2xl border p-3.5 space-y-3 ${superficieSub}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">
              Tu calificación ({nombreUsuarioActual})
            </span>
          </div>

          <SelectorEstrellas valor={puntajeMio} onChange={onCambiarPuntaje} />

          <div>
            <label className="block text-[11px] font-semibold mb-1">
              Tu opinión personal
            </label>
            <textarea
              rows={2}
              value={opinionMia}
              onChange={(e) => onCambiarOpinion(e.target.value)}
              placeholder="Escribí un recuerdo o reseña..."
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${
                esOscuro
                  ? "bg-slate-900 border-slate-700 text-white"
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="relative" ref={selectorCatEditarRef}>
              <label className="block text-[11px] font-semibold mb-1">
                Categoría / género
              </label>
              <button
                type="button"
                onClick={onAlternarDesplegableCategorias}
                className={`w-full rounded-xl border px-2.5 py-1.5 text-xs text-left flex items-center justify-between gap-1.5 ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                <span className="truncate">
                  {categoriasSeleccionadas.length > 0
                    ? unirCategoriasConBarras(categoriasSeleccionadas)
                    : "Elegir categorías..."}
                </span>
                <span className="text-[10px] opacity-65 shrink-0">
                  {mostrarDesplegableCategorias ? "▲" : "▼"}
                </span>
              </button>

              {mostrarDesplegableCategorias && (
                <div
                  className={`absolute z-30 left-0 right-0 mt-1 rounded-2xl border p-2 shadow-xl space-y-2 ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-slate-100"
                      : "bg-white border-purple-100 text-slate-800"
                  }`}
                >
                  <input
                    type="text"
                    value={filtroCategoriasEditar}
                    onChange={(e) => onCambiarFiltroCategorias(e.target.value)}
                    placeholder="Filtrar..."
                    className={`w-full rounded-lg px-2 py-1 border text-[11px] focus:outline-none ${
                      esOscuro
                        ? "bg-slate-800 border-slate-700 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-800"
                    }`}
                  />

                  <div className="max-h-36 overflow-y-auto flex flex-wrap gap-1">
                    {categoriasFiltradas.map((cat) => {
                      const activa = categoriasSeleccionadas.some(
                        (c) => claveCategoria(c) === claveCategoria(cat),
                      );
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => onAlternarCategoria(cat)}
                          className={`rounded-lg px-2 py-0.5 text-[11px] font-bold border transition-all ${
                            activa
                              ? acentoActual.botonPrimario
                              : esOscuro
                                ? "bg-slate-800 border-slate-700 text-slate-200"
                                : "bg-slate-50 border-slate-200 text-slate-700"
                          }`}
                        >
                          {activa ? `✓ ${cat}` : cat}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-end pt-1 border-t border-slate-200/20">
                    <button
                      type="button"
                      onClick={onCerrarDesplegableCategorias}
                      className="text-[11px] font-extrabold underline"
                    >
                      Listo
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Place ID de Roblox
              </label>
              <input
                type="text"
                value={placeIdEdicion}
                onChange={(e) => onCambiarPlaceId(e.target.value)}
                placeholder="Ej: 77900175935766"
                className={`w-full rounded-xl border px-2.5 py-1.5 text-xs ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">
              URL de portada
            </label>
            <input
              type="text"
              value={imagenEdicion}
              onChange={(e) => onCambiarImagen(e.target.value)}
              placeholder="https://..."
              className={`w-full rounded-xl border px-2.5 py-1.5 text-xs ${
                esOscuro
                  ? "bg-slate-900 border-slate-700 text-white"
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-t border-slate-200/15 flex-wrap shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onAlternarPendiente}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${superficieSub}`}
          >
            {juego.pendiente ? "A jugados" : "A pendientes"}
          </button>
          <button
            type="button"
            onClick={onEliminar}
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500 px-3 py-2 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer"
          >
            Eliminar
          </button>
        </div>

        <button
          type="button"
          disabled={guardando}
          onClick={onGuardar}
          className={`rounded-xl px-4 py-2 text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer ${acentoActual.botonPrimario}`}
        >
          {guardando ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </aside>
  );
}
