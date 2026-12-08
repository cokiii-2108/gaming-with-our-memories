"use client";

import { type FormEvent } from "react";
import {
  type ColorAcentoId,
  type IconoJugadorId,
  ICONOS_JUGADOR,
  type ModoTema,
  type TamanoFuente,
} from "@/types/gwom";
import { obtenerSimboloIcono } from "@/lib/gwomHelpers";
import {
  AvatarJugador,
  type EstilosColorAcento,
} from "@/components/AvatarJugador";

interface ModalConfiguracionProps {
  esOscuro: boolean;
  esAdminActivo: boolean;
  emailKeyActual: string;
  acentoActual: EstilosColorAcento;
  coloresAcento: Record<ColorAcentoId, EstilosColorAcento>;
  apodoDraft: string;
  avatarUrlDraft: string;
  iconoDraft: IconoJugadorId;
  colorIdentDraft: ColorAcentoId;
  colorPrincipalDraft: ColorAcentoId;
  temaDraft: ModoTema;
  tamanoFuenteDraft: TamanoFuente;
  errorPerfil: string;
  mensajeGuardadoConfig: string;
  guardandoPerfil: boolean;
  onCambiarApodo: (val: string) => void;
  onCambiarAvatarUrl: (val: string) => void;
  onCambiarIcono: (val: IconoJugadorId) => void;
  onCambiarColorIdent: (val: ColorAcentoId) => void;
  onCambiarTema: (val: ModoTema) => void;
  onCambiarColorPrincipal: (val: ColorAcentoId) => void;
  onCambiarTamanoFuente: (val: TamanoFuente) => void;
  onCerrar: () => void;
  onGuardar: (e: FormEvent) => void;
}

/**
 * Modal de configuración personal de perfil, tema, color principal y tamaño de texto.
 */
