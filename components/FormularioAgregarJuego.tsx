"use client";

import { type FormEvent, type RefObject } from "react";
import { type JuegoCatalogoRoblox } from "@/data/catalogoRoblox100";
import {
  claveCategoria,
  unirCategoriasConBarras,
} from "@/data/categoriasRoblox50";
import { type EstilosColorAcento } from "@/components/AvatarJugador";

interface FormularioAgregarJuegoProps {
  nombreSala: string;
  esOscuro: boolean;
  acentoActual: EstilosColorAcento;
  superficieCard: string;
  superficieSub: string;
  formAgregarRef: RefObject<HTMLFormElement | null>;
  tituloInputRef: RefObject<HTMLInputElement | null>;
  selectorCatNuevoRef: RefObject<HTMLDivElement | null>;
  catalogoCompletoLength: number;
  busquedaCatalogo: string;
  sugerenciasCatalogo: JuegoCatalogoRoblox[];
  nuevoTitulo: string;
  categoriasSeleccionadasNuevo: string[];
  mostrarDesplegableCategorias: boolean;
  filtroCategoriasNuevo: string;
  categoriasFiltradasNuevo: string[];
  placeIdConsulta: string;
  buscandoPortada: boolean;
  nuevaImagenUrl: string;
  estadoPortada: string;
  nuevoEsPendiente: boolean;
  creandoJuego: boolean;
  onOcultar: () => void;
  onCambiarBusquedaCatalogo: (val: string) => void;
  onSeleccionarJuegoCatalogo: (juegoCat: JuegoCatalogoRoblox) => void;
  onCambiarNuevoTitulo: (val: string) => void;
  onLimpiarCategoriasNuevo: () => void;
  onAlternarDesplegableCategorias: () => void;
  onCerrarDesplegableCategorias: () => void;
  onCambiarFiltroCategoriasNuevo: (val: string) => void;
  onAlternarCategoriaNuevo: (cat: string) => void;
  onCambiarPlaceIdConsulta: (val: string) => void;
  onBuscarPortadaManual: () => void;
  onCambiarNuevaImagenUrl: (val: string) => void;
  onCambiarNuevoEsPendiente: (val: boolean) => void;
  onSubmit: (e: FormEvent) => void;
}

/**
 * Formulario para agregar un nuevo juego a la sala (con buscador del catálogo y selector de categorías).
 */
