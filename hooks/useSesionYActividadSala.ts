import { useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import {
  idSeguroDocumento,
  normalizarActividad,
  normalizarColor,
  normalizarEmail,
  normalizarIcono,
  normalizarPreferencias,
  normalizarUrlSegura,
  obtenerHoraActual,
  obtenerSimboloIcono,
  formatearEtiquetaConectado,
  parsearEtiquetaConectado,
  sincronizarListaConectados,
} from "@/lib/gwomHelpers";
import {
  CLAVE_ADMIN,
  PREFS_POR_DEFECTO,
  STORAGE_ADMIN_KEY,
  STORAGE_DEMO_USER_KEY,
  STORAGE_PERFIL_EMAIL_PREFIX,
  STORAGE_SALA_ACTIVA_KEY,
  type ColorAcentoId,
  type EventoSala,
  type IntegranteDemo,
  type PerfilJugador,
  type PreferenciasVisuales,
  type SalaGaming,
  type TamanoFuente,
  type ModoTema,
} from "@/types/gwom";

function obtenerCodigoError(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) {
    return String(error.code ?? "");
  }
  return "";
}

export function useSesionYActividadSala() {
  const [usuarioGoogle, setUsuarioGoogle] = useState<User | null>(null);
  const [authListo, setAuthListo] = useState<boolean>(false);
  const [modoDemoActivo, setModoDemoActivo] = useState<boolean>(false);
  const [integranteActivo, setIntegranteActivo] =
    useState<IntegranteDemo>("Usuario 1");
  const [errorAuth, setErrorAuth] = useState<string>("");
  const [iniciandoGoogle, setIniciandoGoogle] = useState<boolean>(false);
  const [modoAuthCorreo, setModoAuthCorreo] = useState<"login" | "registro">(
    "login",
  );
  const [emailCorreo, setEmailCorreo] = useState<string>("");
  const [passwordCorreo, setPasswordCorreo] = useState<string>("");
  const [apodoRegistroCorreo, setApodoRegistroCorreo] = useState<string>("");
  const [enviandoCorreo, setEnviandoCorreo] = useState<boolean>(false);
  const [esAdminActivo, setEsAdminActivo] = useState<boolean>(false);
  const [mostrarInputAdmin, setMostrarInputAdmin] = useState<boolean>(false);
  const [claveAdminIngresada, setClaveAdminIngresada] = useState<string>("");
  const [verClaveAdmin, setVerClaveAdmin] = useState<boolean>(false);
  const [perfilActual, setPerfilActual] = useState<PerfilJugador | null>(null);
  const [prefsDemo, setPrefsDemo] = useState<
    Record<IntegranteDemo, PreferenciasVisuales>
  >({
    "Usuario 1": {
      colorPrincipal: "rosa",
      tema: "claro",
      tamanoFuente: "normal",
    },
    "Usuario 2": {
      colorPrincipal: "azul",
      tema: "oscuro",
      tamanoFuente: "normal",
    },
  });
  const [prefsAdmin, setPrefsAdmin] = useState<PreferenciasVisuales>({
    colorPrincipal: "azul",
    tema: "oscuro",
    tamanoFuente: "normal",
  });
  const [panelConfigAbierto, setPanelConfigAbierto] = useState<boolean>(false);
  const [apodoDraft, setApodoDraft] = useState<string>("");
  const [avatarUrlDraft, setAvatarUrlDraft] = useState<string>("");
  const [iconoDraft, setIconoDraft] = useState<PerfilJugador["icono"]>(
    "estrella",
  );
  const [colorIdentDraft, setColorIdentDraft] =
    useState<ColorAcentoId>("violeta");
  const [colorPrincipalDraft, setColorPrincipalDraft] =
    useState<ColorAcentoId>("violeta");
  const [temaDraft, setTemaDraft] = useState<ModoTema>("claro");
  const [tamanoFuenteDraft, setTamanoFuenteDraft] =
    useState<TamanoFuente>("normal");
  const [errorPerfil, setErrorPerfil] = useState<string>("");
  const [mensajeGuardadoConfig, setMensajeGuardadoConfig] =
    useState<string>("");
  const [guardandoPerfil, setGuardandoPerfil] = useState<boolean>(false);
  const [salaActiva, setSalaActiva] = useState<SalaGaming | null>(null);
  const [salasGuardadas, setSalasGuardadas] = useState<SalaGaming[]>([]);
  const [cargandoSalas, setCargandoSalas] = useState<boolean>(false);

  const emailKeyActual = normalizarEmail(usuarioGoogle?.email);
  const tieneUsuarioSeleccionado =
    Boolean(usuarioGoogle) || modoDemoActivo || esAdminActivo;

  const preferenciasActivas: PreferenciasVisuales = useMemo(() => {
    if (esAdminActivo) {
      return prefsAdmin;
    }
    if (usuarioGoogle && perfilActual) {
      return perfilActual.preferencias;
    }
    return prefsDemo[integranteActivo] ?? PREFS_POR_DEFECTO;
  }, [
    esAdminActivo,
    prefsAdmin,
    usuarioGoogle,
    perfilActual,
    prefsDemo,
    integranteActivo,
  ]);

  const esOscuro = preferenciasActivas.tema === "oscuro";
  const claseTamanoBase =
    preferenciasActivas.tamanoFuente === "pequena"
      ? "text-[13px]"
      : preferenciasActivas.tamanoFuente === "grande"
        ? "text-[16px]"
        : "text-[15px]";

  const nombreUsuarioActual = esAdminActivo
    ? "Administrador"
    : perfilActual?.apodo ||
      (usuarioGoogle
        ? usuarioGoogle.displayName?.trim() ||
          usuarioGoogle.email?.split("@")[0]?.trim() ||
          "Jugador"
        : integranteActivo);

  const avatarUsuarioActual = esAdminActivo
    ? ""
    : perfilActual?.avatarUrl ||
      (usuarioGoogle ? (usuarioGoogle.photoURL ?? "") : "");

  const simboloUsuarioActual = esAdminActivo
    ? "🛡️"
    : perfilActual
      ? obtenerSimboloIcono(perfilActual.icono)
      : modoDemoActivo && integranteActivo === "Usuario 1"
        ? "♥"
        : "★";

  const colorIdentUsuarioActual: ColorAcentoId = esAdminActivo
    ? "azul"
    : perfilActual
      ? perfilActual.colorIdentificativo
      : modoDemoActivo && integranteActivo === "Usuario 1"
        ? "rosa"
        : "azul";

  const etiquetaConectadoActual = useMemo(() => {
    if (esAdminActivo) {
      return "🛡️ Administrador [azul]";
    }
    return formatearEtiquetaConectado({
      emailKey: emailKeyActual,
      apodo: nombreUsuarioActual,
      icono: perfilActual?.icono ?? "estrella",
      colorIdentificativo: colorIdentUsuarioActual,
    });
  }, [
    esAdminActivo,
    emailKeyActual,
    nombreUsuarioActual,
    perfilActual?.icono,
    colorIdentUsuarioActual,
  ]);

  function crearEventoSala(texto: string): EventoSala {
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      actor: nombreUsuarioActual,
      simbolo: simboloUsuarioActual,
      texto,
      hora: obtenerHoraActual(),
    };
  }

  async function registrarActividadSala(salaId: string, texto: string) {
    const nuevoEvento = crearEventoSala(texto);
    setSalaActiva((prev) =>
      prev && prev.id === salaId
        ? {
            ...prev,
            actividadReciente: [nuevoEvento, ...prev.actividadReciente].slice(
              0,
              12,
            ),
          }
        : prev,
    );

    try {
      const salaRef = doc(db, "salas_gaming", salaId);
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(salaRef);
        if (!snap.exists()) return;
        const prevEventos = normalizarActividad(snap.data().actividadReciente);
        transaction.update(salaRef, {
          actividadReciente: [nuevoEvento, ...prevEventos].slice(0, 12),
        });
      });
    } catch (err) {
      console.error("No se pudo registrar actividad en la sala:", err);
    }
  }

  async function sincronizarConectadoEnSalaTransaccion(
    salaId: string,
    etiqueta: string,
    emailKey: string,
    apodo: string,
  ): Promise<string[]> {
    const salaRef = doc(db, "salas_gaming", salaId);
    return await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(salaRef);
      if (!snap.exists()) return [etiqueta];
      const actuales = Array.isArray(snap.data().conectados)
        ? snap.data().conectados.map((u: unknown) => String(u))
        : [];
      const actualizada = sincronizarListaConectados(
        actuales,
        etiqueta,
        emailKey,
        apodo,
      );
      transaction.update(salaRef, { conectados: actualizada });
      return actualizada;
    });
  }

  function abrirPanelConfiguracion() {
    if (esAdminActivo) {
      setApodoDraft("Administrador");
      setAvatarUrlDraft("");
      setIconoDraft("estrella");
      setColorIdentDraft("azul");
      setColorPrincipalDraft(prefsAdmin.colorPrincipal);
      setTemaDraft(prefsAdmin.tema);
      setTamanoFuenteDraft(prefsAdmin.tamanoFuente);
    } else if (perfilActual) {
      setApodoDraft(perfilActual.apodo);
      setAvatarUrlDraft(perfilActual.avatarUrl);
      setIconoDraft(perfilActual.icono);
      setColorIdentDraft(perfilActual.colorIdentificativo);
      setColorPrincipalDraft(perfilActual.preferencias.colorPrincipal);
      setTemaDraft(perfilActual.preferencias.tema);
      setTamanoFuenteDraft(perfilActual.preferencias.tamanoFuente);
    } else if (usuarioGoogle) {
      setApodoDraft(
        usuarioGoogle.displayName?.trim() ||
          usuarioGoogle.email?.split("@")[0]?.trim() ||
          "Jugador",
      );
      setAvatarUrlDraft(normalizarUrlSegura(usuarioGoogle.photoURL ?? ""));
      setIconoDraft("estrella");
      setColorIdentDraft("violeta");
      setColorPrincipalDraft(preferenciasActivas.colorPrincipal);
      setTemaDraft(preferenciasActivas.tema);
      setTamanoFuenteDraft(preferenciasActivas.tamanoFuente);
    } else {
      const actualDemo = prefsDemo[integranteActivo] ?? PREFS_POR_DEFECTO;
      setApodoDraft(integranteActivo);
      setAvatarUrlDraft("");
      setIconoDraft(integranteActivo === "Usuario 1" ? "corazon" : "estrella");
      setColorIdentDraft(integranteActivo === "Usuario 1" ? "rosa" : "azul");
      setColorPrincipalDraft(actualDemo.colorPrincipal);
      setTemaDraft(actualDemo.tema);
      setTamanoFuenteDraft(actualDemo.tamanoFuente);
    }
    setErrorPerfil("");
    setMensajeGuardadoConfig("");
    setPanelConfigAbierto(true);
  }

  async function cargarOCrearPerfilUnicoPorGmail(user: User) {
    const emailKey = normalizarEmail(user.email);
    const apodoInicial =
      user.displayName?.trim() ||
      (emailKey ? emailKey.split("@")[0] : "") ||
      "Jugador";
    const fotoInicial = normalizarUrlSegura(user.photoURL ?? "");

    if (emailKey) {
      try {
        const refPerfil = doc(
          db,
          "perfiles_gmail",
          idSeguroDocumento(emailKey),
        );
        const snap = await getDoc(refPerfil);
        if (snap.exists()) {
          const data = snap.data();
          const perfilExistente: PerfilJugador = {
            emailKey,
            apodo: String(data.apodo ?? apodoInicial).trim() || apodoInicial,
            avatarUrl: normalizarUrlSegura(
              String(data.avatarUrl ?? fotoInicial),
            ),
            icono: normalizarIcono(data.icono),
            colorIdentificativo: normalizarColor(
              data.colorIdentificativo ?? data.color,
            ),
            preferencias: normalizarPreferencias(data.preferencias),
          };
          setPerfilActual(perfilExistente);
          try {
            window.localStorage.setItem(
              `${STORAGE_PERFIL_EMAIL_PREFIX}${emailKey}`,
              JSON.stringify(perfilExistente),
            );
          } catch {
            // ignorar
          }
          return;
        }
      } catch (err) {
        console.error("Error leyendo perfil por email en Firestore:", err);
      }

      try {
        const localRaw = window.localStorage.getItem(
          `${STORAGE_PERFIL_EMAIL_PREFIX}${emailKey}`,
        );
        if (localRaw) {
          const parsed = JSON.parse(localRaw) as Partial<PerfilJugador> & {
            color?: unknown;
          };
          const perfilLocal: PerfilJugador = {
            emailKey,
            apodo: String(parsed.apodo ?? apodoInicial).trim() || apodoInicial,
            avatarUrl: normalizarUrlSegura(
              String(parsed.avatarUrl ?? fotoInicial),
            ),
            icono: normalizarIcono(parsed.icono),
            colorIdentificativo: normalizarColor(
              parsed.colorIdentificativo ?? parsed.color,
            ),
            preferencias: normalizarPreferencias(parsed.preferencias),
          };
          setPerfilActual(perfilLocal);
          return;
        }
      } catch {
        // ignorar
      }
    }

    const perfilNuevo: PerfilJugador = {
      emailKey,
      apodo: apodoInicial.slice(0, 24),
      avatarUrl: fotoInicial,
      icono: "estrella",
      colorIdentificativo: "violeta",
      preferencias: { ...PREFS_POR_DEFECTO },
    };

    setPerfilActual(perfilNuevo);

    if (emailKey) {
      try {
        window.localStorage.setItem(
          `${STORAGE_PERFIL_EMAIL_PREFIX}${emailKey}`,
          JSON.stringify(perfilNuevo),
        );
      } catch {
        // ignorar
      }
      setDoc(
        doc(db, "perfiles_gmail", idSeguroDocumento(emailKey)),
        {
          email: emailKey,
          apodo: perfilNuevo.apodo,
          avatarUrl: perfilNuevo.avatarUrl,
          icono: perfilNuevo.icono,
          colorIdentificativo: perfilNuevo.colorIdentificativo,
          preferencias: perfilNuevo.preferencias,
          actualizadoEn: serverTimestamp(),
        },
        { merge: true },
      ).catch((err) =>
        console.error("No se pudo guardar perfil inicial en Firestore:", err),
      );
    }
  }

  useEffect(() => {
    try {
      const adminGuardado = window.sessionStorage.getItem(STORAGE_ADMIN_KEY);
      if (adminGuardado === "true") {
        setEsAdminActivo(true);
      }

      const demoGuardado = window.sessionStorage.getItem(STORAGE_DEMO_USER_KEY);
      if (demoGuardado === "Usuario 1" || demoGuardado === "Usuario 2") {
        setModoDemoActivo(true);
        setIntegranteActivo(demoGuardado);
      }

      const salaGuardadaRaw = window.sessionStorage.getItem(
        STORAGE_SALA_ACTIVA_KEY,
      );
      if (salaGuardadaRaw) {
        const parsed = JSON.parse(salaGuardadaRaw) as SalaGaming;
        if (parsed && parsed.id && parsed.nombre) {
          setSalaActiva({
            id: parsed.id,
            nombre: parsed.nombre,
            contrasena: parsed.contrasena ?? "",
            creadaPor: parsed.creadaPor ?? "",
            conectados: Array.isArray(parsed.conectados)
              ? parsed.conectados.map((u: unknown) => String(u))
              : [],
            actividadReciente: normalizarActividad(parsed.actividadReciente),
          });
        }
      }
    } catch (error) {
      console.error("Error al restaurar sesión:", error);
    }
  }, []);

  useEffect(() => {
    getRedirectResult(auth)
      .then((resultado) => {
        if (resultado?.user) {
          setEsAdminActivo(false);
          setModoDemoActivo(false);
          setSalaActiva(null);
          cargarOCrearPerfilUnicoPorGmail(resultado.user);
        }
      })
      .catch((err: unknown) => {
        console.error("Error al obtener resultado de redirección:", err);
        const codigo = obtenerCodigoError(err);
        if (codigo) {
          setErrorAuth(`Error de autenticación con Google (${codigo}).`);
        }
      });

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUsuarioGoogle(user);
      setAuthListo(true);

      if (user) {
        cargarOCrearPerfilUnicoPorGmail(user);
      } else {
        setPerfilActual(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    try {
      if (esAdminActivo) {
        window.sessionStorage.setItem(STORAGE_ADMIN_KEY, "true");
      } else {
        window.sessionStorage.removeItem(STORAGE_ADMIN_KEY);
      }
    } catch {
      // ignorar
    }
  }, [esAdminActivo]);

  useEffect(() => {
    try {
      if (modoDemoActivo) {
        window.sessionStorage.setItem(STORAGE_DEMO_USER_KEY, integranteActivo);
      } else {
        window.sessionStorage.removeItem(STORAGE_DEMO_USER_KEY);
      }
    } catch {
      // ignorar
    }
  }, [modoDemoActivo, integranteActivo]);

  useEffect(() => {
    try {
      if (salaActiva) {
        window.sessionStorage.setItem(
          STORAGE_SALA_ACTIVA_KEY,
          JSON.stringify(salaActiva),
        );
      } else {
        window.sessionStorage.removeItem(STORAGE_SALA_ACTIVA_KEY);
      }
    } catch {
      // ignorar
    }
  }, [salaActiva]);

  async function manejarGuardarConfiguracion(e: React.FormEvent) {
    e.preventDefault();
    setErrorPerfil("");
    setMensajeGuardadoConfig("");

    const apodoLimpio = apodoDraft.trim();
    if (!apodoLimpio) {
      setErrorPerfil("Escribí un apodo para tu perfil.");
      return;
    }

    const avatarCrudo = avatarUrlDraft.trim();
    const avatarValidado = normalizarUrlSegura(avatarCrudo);
    if (avatarCrudo && !avatarValidado) {
      setErrorPerfil(
        "Ingresá una URL válida con https:// o dejá el campo vacío.",
      );
      return;
    }

    setGuardandoPerfil(true);
    try {
      const nuevasPrefs: PreferenciasVisuales = {
        colorPrincipal: colorPrincipalDraft,
        tema: temaDraft,
        tamanoFuente: tamanoFuenteDraft,
      };

      if (esAdminActivo) {
        setPrefsAdmin(nuevasPrefs);
      } else if (usuarioGoogle) {
        const perfilEditado: PerfilJugador = {
          emailKey: emailKeyActual,
          apodo: apodoLimpio.slice(0, 24),
          avatarUrl: avatarValidado,
          icono: iconoDraft,
          colorIdentificativo: colorIdentDraft,
          preferencias: nuevasPrefs,
        };

        setPerfilActual(perfilEditado);

        if (emailKeyActual) {
          try {
            window.localStorage.setItem(
              `${STORAGE_PERFIL_EMAIL_PREFIX}${emailKeyActual}`,
              JSON.stringify(perfilEditado),
            );
          } catch {
            // ignorar
          }

          await setDoc(
            doc(db, "perfiles_gmail", idSeguroDocumento(emailKeyActual)),
            {
              email: emailKeyActual,
              apodo: perfilEditado.apodo,
              avatarUrl: perfilEditado.avatarUrl,
              icono: perfilEditado.icono,
              colorIdentificativo: perfilEditado.colorIdentificativo,
              preferencias: perfilEditado.preferencias,
              actualizadoEn: serverTimestamp(),
            },
            { merge: true },
          );
        }

        if (salaActiva) {
          const etiquetaActualizada = formatearEtiquetaConectado(perfilEditado);
          await sincronizarConectadoEnSalaTransaccion(
            salaActiva.id,
            etiquetaActualizada,
            emailKeyActual,
            perfilEditado.apodo,
          );
        }
      } else {
        setPrefsDemo((prev) => ({
          ...prev,
          [integranteActivo]: nuevasPrefs,
        }));
      }

      setMensajeGuardadoConfig("Preferencias guardadas para tu cuenta.");
      setTimeout(() => {
        setPanelConfigAbierto(false);
        setMensajeGuardadoConfig("");
      }, 550);
    } catch (err) {
      console.error("Error al guardar configuración:", err);
      setErrorPerfil("No se pudieron guardar los cambios.");
    } finally {
      setGuardandoPerfil(false);
    }
  }

  async function cargarSalasDisponibles() {
    setCargandoSalas(true);
    try {
      const snapshot = await getDocs(collection(db, "salas_gaming"));
      const lista: SalaGaming[] = snapshot.docs.map((documento) => {
        const data = documento.data();
        return {
          id: documento.id,
          nombre: String(data.nombre ?? ""),
          contrasena: String(data.contrasena ?? ""),
          creadaPor: String(data.creadaPor ?? ""),
          conectados: Array.isArray(data.conectados)
            ? data.conectados.map((u: unknown) => String(u))
            : [],
          actividadReciente: normalizarActividad(data.actividadReciente),
        };
      });
      setSalasGuardadas(lista);
    } catch (error) {
      console.error("Error al cargar salas:", error);
    } finally {
      setCargandoSalas(false);
    }
  }

  useEffect(() => {
    if (tieneUsuarioSeleccionado && !salaActiva) {
      cargarSalasDisponibles();
    }
  }, [tieneUsuarioSeleccionado, salaActiva]);

  useEffect(() => {
    if (!salaActiva || !tieneUsuarioSeleccionado) return;

    const salaRef = doc(db, "salas_gaming", salaActiva.id);

    sincronizarConectadoEnSalaTransaccion(
      salaActiva.id,
      etiquetaConectadoActual,
      emailKeyActual,
      nombreUsuarioActual,
    ).catch((err) =>
      console.error("No se pudo sincronizar usuario conectado:", err),
    );
    const usuarioAuth = auth.currentUser;
    if (usuarioAuth) {
      usuarioAuth
        .getIdToken()
        .then((idToken) =>
          fetch("/api/salas/unirse", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({ salaId: salaActiva.id }),
          }),
        )
        .catch((err) => {
          console.error("No se pudo sincronizar membresía de sala:", err);
        });
    }
    const unsubSala = onSnapshot(salaRef, (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      setSalaActiva((prev) =>
        prev
          ? {
              ...prev,
              nombre: String(data.nombre ?? prev.nombre),
              contrasena: String(data.contrasena ?? prev.contrasena),
              creadaPor: String(data.creadaPor ?? prev.creadaPor),
              conectados: Array.isArray(data.conectados)
                ? data.conectados.map((u: unknown) => String(u))
                : prev.conectados,
              actividadReciente: normalizarActividad(data.actividadReciente),
            }
          : null,
      );
    });

    return () => unsubSala();
  }, [
    salaActiva?.id,
    tieneUsuarioSeleccionado,
    etiquetaConectadoActual,
    emailKeyActual,
    nombreUsuarioActual,
  ]);

  async function manejarContinuarConGoogle(forzarSelectorCuenta = false) {
    setErrorAuth("");
    setIniciandoGoogle(true);
    try {
      if (forzarSelectorCuenta && auth.currentUser) {
        await signOut(auth);
      }
      const proveedor = new GoogleAuthProvider();
      proveedor.setCustomParameters({ prompt: "select_account" });
      try {
        const credencial = await signInWithPopup(auth, proveedor);
        setEsAdminActivo(false);
        setModoDemoActivo(false);
        setSalaActiva(null);
        await cargarOCrearPerfilUnicoPorGmail(credencial.user);
      } catch (popupError: unknown) {
        const codigo = obtenerCodigoError(popupError);
        const esFalloMovil = [
          "auth/popup-blocked",
          "auth/popup-closed-by-user",
          "auth/cancelled-popup-request",
          "auth/operation-not-supported-in-this-environment",
        ].includes(codigo);

        if (esFalloMovil) {
          await signInWithRedirect(auth, proveedor);
          return;
        }

        console.error("Error al iniciar sesión con Google:", popupError);
        setErrorAuth(
          codigo
            ? `No se pudo completar el inicio con Google (${codigo}).`
            : "No se pudo completar el inicio con Google. Podés usar correo y contraseña o la demo abajo.",
        );
      }
    } catch (error: unknown) {
      console.error("Error general al continuar con Google:", error);
      const codigo = obtenerCodigoError(error);
      setErrorAuth(
        codigo
          ? `Error al conectar con Google (${codigo}).`
          : "No se pudo completar el inicio con Google. Podés usar correo y contraseña o la demo abajo.",
      );
    } finally {
      setIniciandoGoogle(false);
    }
  }

  async function manejarSubmitCorreo(e: React.FormEvent) {
    e.preventDefault();
    setErrorAuth("");

    const correoLimpio = emailCorreo.trim().toLowerCase();
    if (!correoLimpio || !passwordCorreo) {
      setErrorAuth("Completá tu correo electrónico y contraseña.");
      return;
    }

    setEnviandoCorreo(true);
    try {
      const credencial =
        modoAuthCorreo === "registro"
          ? await createUserWithEmailAndPassword(
              auth,
              correoLimpio,
              passwordCorreo,
            )
          : await signInWithEmailAndPassword(
              auth,
              correoLimpio,
              passwordCorreo,
            );

      setEsAdminActivo(false);
      setModoDemoActivo(false);
      setSalaActiva(null);
      await cargarOCrearPerfilUnicoPorGmail(credencial.user);

      const apodoCustom = apodoRegistroCorreo.trim().slice(0, 24);
      if (
        modoAuthCorreo === "registro" &&
        apodoCustom &&
        credencial.user.email
      ) {
        const emailKey = normalizarEmail(credencial.user.email);
        const perfilInicial: PerfilJugador = {
          emailKey,
          apodo: apodoCustom,
          avatarUrl: normalizarUrlSegura(credencial.user.photoURL ?? ""),
          icono: "estrella",
          colorIdentificativo: "violeta",
          preferencias: { ...PREFS_POR_DEFECTO },
        };
        setPerfilActual(perfilInicial);
        try {
          window.localStorage.setItem(
            `${STORAGE_PERFIL_EMAIL_PREFIX}${emailKey}`,
            JSON.stringify(perfilInicial),
          );
        } catch {
          // ignorar
        }
        await setDoc(
          doc(db, "perfiles_gmail", idSeguroDocumento(emailKey)),
          {
            email: emailKey,
            apodo: perfilInicial.apodo,
            avatarUrl: perfilInicial.avatarUrl,
            icono: perfilInicial.icono,
            colorIdentificativo: perfilInicial.colorIdentificativo,
            preferencias: perfilInicial.preferencias,
            actualizadoEn: serverTimestamp(),
          },
          { merge: true },
        );
      }

      setPasswordCorreo("");
      setApodoRegistroCorreo("");
    } catch (error: unknown) {
      const codigo =
        error && typeof error === "object" && "code" in error
          ? String((error as { code?: string }).code ?? "")
          : "";
      if (codigo === "auth/email-already-in-use") {
        setErrorAuth(
          "Ese correo ya está registrado. Cambiá a 'Iniciar sesión'.",
        );
      } else if (codigo === "auth/weak-password") {
        setErrorAuth("La contraseña debe tener al menos 6 caracteres.");
      } else if (
        codigo === "auth/invalid-credential" ||
        codigo === "auth/user-not-found"
      ) {
        setErrorAuth(
          "Correo o contraseña incorrectos, o cuenta no registrada.",
        );
      } else {
        setErrorAuth("No se pudo autenticar con correo y contraseña.");
      }
    } finally {
      setEnviandoCorreo(false);
    }
  }

  function manejarIngresarAdmin(e: React.FormEvent) {
    e.preventDefault();
    setErrorAuth("");

    if (claveAdminIngresada.trim() !== CLAVE_ADMIN) {
      setErrorAuth("Contraseña de administrador incorrecta.");
      return;
    }

    setEsAdminActivo(true);
    setModoDemoActivo(false);
    setSalaActiva(null);
    setClaveAdminIngresada("");
    setMostrarInputAdmin(false);
    setVerClaveAdmin(false);

    try {
      window.sessionStorage.setItem(STORAGE_ADMIN_KEY, "true");
    } catch {
      // ignorar
    }
  }

  async function cerrarSesionGoogle() {
    if (usuarioGoogle) {
      await signOut(auth);
    }
  }

  function limpiarStorageSesion() {
    try {
      window.sessionStorage.removeItem(STORAGE_ADMIN_KEY);
      window.sessionStorage.removeItem(STORAGE_DEMO_USER_KEY);
      window.sessionStorage.removeItem(STORAGE_SALA_ACTIVA_KEY);
    } catch {
      // ignorar
    }
  }

  const conectadosSinDuplicados = salaActiva
    ? sincronizarListaConectados(
        salaActiva.conectados,
        etiquetaConectadoActual,
        emailKeyActual,
        nombreUsuarioActual,
      ).map((raw) => {
        const parsed = parsearEtiquetaConectado(raw);
        const esYo = emailKeyActual
          ? parsed.emailKey === emailKeyActual
          : parsed.apodo.trim().toLowerCase() ===
            nombreUsuarioActual.trim().toLowerCase();
        return {
          raw,
          simbolo: esYo ? simboloUsuarioActual : parsed.simbolo,
          apodo: esYo ? nombreUsuarioActual : parsed.apodo,
          color: esYo ? colorIdentUsuarioActual : parsed.color,
          esYo,
        };
      })
    : [];

  return {
    usuarioGoogle,
    authListo,
    modoDemoActivo,
    setModoDemoActivo,
    integranteActivo,
    setIntegranteActivo,
    errorAuth,
    setErrorAuth,
    iniciandoGoogle,
    modoAuthCorreo,
    setModoAuthCorreo,
    emailCorreo,
    setEmailCorreo,
    passwordCorreo,
    setPasswordCorreo,
    apodoRegistroCorreo,
    setApodoRegistroCorreo,
    enviandoCorreo,
    esAdminActivo,
    setEsAdminActivo,
    mostrarInputAdmin,
    setMostrarInputAdmin,
    claveAdminIngresada,
    setClaveAdminIngresada,
    verClaveAdmin,
    setVerClaveAdmin,
    perfilActual,
    preferenciasActivas,
    esOscuro,
    claseTamanoBase,
    nombreUsuarioActual,
    avatarUsuarioActual,
    simboloUsuarioActual,
    colorIdentUsuarioActual,
    emailKeyActual,
    tieneUsuarioSeleccionado,
    etiquetaConectadoActual,
    panelConfigAbierto,
    setPanelConfigAbierto,
    apodoDraft,
    setApodoDraft,
    avatarUrlDraft,
    setAvatarUrlDraft,
    iconoDraft,
    setIconoDraft,
    colorIdentDraft,
    setColorIdentDraft,
    colorPrincipalDraft,
    setColorPrincipalDraft,
    temaDraft,
    setTemaDraft,
    tamanoFuenteDraft,
    setTamanoFuenteDraft,
    errorPerfil,
    mensajeGuardadoConfig,
    guardandoPerfil,
    salaActiva,
    setSalaActiva,
    salasGuardadas,
    setSalasGuardadas,
    cargandoSalas,
    registrarActividadSala,
    crearEventoSala,
    sincronizarConectadoEnSalaTransaccion,
    abrirPanelConfiguracion,
    manejarGuardarConfiguracion,
    cargarSalasDisponibles,
    manejarContinuarConGoogle,
    manejarSubmitCorreo,
    manejarIngresarAdmin,
    cerrarSesionGoogle,
    limpiarStorageSesion,
    conectadosSinDuplicados,
  };
}
