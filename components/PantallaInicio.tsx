"use client";

import { type FormEvent } from "react";
import { type IntegranteDemo } from "@/types/gwom";
import { type EstilosColorAcento } from "@/components/AvatarJugador";

interface PantallaInicioProps {
  fondoApp: string;
  claseTamanoBase: string;
  superficieCard: string;
  superficieSub: string;
  esOscuro: boolean;
  acentoActual: EstilosColorAcento;
  iniciandoGoogle: boolean;
  authListo: boolean;
  modoAuthCorreo: "login" | "registro";
  apodoRegistroCorreo: string;
  emailCorreo: string;
  passwordCorreo: string;
  enviandoCorreo: boolean;
  mostrarInputAdmin: boolean;
  claveAdminIngresada: string;
  verClaveAdmin: boolean;
  errorAuth: string;
  onContinuarConGoogle: () => void;
  onCambiarModoAuthCorreo: () => void;
  onCambiarApodoRegistro: (val: string) => void;
  onCambiarEmailCorreo: (val: string) => void;
  onCambiarPasswordCorreo: (val: string) => void;
  onSubmitCorreo: (e: FormEvent) => void;
  onEntrarDemo: (integrante: IntegranteDemo) => void;
  onAbrirInputAdmin: () => void;
  onCancelarInputAdmin: () => void;
  onCambiarClaveAdmin: (val: string) => void;
  onAlternarVerClaveAdmin: () => void;
  onIngresarAdmin: (e: FormEvent) => void;
}

/**
 * Pantalla de acceso inicial (Google, correo/contraseña, modo demo y acceso administrador).
 */
