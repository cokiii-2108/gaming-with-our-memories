"use client";

import { type FormEvent } from "react";
import {
  CATEGORIAS_LOGRO,
  type CategoriaLogro,
  METRICAS_LOGRO,
  type MetricaLogro,
} from "@/data/logrosRoblox50";
import { type LogroSala } from "@/lib/logrosSala";
import { type EstilosColorAcento } from "@/components/AvatarJugador";

interface ModalLogrosAdminProps {
  esOscuro: boolean;
  acentoActual: EstilosColorAcento;
  superficieSub: string;
  nombreSala: string;
  logrosDefinidosSala: LogroSala[];
  logroEditandoId: string | null;
  iconoLogroDraft: string;
  tituloLogroDraft: string;
  descripcionLogroDraft: string;
  categoriaLogroDraft: CategoriaLogro;
  metricaLogroDraft: MetricaLogro;
  metaLogroDraft: number;
  guardandoLogroAdmin: boolean;
  mensajeAdminLogros: string;
  onCambiarIcono: (val: string) => void;
  onCambiarTitulo: (val: string) => void;
  onCambiarDescripcion: (val: string) => void;
  onCambiarCategoria: (val: CategoriaLogro) => void;
  onCambiarMetrica: (val: MetricaLogro) => void;
  onCambiarMeta: (val: number) => void;
  onCerrar: () => void;
  onCancelarEdicion: () => void;
  onSubmit: (e: FormEvent) => void;
  onPrepararEdicion: (logro: LogroSala) => void;
  onEliminar: (logro: LogroSala) => void;
}

/**
 * Modal exclusivo de Administrador para crear, editar y eliminar logros de la sala.
 */
export function ModalLogrosAdmin({
  esOscuro,
  acentoActual,
  superficieSub,
  nombreSala,
  logrosDefinidosSala,
  logroEditandoId,
  iconoLogroDraft,
  tituloLogroDraft,
  descripcionLogroDraft,
  categoriaLogroDraft,
  metricaLogroDraft,
  metaLogroDraft,
  guardandoLogroAdmin,
  mensajeAdminLogros,
  onCambiarIcono,
  onCambiarTitulo,
  onCambiarDescripcion,
  onCambiarCategoria,
  onCambiarMetrica,
  onCambiarMeta,
  onCerrar,
  onCancelarEdicion,
  onSubmit,
  onPrepararEdicion,
  onEliminar,
}: ModalLogrosAdminProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`w-full max-w-2xl rounded-3xl border shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto ${
          esOscuro
            ? "bg-slate-900 border-slate-700 text-slate-100"
            : "bg-white border-purple-100 text-slate-800"
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/20 pb-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
              🛡️ Exclusivo Administrador · {nombreSala}
            </p>
            <h2 className="text-xl font-extrabold mt-0.5">
              Gestionar Logros ({logrosDefinidosSala.length})
            </h2>
            <p className="text-xs opacity-70 mt-0.5">
              Agregá logros nuevos, editá los existentes o quitá logros solo en
              esta sala.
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
          onSubmit={onSubmit}
          className={`rounded-2xl border p-4 space-y-3 ${superficieSub}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider opacity-85">
              {logroEditandoId ? "Modificar logro" : "Crear nuevo logro"}
            </span>
            {logroEditandoId && (
              <button
                type="button"
                onClick={onCancelarEdicion}
                className="text-xs underline opacity-75 hover:opacity-100"
              >
                Cancelar edición
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Ícono
              </label>
              <input
                type="text"
                value={iconoLogroDraft}
                onChange={(e) => onCambiarIcono(e.target.value)}
                maxLength={6}
                className={`w-full rounded-xl border px-3 py-2 text-sm text-center ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold mb-1">
                Título del logro
              </label>
              <input
                type="text"
                value={tituloLogroDraft}
                onChange={(e) => onCambiarTitulo(e.target.value)}
                placeholder="Ej: Maestros de la Ruleta"
                className={`w-full rounded-xl border px-3 py-2 text-sm ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">
              Descripción
            </label>
            <input
              type="text"
              value={descripcionLogroDraft}
              onChange={(e) => onCambiarDescripcion(e.target.value)}
              placeholder="Ej: Completar 15 juegos jugados en la sala."
              className={`w-full rounded-xl border px-3 py-2 text-sm ${
                esOscuro
                  ? "bg-slate-900 border-slate-700 text-white"
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Categoría
              </label>
              <select
                value={categoriaLogroDraft}
                onChange={(e) =>
                  onCambiarCategoria(e.target.value as CategoriaLogro)
                }
                className={`w-full rounded-xl border px-2.5 py-2 text-xs font-bold ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                {CATEGORIAS_LOGRO.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Métrica
              </label>
              <select
                value={metricaLogroDraft}
                onChange={(e) =>
                  onCambiarMetrica(e.target.value as MetricaLogro)
                }
                className={`w-full rounded-xl border px-2.5 py-2 text-xs font-bold ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                {METRICAS_LOGRO.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.etiqueta}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Meta
              </label>
              <input
                type="number"
                min={1}
                value={metaLogroDraft}
                onChange={(e) =>
                  onCambiarMeta(Math.max(1, Number(e.target.value) || 1))
                }
                className={`w-full rounded-xl border px-3 py-2 text-sm ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={guardandoLogroAdmin || !tituloLogroDraft.trim()}
              className={`rounded-xl px-4 py-2 text-xs font-bold shadow-xs disabled:opacity-50 ${acentoActual.botonPrimario}`}
            >
              {guardandoLogroAdmin
                ? "Guardando..."
                : logroEditandoId
                  ? "Guardar cambios"
                  : "+ Agregar logro"}
            </button>
          </div>
        </form>

        {mensajeAdminLogros && (
          <p className="text-xs font-bold rounded-xl border px-3 py-2 bg-amber-500/10 border-amber-500/30 text-amber-300">
            {mensajeAdminLogros}
          </p>
        )}

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {logrosDefinidosSala.map((logro) => (
            <div
              key={logro.id}
              className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-3 ${superficieSub}`}
            >
              <div className="min-w-0">
                <p className="text-xs font-extrabold truncate">
                  {logro.icono} {logro.titulo}{" "}
                  <span className="opacity-65 font-semibold">
                    (Meta: {logro.meta} · {logro.metrica})
                  </span>
                </p>
                <p className="text-[11px] opacity-75 truncate">
                  {logro.descripcion}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onPrepararEdicion(logro)}
                  className="px-2.5 py-1 rounded-lg border border-slate-400/30 text-xs font-bold hover:bg-purple-500/15"
                >
                  ✎
                </button>
                <button
                  type="button"
                  disabled={guardandoLogroAdmin}
                  onClick={() => onEliminar(logro)}
                  className="px-2.5 py-1 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs font-bold hover:bg-rose-500/20 disabled:opacity-40"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