export function FormularioAgregarJuego({
  nombreSala,
  esOscuro,
  acentoActual,
  superficieCard,
  superficieSub,
  formAgregarRef,
  tituloInputRef,
  selectorCatNuevoRef,
  catalogoCompletoLength,
  busquedaCatalogo,
  sugerenciasCatalogo,
  nuevoTitulo,
  categoriasSeleccionadasNuevo,
  mostrarDesplegableCategorias,
  filtroCategoriasNuevo,
  categoriasFiltradasNuevo,
  placeIdConsulta,
  buscandoPortada,
  nuevaImagenUrl,
  estadoPortada,
  nuevoEsPendiente,
  creandoJuego,
  onOcultar,
  onCambiarBusquedaCatalogo,
  onSeleccionarJuegoCatalogo,
  onCambiarNuevoTitulo,
  onLimpiarCategoriasNuevo,
  onAlternarDesplegableCategorias,
  onCerrarDesplegableCategorias,
  onCambiarFiltroCategoriasNuevo,
  onAlternarCategoriaNuevo,
  onCambiarPlaceIdConsulta,
  onBuscarPortadaManual,
  onCambiarNuevaImagenUrl,
  onCambiarNuevoEsPendiente,
  onSubmit,
}: FormularioAgregarJuegoProps) {
  return (
    <section
      className={`rounded-3xl border shadow-xs p-4 sm:p-6 space-y-4 ${superficieCard}`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold uppercase tracking-wider opacity-85">
          Agregar juego a &ldquo;{nombreSala}&rdquo;
        </h2>
        <button
          type="button"
          onClick={onOcultar}
          className="text-xs font-semibold opacity-65 hover:opacity-100"
        >
          Ocultar
        </button>
      </div>

      <div className={`rounded-2xl border p-3.5 space-y-2.5 ${superficieSub}`}>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <label className="text-xs font-bold">
            Buscar en el catálogo ({catalogoCompletoLength} juegos)
          </label>
          {busquedaCatalogo && (
            <button
              type="button"
              onClick={() => onCambiarBusquedaCatalogo("")}
              className="text-[11px] font-semibold underline"
            >
              Limpiar filtro
            </button>
          )}
        </div>

        <input
          type="text"
          value={busquedaCatalogo}
          onChange={(e) => onCambiarBusquedaCatalogo(e.target.value)}
          placeholder="Escribí un juego o categoría (ej: Brookhaven, Doors, Terror, Moda)..."
          className={`w-full rounded-xl px-3 py-2 border text-xs sm:text-sm focus:outline-none ${
            esOscuro
              ? "bg-slate-900 border-slate-700 text-white"
              : "bg-white border-slate-200 text-slate-800"
          }`}
        />

        <div className="flex flex-wrap gap-1.5">
          {sugerenciasCatalogo.map((juegoCat) => (
            <button
              key={juegoCat.id}
              type="button"
              onClick={() => onSeleccionarJuegoCatalogo(juegoCat)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold transition-colors ${
                esOscuro
                  ? "bg-slate-900/90 border-slate-700 hover:bg-slate-800"
                  : "bg-white border-slate-200 hover:bg-purple-50"
              }`}
            >
              <span>{juegoCat.titulo}</span>
              <span className="text-[10px] opacity-60">
                · {juegoCat.categoria}
              </span>
            </button>
          ))}
        </div>
      </div>

      <form ref={formAgregarRef} onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">
              Título del juego
            </label>
            <input
              ref={tituloInputRef}
              type="text"
              value={nuevoTitulo}
              onChange={(e) => onCambiarNuevoTitulo(e.target.value)}
              placeholder="Nombre del juego"
              className={`w-full rounded-xl px-3 py-2 border text-sm focus:outline-none ${
                esOscuro
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>

          <div className="relative" ref={selectorCatNuevoRef}>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="block text-xs font-semibold">
                Categoría o género
              </label>
              {categoriasSeleccionadasNuevo.length > 0 && (
                <button
                  type="button"
                  onClick={onLimpiarCategoriasNuevo}
                  className="text-[11px] font-bold opacity-70 hover:opacity-100 underline"
                >
                  Limpiar
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onAlternarDesplegableCategorias}
              className={`w-full rounded-xl px-3 py-2 border text-sm text-left flex items-center justify-between gap-2 focus:outline-none ${
                esOscuro
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            >
              <span className="truncate">
                {categoriasSeleccionadasNuevo.length > 0
                  ? unirCategoriasConBarras(categoriasSeleccionadasNuevo)
                  : "Elegí una o varias..."}
              </span>
              <span className="text-xs opacity-65 shrink-0">
                {mostrarDesplegableCategorias ? "▲" : "▼"}
              </span>
            </button>

            {mostrarDesplegableCategorias && (
              <div
                className={`absolute z-30 left-0 right-0 mt-1 rounded-2xl border p-2.5 shadow-xl space-y-2 ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-slate-100"
                    : "bg-white border-purple-100 text-slate-800"
                }`}
              >
                <input
                  type="text"
                  value={filtroCategoriasNuevo}
                  onChange={(e) =>
                    onCambiarFiltroCategoriasNuevo(e.target.value)
                  }
                  placeholder="Filtrar categoría..."
                  className={`w-full rounded-xl px-2.5 py-1.5 border text-xs focus:outline-none ${
                    esOscuro
                      ? "bg-slate-800 border-slate-700 text-white"
                      : "bg-slate-50 border-slate-200 text-slate-800"
                  }`}
                />

                <div className="max-h-44 overflow-y-auto flex flex-wrap gap-1.5 pr-0.5">
                  {categoriasFiltradasNuevo.map((cat) => {
                    const activa = categoriasSeleccionadasNuevo.some(
                      (c) => claveCategoria(c) === claveCategoria(cat),
                    );
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => onAlternarCategoriaNuevo(cat)}
                        className={`rounded-xl px-2.5 py-1 text-xs font-bold border transition-all ${
                          activa
                            ? acentoActual.botonPrimario
                            : esOscuro
                              ? "bg-slate-800/90 border-slate-700 text-slate-200 hover:bg-slate-800"
                              : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-purple-50"
                        }`}
                      >
                        {activa ? `✓ ${cat}` : cat}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-200/20">
                  <span className="text-[11px] opacity-70 truncate">
                    {categoriasSeleccionadasNuevo.length > 0
                      ? `Vista: ${unirCategoriasConBarras(categoriasSeleccionadasNuevo)}`
                      : "Sin seleccionar (usará General)"}
                  </span>
                  <button
                    type="button"
                    onClick={onCerrarDesplegableCategorias}
                    className="text-xs font-extrabold underline shrink-0 ml-2"
                  >
                    Listo
                  </button>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Place ID de Roblox (opcional)
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={placeIdConsulta}
                onChange={(e) => onCambiarPlaceIdConsulta(e.target.value)}
                placeholder="Ej: 4924922222 o URL"
                className={`w-full rounded-xl px-3 py-2 border text-sm focus:outline-none ${
                  esOscuro
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              />
              <button
                type="button"
                disabled={buscandoPortada}
                onClick={onBuscarPortadaManual}
                className={`px-2.5 py-2 rounded-xl border text-xs font-bold shrink-0 disabled:opacity-50 ${superficieSub}`}
              >
                {buscandoPortada ? "..." : "Portada"}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              URL de portada / imagen
            </label>
            <input
              type="text"
              value={nuevaImagenUrl}
              onChange={(e) => onCambiarNuevaImagenUrl(e.target.value)}
              placeholder="https://... o se completa sola"
              className={`w-full rounded-xl px-3 py-2 border text-sm focus:outline-none ${
                esOscuro
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>
        </div>

        {estadoPortada && (
          <p
            className={`text-xs font-medium rounded-xl px-3 py-1.5 border ${superficieSub}`}
          >
            {estadoPortada}
          </p>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-[11px] opacity-70">
              Se guarda automáticamente en el catálogo sin duplicados.
            </span>

            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={nuevoEsPendiente}
                onChange={(e) => onCambiarNuevoEsPendiente(e.target.checked)}
                className="rounded border-slate-300"
              />
              Juego pendiente
            </label>
          </div>

          <button
            type="submit"
            disabled={creandoJuego || !nuevoTitulo.trim()}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-2xs transition-all disabled:opacity-50 ${acentoActual.botonPrimario}`}
          >
            {creandoJuego ? "Guardando..." : "Guardar juego"}
          </button>
        </div>
      </form>
    </section>
  );
}
