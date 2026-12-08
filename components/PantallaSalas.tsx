"use client";

import { type FormEvent, type ReactNode } from "react";
import {
  type ColorAcentoId,
  type PreferenciasVisuales,
  type SalaGaming,
} from "@/types/gwom";
import {
  generarContrasenaAleatoria,
  parsearEtiquetaConectado,
} from "@/lib/gwomHelpers";
import {
  AvatarJugador,
  type EstilosColorAcento,
} from "@/components/AvatarJugador";

interface PantallaSalasProps {
  fondoApp: string;
  claseTamanoBase: string;
  superficieCard: string;
  superficieSub: string;
  esOscuro: boolean;
  acentoActual: EstilosColorAcento;
  coloresAcento: Record<ColorAcentoId, EstilosColorAcento>;
  preferenciasActivas: PreferenciasVisuales;
  nombreUsuarioActual: string;
  avatarUsuarioActual: string;
  simboloUsuarioActual: string;
  colorIdentUsuarioActual: ColorAcentoId;
  esAdminActivo: boolean;
  hayUsuarioGoogle: boolean;
  categoriasDisponiblesCount: number;
  modalConfiguracion: ReactNode;
  modalCategoriasAdmin: ReactNode;
  nombreNuevaSala: string;
  contrasenaNuevaSala: string;
  creandoSala: boolean;
  errorCrearSala: string;
  nombreUnirseSala: string;
  contrasenaUnirseSala: string;
  verClaveUnirseSala: boolean;
  uniendoSala: boolean;
  errorUnirseSala: string;
  salasGuardadas: SalaGaming[];
  cargandoSalas: boolean;
  emailKeyActual: string;
  confirmarEliminarSalaId: string | null;
  eliminandoSalaId: string | null;
  onAbrirGestorCategorias: () => void;
  onAbrirConfiguracion: () => void;
  onCambiarCuentaGoogle: () => void;
  onCargarSalas: () => void;
  onSalirAlInicio: () => void;
  onCambiarNombreNuevaSala: (val: string) => void;
  onCambiarContrasenaNuevaSala: (val: string) => void;
  onCrearSala: (e: FormEvent) => void;
  onCambiarNombreUnirseSala: (val: string) => void;
  onCambiarContrasenaUnirseSala: (val: string) => void;
  onAlternarVerClaveUnirse: () => void;
  onUnirseASala: (e: FormEvent) => void;
  onConfirmarEliminarSala: (id: string | null) => void;
  onEliminarSala: (sala: SalaGaming) => void;
  onEntrarASala: (sala: SalaGaming) => void;
  onSeleccionarSalaParaUnirse: (nombreSala: string) => void;
}

/**
 * Pantalla intermedia de creación, unión y listado de salas compartidas.
 */