export function PantallaInicio({
  fondoApp,
  claseTamanoBase,
  superficieCard,
  superficieSub,
  esOscuro,
  acentoActual,
  iniciandoGoogle,
  authListo,
  modoAuthCorreo,
  apodoRegistroCorreo,
  emailCorreo,
  passwordCorreo,
  enviandoCorreo,
  mostrarInputAdmin,
  claveAdminIngresada,
  verClaveAdmin,
  errorAuth,
  onContinuarConGoogle,
  onCambiarModoAuthCorreo,
  onCambiarApodoRegistro,
  onCambiarEmailCorreo,
  onCambiarPasswordCorreo,
  onSubmitCorreo,
  onEntrarDemo,
  onAbrirInputAdmin,
  onCancelarInputAdmin,
  onCambiarClaveAdmin,
  onAlternarVerClaveAdmin,
  onIngresarAdmin,
}: PantallaInicioProps) {
  return (
    <main
      className={`min-h-screen ${fondoApp} ${claseTamanoBase} flex items-center justify-center p-4 sm:p-6`}
    >
      <div
        className={`w-full max-w-md rounded-3xl border shadow-xl p-7 sm:p-8 text-center space-y-6 ${superficieCard}`}
      >
        <div className="mx-auto w-20 h-20 rounded-3xl border border-purple-200/70 bg-gradient-to-br from-purple-100 via-pink-50 to-sky-100 flex items-center justify-center shadow-xs">
          <span className="text-3xl leading-none select-none">🎮</span>
        </div>

        <div className="space-y-2">
          <h1
            className={`text-3xl font-extrabold tracking-tight ${
              esOscuro
                ? acentoActual.textoAcentoOscuro
                : acentoActual.textoAcentoClaro
            }`}
          >
            Gaming With Our Memories ♥
          </h1>
          <p className="text-sm opacity-75 leading-relaxed">
            Un espacio gamer y romántico para registrar partidas, puntuar
            juegos, compartir opiniones y guardar sus mejores recuerdos.
          </p>
        </div>

        <div className="space-y-4 pt-1">
          <button
            type="button"
            disabled={iniciandoGoogle || !authListo}
            onClick={onContinuarConGoogle}
            className={`w-full flex items-center justify-center gap-3 rounded-2xl px-5 py-3.5 text-sm font-bold shadow-xs transition-all disabled:opacity-60 ${acentoActual.botonPrimario}`}
          >
            <span className="w-6 h-6 rounded-full bg-white text-slate-900 text-xs font-extrabold flex items-center justify-center">
              G
            </span>
            <span>
              {iniciandoGoogle
                ? "Conectando con Google..."
                : "Continuar con Google"}
            </span>
          </button>

          <form
            onSubmit={onSubmitCorreo}
            className={`rounded-2xl border p-3.5 space-y-2.5 text-left ${superficieSub}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">
                {modoAuthCorreo === "login"
                  ? "Correo y contraseña"
                  : "Crear cuenta con correo"}
              </span>
              <button
                type="button"
                onClick={onCambiarModoAuthCorreo}
                className={`text-xs font-bold underline ${
                  esOscuro
                    ? acentoActual.textoAcentoOscuro
                    : acentoActual.textoAcentoClaro
                }`}
              >
                {modoAuthCorreo === "login"
                  ? "Crear cuenta"
                  : "Ya tengo cuenta"}
              </button>
            </div>

            {modoAuthCorreo === "registro" && (
              <input
                type="text"
                value={apodoRegistroCorreo}
                onChange={(e) => onCambiarApodoRegistro(e.target.value)}
                placeholder="Tu apodo (opcional)"
                maxLength={24}
                className={`w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />
            )}

            <input
              type="email"
              value={emailCorreo}
              onChange={(e) => onCambiarEmailCorreo(e.target.value)}
              placeholder="correo@ejemplo.com"
              className={`w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                esOscuro
                  ? "bg-slate-900 border-slate-700 text-white"
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            />

            <input
              type="password"
              value={passwordCorreo}
              onChange={(e) => onCambiarPasswordCorreo(e.target.value)}
              placeholder="Contraseña (mín. 6 caracteres)"
              className={`w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                esOscuro
                  ? "bg-slate-900 border-slate-700 text-white"
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            />

            <button
              type="submit"
              disabled={enviandoCorreo || !authListo}
              className="w-full rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition-all"
            >
              {enviandoCorreo
                ? "Procesando..."
                : modoAuthCorreo === "login"
                  ? "Iniciar sesión con correo"
                  : "Registrar y entrar"}
            </button>
          </form>

          <div className="flex items-center gap-3 text-[11px] font-semibold tracking-wider opacity-50 uppercase">
            <span className="h-px flex-1 bg-current opacity-30" />
            <span>O EXPLORA SIN CUENTA</span>
            <span className="h-px flex-1 bg-current opacity-30" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onEntrarDemo("Usuario 1")}
              className="rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-105 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-xs transition-all"
            >
              ♥ Usuario 1
            </button>

            <button
              type="button"
              onClick={() => onEntrarDemo("Usuario 2")}
              className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-105 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-xs transition-all"
            >
              ★ Usuario 2
            </button>
          </div>

          <div className="pt-3 border-t border-slate-200/30">
            {!mostrarInputAdmin ? (
              <button
                type="button"
                onClick={onAbrirInputAdmin}
                className={`w-full rounded-2xl border px-4 py-2.5 text-xs font-bold transition-all ${superficieSub} opacity-80 hover:opacity-100`}
              >
                🛡️ Administrador
              </button>
            ) : (
              <form
                onSubmit={onIngresarAdmin}
                className="space-y-2.5 text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold opacity-85">
                    🛡️ Acceso Administrador
                  </span>
                  <button
                    type="button"
                    onClick={onCancelarInputAdmin}
                    className="text-xs font-semibold opacity-70 hover:opacity-100"
                  >
                    Cancelar
                  </button>
                </div>

                <div className="flex gap-1.5">
                  <input
                    type={verClaveAdmin ? "text" : "password"}
                    value={claveAdminIngresada}
                    onChange={(e) => onCambiarClaveAdmin(e.target.value)}
                    placeholder="Ingresá la contraseña"
                    autoFocus
                    className={`flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                      esOscuro
                        ? "bg-slate-800 border-slate-700 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-800"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={onAlternarVerClaveAdmin}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold ${superficieSub}`}
                  >
                    {verClaveAdmin ? "Ocultar" : "Ver"}
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all"
                >
                  Entrar como Administrador
                </button>
              </form>
            )}
          </div>
        </div>

        {errorAuth && (
          <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
            {errorAuth}
          </p>
        )}
      </div>
    </main>
  );
}
