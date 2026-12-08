"use client";

import { type FormEvent } from "react";
import { claveCategoria } from "@/data/categoriasRoblox50";
import { type EstilosColorAcento } from "@/components/AvatarJugador";

interface ModalCategoriasAdminProps {
  esOscuro: boolean;
  acentoActual: EstilosColorAcento;
  superficieSub: string;
  categoriasDisponibles: string[];
  nuevaCategoriaAdmin: string;
  categoriaAEditarClave: string;
  nombreEditadoCategoriaAdmin: string;
  guardandoCategoriaAdmin: boolean;
  mensajeAdminCategorias: string;
  onCambiarNuevaCategoria: (val: string) => void;
  onCambiarNombreEditado: (val: string) => void;
  onSeleccionarParaEditar: (clave: string, nombre: string) => void;
  onCancelarEdicion: () => void;
  onCerrar: () => void;
  onAgregar: (e: FormEvent) => void;
  onModificar: (e: FormEvent) => void;
  onEliminar: (cat: string) => void;
}

/**
 * Modal exclusivo de Administrador para crear, renombrar y eliminar categorías globales.
 */
export function ModalCategoriasAdmin({
  esOscuro,
  acentoActual,
  superficieSub,
  categoriasDisponibles,
  nuevaCategoriaAdmin,
  categoriaAEditarClave,
  nombreEditadoCategoriaAdmin,
  guardandoCategoriaAdmin,
  mensajeAdminCategorias,
  onCambiarNuevaCategoria,
  onCambiarNombreEditado,
  onSeleccionarParaEditar,
  onCancelarEdicion,
  onCerrar,
  onAgregar,
  onModificar,
  onEliminar,
}: ModalCategoriasAdminProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`w-full max-w-xl rounded-3xl border shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto ${
          esOscuro
            ? "bg-slate-900 border-slate-700 text-slate-100"
            : "bg-white border-purple-100 text-slate-800"
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/20 pb-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-blue-400">
              🛡️ Exclusivo Administrador
            </p>
            <h2 className="text-xl font-extrabold mt-0.5">
              Gestionar Categorías ({categoriasDisponibles.length})
            </h2>
            <p className="text-xs opacity-70 mt-0.5">
              Agregá nuevas categorías, modificá nombres existentes o eliminá
              las que no quieras usar.
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-xl px-2.5 py-1.5 text-xs font-bold opacity-70 hover:opacity-100 border border-slate-300/30"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={onAgregar}
          className={`rounded-2xl border p-4 space-y-2.5 ${superficieSub}`}
        >
          <label className="block text-xs font-extrabold uppercase tracking-wider opacity-80">
            Agregar nueva categoría
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={nuevaCategoriaAdmin}
              onChange={(e) => onCambiarNuevaCategoria(e.target.value)}
              placeholder="Ej: Cooperativo, Battle Royale, Ritmo..."
              className={`flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                esOscuro
                  ? "bg-slate-900 border-slate-700 text-white"
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            />
            <button
              type="submit"
              disabled={
                guardandoCategoriaAdmin || !nuevaCategoriaAdmin.trim()
              }
              className={`rounded-xl px-4 py-2 text-xs font-bold shadow-xs disabled:opacity-50 ${acentoActual.botonPrimario}`}
            >
              + Agregar
            </button>
          </div>
        </form>

        {categoriaAEditarClave && (
          <form
            onSubmit={onModificar}
            className={`rounded-2xl border p-4 space-y-2.5 ${superficieSub}`}
          >
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider opacity-80">
                Modificar categoría seleccionada
              </label>
              <button
                type="button"
                onClick={onCancelarEdicion}
                className="text-xs underline opacity-75 hover:opacity-100"
              >
                Cancelar edición
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={nombreEditadoCategoriaAdmin}
                onChange={(e) => onCambiarNombreEditado(e.target.value)}
                placeholder="Nuevo nombre de la categoría"
                className={`flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />
              <button
                type="submit"
                disabled={
                  guardandoCategoriaAdmin ||
                  !nombreEditadoCategoriaAdmin.trim()
                }
                className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-bold shadow-xs disabled:opacity-50"
              >
                Guardar cambio
              </button>
            </div>
          </form>
        )}

        {mensajeAdminCategorias && (
          <p className="text-xs font-bold rounded-xl border px-3 py-2 bg-blue-500/10 border-blue-500/30 text-blue-400">
            {mensajeAdminCategorias}
          </p>
        )}

        <div className="space-y-2">
          <p className="text-xs font-bold opacity-75">
            Tocá ✎ para modificar o ✕ para eliminar una categoría:
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-64 overflow-y-auto p-1">
            {categoriasDisponibles.map((cat) => {
              const clave = claveCategoria(cat);
              const enEdicion = categoriaAEditarClave === clave;
              return (
                <div
                  key={cat}
                  className={`inline-flex items-center rounded-xl border text-xs font-bold overflow-hidden ${
                    enEdicion
                      ? acentoActual.bordeActivo
                      : esOscuro
                        ? "bg-slate-800 border-slate-700 text-slate-200"
                        : "bg-slate-50 border-slate-200 text-slate-700"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSeleccionarParaEditar(clave, cat)}
                    className="px-2.5 py-1.5 hover:bg-purple-500/15 transition-colors"
                    title={`Modificar "${cat}"`}
                  >
                    ✎ {cat}
                  </button>
                  <button
                    type="button"
                    disabled={guardandoCategoriaAdmin}
                    onClick={() => onEliminar(cat)}
                    className="px-2.5 py-1.5 border-l border-slate-400/20 text-rose-400 hover:bg-rose-500/20 disabled:opacity-40 transition-colors"
                    title={`Eliminar "${cat}"`}
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