export function ModalConfiguracion({
  esOscuro,
  esAdminActivo,
  emailKeyActual,
  acentoActual,
  coloresAcento,
  apodoDraft,
  avatarUrlDraft,
  iconoDraft,
  colorIdentDraft,
  colorPrincipalDraft,
  temaDraft,
  tamanoFuenteDraft,
  errorPerfil,
  mensajeGuardadoConfig,
  guardandoPerfil,
  onCambiarApodo,
  onCambiarAvatarUrl,
  onCambiarIcono,
  onCambiarColorIdent,
  onCambiarTema,
  onCambiarColorPrincipal,
  onCambiarTamanoFuente,
  onCerrar,
  onGuardar,
}: ModalConfiguracionProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`w-full max-w-lg rounded-3xl border shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto ${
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
              {esAdminActivo
                ? "Perfil Administrador"
                : emailKeyActual
                  ? `Independiente para ${emailKeyActual}`
                  : "Preferencias de tu perfil"}
            </p>
            <h2 className="text-xl font-extrabold mt-0.5">
              Configuración y Personalización
            </h2>
            <p className="text-xs opacity-70 mt-0.5">
              Estos ajustes son propios de tu cuenta y no cambian la pantalla de
              la otra persona.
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

        <form onSubmit={onGuardar} className="space-y-5">
          {!esAdminActivo && (
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider opacity-75">
                Identidad y perfil
              </h3>

              <div className="flex items-center gap-3.5">
                <AvatarJugador
                  nombre={apodoDraft || "Jugador"}
                  avatarUrl={avatarUrlDraft}
                  simbolo={obtenerSimboloIcono(iconoDraft)}
                  color={colorIdentDraft}
                  estilosColor={coloresAcento[colorIdentDraft]}
                  oscuro={esOscuro}
                  tamano="lg"
                />
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Apodo
                    </label>
                    <input
                      type="text"
                      value={apodoDraft}
                      onChange={(e) => onCambiarApodo(e.target.value)}
                      maxLength={24}
                      className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none ${
                        esOscuro
                          ? "bg-slate-800 border-slate-700 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      URL de avatar (opcional)
                    </label>
                    <input
                      type="text"
                      value={avatarUrlDraft}
                      onChange={(e) => onCambiarAvatarUrl(e.target.value)}
                      placeholder="https://..."
                      className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none ${
                        esOscuro
                          ? "bg-slate-800 border-slate-700 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="block text-xs font-semibold mb-1.5">
                    Ícono
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {ICONOS_JUGADOR.map((ic) => {
                      const sel = iconoDraft === ic.id;
                      return (
                        <button
                          key={ic.id}
                          type="button"
                          onClick={() => onCambiarIcono(ic.id)}
                          className={`rounded-xl border py-2 text-center transition-all ${
                            sel
                              ? coloresAcento[colorPrincipalDraft].bordeActivo
                              : esOscuro
                                ? "border-slate-700 bg-slate-800/60"
                                : "border-slate-200 bg-slate-50/70"
                          }`}
                        >
                          <span className="text-base">{ic.simbolo}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold mb-1.5">
                    Color identificativo
                  </span>
                  <div className="flex items-center gap-2 pt-1">
                    {(
                      [
                        "azul",
                        "verde",
                        "celeste",
                        "violeta",
                        "rosa",
                      ] as ColorAcentoId[]
                    ).map((colId) => {
                      const sel = colorIdentDraft === colId;
                      return (
                        <button
                          key={colId}
                          type="button"
                          title={coloresAcento[colId].etiqueta}
                          onClick={() => onCambiarColorIdent(colId)}
                          className={`w-7 h-7 rounded-full ${coloresAcento[colId].swatch} transition-transform ${
                            sel
                              ? "scale-115 ring-2 ring-offset-2 ring-amber-400"
                              : "opacity-80 hover:opacity-100"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3 border-t border-slate-200/20 pt-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider opacity-75">
              Apariencia de tu interfaz
            </h3>

            <div>
              <span className="block text-xs font-semibold mb-1.5">
                Modo de tema
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    ["claro", "☀️ Modo Claro"],
                    ["oscuro", "🌙 Modo Oscuro"],
                  ] as Array<[ModoTema, string]>
                ).map(([idTema, labelTema]) => {
                  const sel = temaDraft === idTema;
                  return (
                    <button
                      key={idTema}
                      type="button"
                      onClick={() => onCambiarTema(idTema)}
                      className={`rounded-2xl border py-2.5 px-3 text-xs font-bold transition-all ${
                        sel
                          ? coloresAcento[colorPrincipalDraft].bordeActivo
                          : esOscuro
                            ? "border-slate-700 bg-slate-800/60"
                            : "border-slate-200 bg-slate-50/70"
                      }`}
                    >
                      {labelTema}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold mb-1.5">
                Color principal
              </span>
              <div className="grid grid-cols-5 gap-2">
                {(
                  [
                    "azul",
                    "verde",
                    "celeste",
                    "violeta",
                    "rosa",
                  ] as ColorAcentoId[]
                ).map((colId) => {
                  const info = coloresAcento[colId];
                  const sel = colorPrincipalDraft === colId;
                  return (
                    <button
                      key={colId}
                      type="button"
                      onClick={() => onCambiarColorPrincipal(colId)}
                      className={`rounded-2xl border py-2 px-2 flex flex-col items-center gap-1 text-[11px] font-bold transition-all ${
                        sel
                          ? info.bordeActivo
                          : esOscuro
                            ? "border-slate-700 bg-slate-800/60"
                            : "border-slate-200 bg-slate-50/70"
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full ${info.swatch}`} />
                      <span>{info.etiqueta}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold mb-1.5">
                Tamaño de texto
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["pequena", "Pequeño"],
                    ["normal", "Normal"],
                    ["grande", "Grande"],
                  ] as Array<[TamanoFuente, string]>
                ).map(([tamId, labelTam]) => {
                  const sel = tamanoFuenteDraft === tamId;
                  return (
                    <button
                      key={tamId}
                      type="button"
                      onClick={() => onCambiarTamanoFuente(tamId)}
                      className={`rounded-xl border py-2 text-xs font-bold transition-all ${
                        sel
                          ? coloresAcento[colorPrincipalDraft].bordeActivo
                          : esOscuro
                            ? "border-slate-700 bg-slate-800/60"
                            : "border-slate-200 bg-slate-50/70"
                      }`}
                    >
                      {labelTam}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {errorPerfil && (
            <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
              {errorPerfil}
            </p>
          )}

          {mensajeGuardadoConfig && (
            <p className="text-xs font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
              {mensajeGuardadoConfig}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCerrar}
              className="rounded-xl border border-slate-300/30 px-4 py-2 text-xs font-bold opacity-80 hover:opacity-100"
            >
              Cerrar
            </button>
            <button
              type="submit"
              disabled={guardandoPerfil}
              className={`rounded-xl px-5 py-2 text-xs font-bold shadow-sm disabled:opacity-50 ${
                coloresAcento[colorPrincipalDraft].botonPrimario
              }`}
            >
              {guardandoPerfil ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