export function PantallaSalas({
  fondoApp,
  claseTamanoBase,
  superficieCard,
  superficieSub,
  esOscuro,
  acentoActual,
  coloresAcento,
  preferenciasActivas,
  nombreUsuarioActual,
  avatarUsuarioActual,
  simboloUsuarioActual,
  colorIdentUsuarioActual,
  esAdminActivo,
  hayUsuarioGoogle,
  categoriasDisponiblesCount,
  modalConfiguracion,
  modalCategoriasAdmin,
  nombreNuevaSala,
  contrasenaNuevaSala,
  creandoSala,
  errorCrearSala,
  nombreUnirseSala,
  contrasenaUnirseSala,
  verClaveUnirseSala,
  uniendoSala,
  errorUnirseSala,
  salasGuardadas,
  cargandoSalas,
  emailKeyActual,
  confirmarEliminarSalaId,
  eliminandoSalaId,
  onAbrirGestorCategorias,
  onAbrirConfiguracion,
  onCambiarCuentaGoogle,
  onCargarSalas,
  onSalirAlInicio,
  onCambiarNombreNuevaSala,
  onCambiarContrasenaNuevaSala,
  onCrearSala,
  onCambiarNombreUnirseSala,
  onCambiarContrasenaUnirseSala,
  onAlternarVerClaveUnirse,
  onUnirseASala,
  onConfirmarEliminarSala,
  onEliminarSala,
  onEntrarASala,
  onSeleccionarSalaParaUnirse,
}: PantallaSalasProps) {
  return (
    <main
      className={`min-h-screen ${fondoApp} ${claseTamanoBase} p-3 sm:p-8 flex items-center justify-center`}
    >
      {modalConfiguracion}
      {modalCategoriasAdmin}

      <div
        className={`w-full max-w-4xl rounded-3xl border shadow-sm p-4 sm:p-8 space-y-5 sm:space-y-6 ${superficieCard}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/20 pb-5">
          <div className="flex items-start sm:items-center gap-3 sm:gap-3.5 min-w-0">
            <AvatarJugador
              nombre={nombreUsuarioActual}
              avatarUrl={avatarUsuarioActual}
              simbolo={simboloUsuarioActual}
              color={colorIdentUsuarioActual}
              estilosColor={coloresAcento[colorIdentUsuarioActual]}
              oscuro={esOscuro}
              tamano="lg"
            />
            <div className="min-w-0 flex-1">
              <p
                className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-wider truncate ${
                  esOscuro
                    ? acentoActual.textoAcentoOscuro
                    : acentoActual.textoAcentoClaro
                }`}
              >
                Gaming With Our Memories · Salas Compartidas
              </p>
              <h1 className="text-xl sm:text-3xl font-extrabold leading-tight mt-0.5">
                {esAdminActivo
                  ? "Panel de Administración de Salas"
                  : "Creá o unite a una sala"}
              </h1>
              <p className="text-xs opacity-75 mt-1 leading-relaxed">
                {simboloUsuarioActual} {nombreUsuarioActual}
                {esAdminActivo
                  ? " · Control total de salas y categorías"
                  : ` · Tema: ${preferenciasActivas.tema} · Color: ${acentoActual.etiqueta}`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:flex-wrap w-full sm:w-auto">
            {esAdminActivo && (
              <button
                type="button"
                onClick={onAbrirGestorCategorias}
                className="col-span-2 sm:col-span-1 px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-bold border border-blue-400/50 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 transition-colors cursor-pointer text-center"
              >
                🏷️ Categorías ({categoriasDisponiblesCount})
              </button>
            )}
            <button
              type="button"
              onClick={onAbrirConfiguracion}
              className="px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-bold border border-purple-300/40 bg-purple-500/10 hover:bg-purple-500/20 transition-colors cursor-pointer text-center"
            >
              ⚙️ Configuración
            </button>
            {hayUsuarioGoogle && (
              <button
                type="button"
                onClick={onCambiarCuentaGoogle}
                className="px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold border border-slate-300/30 hover:bg-slate-500/10 transition-colors cursor-pointer text-center"
              >
                Cambiar cuenta
              </button>
            )}
            <button
              type="button"
              onClick={onCargarSalas}
              className="px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold border border-slate-300/30 hover:bg-slate-500/10 transition-colors cursor-pointer text-center"
            >
              Actualizar salas
            </button>
            <button
              type="button"
              onClick={onSalirAlInicio}
              className="px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold border border-slate-300/30 opacity-80 hover:opacity-100 hover:bg-slate-500/10 transition-all cursor-pointer text-center"
            >
              Inicio
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <form
            onSubmit={onCrearSala}
            className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${superficieSub}`}
          >
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                Crear una sala nueva
              </h2>
              <p className="text-xs opacity-70 mt-0.5 leading-relaxed">
                Armá un espacio propio y compartí el nombre y clave.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Nombre de la sala
              </label>
              <input
                type="text"
                value={nombreNuevaSala}
                onChange={(e) => onCambiarNombreNuevaSala(e.target.value)}
                placeholder="Ej: Nuestras tardes de Roblox"
                className={`w-full min-w-0 rounded-xl border px-3.5 py-2.5 sm:py-2 text-sm focus:outline-none transition-colors ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Contraseña de la sala
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={contrasenaNuevaSala}
                  onChange={(e) => onCambiarContrasenaNuevaSala(e.target.value)}
                  placeholder="Contraseña o Generar clave"
                  className={`flex-1 min-w-0 rounded-xl border px-3.5 py-2.5 sm:py-2 text-sm font-mono focus:outline-none transition-colors ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                />
                <button
                  type="button"
                  onClick={() =>
                    onCambiarContrasenaNuevaSala(generarContrasenaAleatoria())
                  }
                  className={`px-3.5 py-2.5 sm:py-2 rounded-xl border text-xs font-bold shrink-0 cursor-pointer transition-all ${
                    esOscuro
                      ? coloresAcento[preferenciasActivas.colorPrincipal]
                          .pillOscuro
                      : coloresAcento[preferenciasActivas.colorPrincipal]
                          .pillClaro
                  }`}
                >
                  Generar clave
                </button>
              </div>
            </div>

            {errorCrearSala && (
              <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                {errorCrearSala}
              </p>
            )}

            <button
              type="submit"
              disabled={creandoSala}
              className={`w-full rounded-xl px-4 py-3 sm:py-2.5 min-h-[44px] text-sm font-bold shadow-xs transition-all disabled:opacity-50 cursor-pointer ${acentoActual.botonPrimario}`}
            >
              {creandoSala ? "Creando sala..." : "Crear y entrar a la sala"}
            </button>
          </form>

          <form
            onSubmit={onUnirseASala}
            className={`rounded-2xl border p-5 space-y-4 ${superficieSub}`}
          >
            <div>
              <h2 className="text-lg font-bold">Unirse a una sala</h2>
              <p className="text-xs opacity-70 mt-0.5">
                Ingresá el nombre de la sala y su contraseña para entrar.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Nombre de la sala
              </label>
              <input
                type="text"
                value={nombreUnirseSala}
                onChange={(e) => onCambiarNombreUnirseSala(e.target.value)}
                placeholder="Nombre exacto de la sala"
                className={`w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                  esOscuro
                    ? "bg-slate-900 border-slate-700 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Contraseña de la sala
              </label>
              <div className="flex gap-1.5">
                <input
                  type={verClaveUnirseSala ? "text" : "password"}
                  value={contrasenaUnirseSala}
                  onChange={(e) =>
                    onCambiarContrasenaUnirseSala(e.target.value)
                  }
                  placeholder="Ingresá la contraseña"
                  className={`flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-white"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                />
                <button
                  type="button"
                  onClick={onAlternarVerClaveUnirse}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold shrink-0 ${
                    esOscuro
                      ? "bg-slate-900 border-slate-700 text-slate-200"
                      : "bg-white border-slate-200 text-slate-700"
                  }`}
                >
                  {verClaveUnirseSala ? "Ocultar" : "Ver"}
                </button>
              </div>
            </div>

            {errorUnirseSala && (
              <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                {errorUnirseSala}
              </p>
            )}

            <button
              type="submit"
              disabled={uniendoSala}
              className="w-full rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-all"
            >
              {uniendoSala ? "Verificando..." : "Unirse a la sala"}
            </button>
          </form>
        </div>

        <section className="border-t border-slate-200/20 pt-5 space-y-3">
          <h3 className="text-sm font-bold">
            Salas ya creadas ({salasGuardadas.length})
          </h3>

          {cargandoSalas ? (
            <p className="text-xs opacity-70">Cargando salas...</p>
          ) : salasGuardadas.length === 0 ? (
            <p className="text-xs opacity-70">
              Todavía no hay salas creadas. Creá la primera arriba.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {salasGuardadas.map((sala) => {
                const creadorParsed = parsearEtiquetaConectado(
                  sala.creadaPor || "Usuario",
                );
                const esMiSala = emailKeyActual
                  ? Boolean(creadorParsed.emailKey) &&
                    creadorParsed.emailKey === emailKeyActual
                  : creadorParsed.apodo.trim().toLowerCase() ===
                    nombreUsuarioActual.trim().toLowerCase();

                const puedeGestionarSala = esMiSala || esAdminActivo;

                return (
                  <div
                    key={sala.id}
                    className={`rounded-2xl border p-4 flex items-center justify-between gap-3 ${superficieSub}`}
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">
                        {sala.nombre}
                      </p>
                      <p className="text-xs opacity-75 flex items-center gap-1 mt-0.5 truncate">
                        <span>Creada por:</span>
                        <span>{creadorParsed.simbolo}</span>
                        <span className="font-semibold">
                          {creadorParsed.apodo}
                        </span>
                      </p>
                      {puedeGestionarSala && (
                        <p className="text-[11px] font-mono opacity-80 mt-0.5">
                          Clave: {sala.contrasena}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {puedeGestionarSala && (
                        <>
                          {confirmarEliminarSalaId === sala.id ? (
                            <>
                              <button
                                type="button"
                                disabled={eliminandoSalaId === sala.id}
                                onClick={() => onEliminarSala(sala)}
                                className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-xs font-bold text-white"
                              >
                                {eliminandoSalaId === sala.id
                                  ? "Borrando..."
                                  : "Confirmar"}
                              </button>
                              <button
                                type="button"
                                onClick={() => onConfirmarEliminarSala(null)}
                                className="px-2 py-1.5 rounded-xl border border-slate-300/40 text-xs font-semibold"
                              >
                                No
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onConfirmarEliminarSala(sala.id)}
                              className="px-2.5 py-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-semibold"
                            >
                              Eliminar
                            </button>
                          )}
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (puedeGestionarSala) {
                            onEntrarASala(sala);
                          } else {
                            onSeleccionarSalaParaUnirse(sala.nombre);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold ${acentoActual.botonPrimario}`}
                      >
                        {puedeGestionarSala ? "Entrar" : "Seleccionar"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
