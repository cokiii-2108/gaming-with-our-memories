"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import {
  CATEGORIAS_BASE_50,
  limpiarNombreCategoria,
  claveCategoria,
  separarCategorias,
  unirCategoriasConBarras,
} from "@/data/categoriasRoblox50";
import {
  CategoriaLogro,
  MetricaLogro,
  METRICAS_LOGRO,
} from "@/data/logrosRoblox50";
import {
  eliminarLogroSala,
  guardarLogroSala,
  LogroSala,
  obtenerLogrosDeSala,
} from "@/lib/logrosSala";
import { calcularLogrosSala, LogroCalculado } from "@/lib/calcularLogros";

import {
  type PestanaActiva,
  type CriterioOrden,
  type ColorAcentoId,
  type SalaGaming,
  type CategoriaExtraDoc,
} from "@/types/gwom";

const COLORES_ACENTO: Record<
  ColorAcentoId,
  {
    etiqueta: string;
    swatch: string;
    botonPrimario: string;
    textoAcentoClaro: string;
    textoAcentoOscuro: string;
    pillClaro: string;
    pillOscuro: string;
    bordeActivo: string;
  }
> = {
  azul: {
    etiqueta: "Azul",
    swatch: "bg-blue-600",
    botonPrimario:
      "bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-105 text-white",
    textoAcentoClaro: "text-blue-700",
    textoAcentoOscuro: "text-blue-400",
    pillClaro: "bg-blue-50 border-blue-200 text-blue-700",
    pillOscuro: "bg-blue-950/70 border-blue-700/60 text-blue-300",
    bordeActivo: "border-blue-500 ring-2 ring-blue-500/30",
  },
  verde: {
    etiqueta: "Verde",
    swatch: "bg-emerald-500",
    botonPrimario:
      "bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-105 text-white",
    textoAcentoClaro: "text-emerald-700",
    textoAcentoOscuro: "text-emerald-400",
    pillClaro: "bg-emerald-50 border-emerald-200 text-emerald-700",
    pillOscuro: "bg-emerald-950/70 border-emerald-700/60 text-emerald-300",
    bordeActivo: "border-emerald-500 ring-2 ring-emerald-500/30",
  },
  celeste: {
    etiqueta: "Celeste",
    swatch: "bg-sky-500",
    botonPrimario:
      "bg-gradient-to-r from-sky-500 to-cyan-500 hover:brightness-105 text-white",
    textoAcentoClaro: "text-sky-700",
    textoAcentoOscuro: "text-sky-300",
    pillClaro: "bg-sky-50 border-sky-200 text-sky-700",
    pillOscuro: "bg-sky-950/70 border-sky-700/60 text-sky-300",
    bordeActivo: "border-sky-500 ring-2 ring-sky-500/30",
  },
  violeta: {
    etiqueta: "Violeta",
    swatch: "bg-purple-600",
    botonPrimario:
      "bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:brightness-105 text-white",
    textoAcentoClaro: "text-purple-700",
    textoAcentoOscuro: "text-purple-300",
    pillClaro: "bg-purple-50 border-purple-200 text-purple-700",
    pillOscuro: "bg-purple-950/70 border-purple-700/60 text-purple-300",
    bordeActivo: "border-purple-500 ring-2 ring-purple-500/30",
  },
  rosa: {
    etiqueta: "Rosa",
    swatch: "bg-pink-500",
    botonPrimario:
      "bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-105 text-white",
    textoAcentoClaro: "text-pink-600",
    textoAcentoOscuro: "text-pink-400",
    pillClaro: "bg-pink-50 border-pink-200 text-pink-700",
    pillOscuro: "bg-pink-950/70 border-pink-700/60 text-pink-300",
    bordeActivo: "border-pink-500 ring-2 ring-pink-500/30",
  },
};

import {
  normalizarActividad,
  normalizarUrlSegura,
} from "@/lib/gwomHelpers";
import {
  normalizarPlaceId,
  construirUrlRoblox,
  calcularPromedioGrupal,
} from "@/lib/juegosSync";
import { SelectorEstrellas } from "@/components/SelectorEstrellas";
import { AvatarJugador } from "@/components/AvatarJugador";
import { ModalRuleta } from "@/components/ModalRuleta";
import { ModalLogrosAdmin } from "@/components/ModalLogrosAdmin";
import { ModalCategoriasAdmin } from "@/components/ModalCategoriasAdmin";
import { ModalConfiguracion } from "@/components/ModalConfiguracion";
import { PantallaInicio } from "@/components/PantallaInicio";
import { PantallaSalas } from "@/components/PantallaSalas";
import { VistaRanking } from "@/components/VistaRanking";
import { useGestionSalas } from "@/hooks/useGestionSalas";
import { useJuegosYRuleta } from "@/hooks/useJuegosYRuleta";
import { useSesionYActividadSala } from "@/hooks/useSesionYActividadSala";
const CATEGORIAS_LOGRO: CategoriaLogro[] = [
  "Progreso",
  "Reseñas y Puntajes",
  "Variedad y Géneros",
  "En Pareja",
  "Pendientes y Exploración",
];
export default function HomePage() {
  const formAgregarRef = useRef<HTMLFormElement | null>(null);
  const tituloInputRef = useRef<HTMLInputElement | null>(null);
  const selectorCatNuevoRef = useRef<HTMLDivElement | null>(null);
  const selectorCatEditarRef = useRef<HTMLDivElement | null>(null);
  const {
    usuarioGoogle,
    authListo,
    setModoDemoActivo,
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
  } = useSesionYActividadSala();

  // Gestión de categorías (solo Administrador)
  const [categoriasExtra, setCategoriasExtra] = useState<CategoriaExtraDoc[]>(
    [],
  );
  const [mostrarGestorCategoriasAdmin, setMostrarGestorCategoriasAdmin] =
    useState<boolean>(false);
  const [nuevaCategoriaAdmin, setNuevaCategoriaAdmin] = useState<string>("");
  const [categoriaAEditarClave, setCategoriaAEditarClave] =
    useState<string>("");
  const [nombreEditadoCategoriaAdmin, setNombreEditadoCategoriaAdmin] =
    useState<string>("");
  const [guardandoCategoriaAdmin, setGuardandoCategoriaAdmin] =
    useState<boolean>(false);
  const [mensajeAdminCategorias, setMensajeAdminCategorias] =
    useState<string>("");

  // Logros de la sala + gestión ABM (solo Administrador)
  const [logrosDefinidosSala, setLogrosDefinidosSala] = useState<LogroSala[]>(
    [],
  );
  const [mostrarGestorLogrosAdmin, setMostrarGestorLogrosAdmin] =
    useState<boolean>(false);
  const [logroEditandoId, setLogroEditandoId] = useState<string | null>(null);
  const [iconoLogroDraft, setIconoLogroDraft] = useState<string>("🏆");
  const [tituloLogroDraft, setTituloLogroDraft] = useState<string>("");
  const [descripcionLogroDraft, setDescripcionLogroDraft] =
    useState<string>("");
  const [categoriaLogroDraft, setCategoriaLogroDraft] =
    useState<CategoriaLogro>("Progreso");
  const [metricaLogroDraft, setMetricaLogroDraft] =
    useState<MetricaLogro>("jugados");
  const [metaLogroDraft, setMetaLogroDraft] = useState<number>(1);
  const [guardandoLogroAdmin, setGuardandoLogroAdmin] =
    useState<boolean>(false);
  const [mensajeAdminLogros, setMensajeAdminLogros] = useState<string>("");

  // Estado de sala activa, salas guardadas y eliminación
  const [eliminandoSalaId, setEliminandoSalaId] = useState<string | null>(null);
  const [confirmarEliminarSalaId, setConfirmarEliminarSalaId] = useState<
    string | null
  >(null);

  const [nombreNuevaSala, setNombreNuevaSala] = useState<string>("");
  const [contrasenaNuevaSala, setContrasenaNuevaSala] = useState<string>("");
  const [creandoSala, setCreandoSala] = useState<boolean>(false);
  const [errorCrearSala, setErrorCrearSala] = useState<string>("");

  const [nombreUnirseSala, setNombreUnirseSala] = useState<string>("");
  const [contrasenaUnirseSala, setContrasenaUnirseSala] = useState<string>("");
  const [verClaveUnirseSala, setVerClaveUnirseSala] = useState<boolean>(false);
  const [uniendoSala, setUniendoSala] = useState<boolean>(false);
  const [errorUnirseSala, setErrorUnirseSala] = useState<string>("");

  // Pestaña, búsqueda, filtros, ordenamiento y juegos de la sala
  const [pestana, setPestana] = useState<PestanaActiva>("juegos");
  const [filtroEstadoLogros, setFiltroEstadoLogros] = useState<
    "todos" | "desbloqueados" | "en_progreso"
  >("todos");
  const [filtroCategoriaLogros, setFiltroCategoriaLogros] = useState<
    "todas" | CategoriaLogro
  >("todas");
  const [avisoSala, setAvisoSala] = useState<string>("");

  const acentoActual = COLORES_ACENTO[preferenciasActivas.colorPrincipal];

  const {
    busqueda,
    setBusqueda,
    filtroRapido,
    setFiltroRapido,
    ordenActual,
    setOrdenActual,
    mostrarFormJuego,
    setMostrarFormJuego,
    juegoSeleccionadoId,
    setJuegoSeleccionadoId,
    modalRuletaAbierto,
    setModalRuletaAbierto,
    modoRuletaActivo,
    rotacionRuletaDeg,
    girandoRuleta,
    juegoGanadorRuleta,
    setJuegoGanadorRuleta,
    juegos,
    cargandoLista,
    refrescandoManual,
    busquedaCatalogo,
    setBusquedaCatalogo,
    mostrarDesplegableCategorias,
    setMostrarDesplegableCategorias,
    filtroCategoriasNuevo,
    setFiltroCategoriasNuevo,
    mostrarDesplegableCategoriasEditar,
    setMostrarDesplegableCategoriasEditar,
    filtroCategoriasEditar,
    setFiltroCategoriasEditar,
    placeIdConsulta,
    setPlaceIdConsulta,
    buscandoPortada,
    estadoPortada,
    nuevoTitulo,
    setNuevoTitulo,
    categoriasSeleccionadasNuevo,
    setCategoriasSeleccionadasNuevo,
    nuevaImagenUrl,
    setNuevaImagenUrl,
    nuevoEsPendiente,
    setNuevoEsPendiente,
    creandoJuego,
    puntajeMioDraft,
    setPuntajeMioDraft,
    opinionMiaDraft,
    setOpinionMiaDraft,
    imagenesEdicionDraft,
    setImagenesEdicionDraft,
    generosEdicionDraft,
    placeIdsEdicionDraft,
    setPlaceIdsEdicionDraft,
    guardandoId,
    catalogoCompleto,
    sugerenciasCatalogo,
    categoriasDisponibles,
    categoriasFiltradasNuevo,
    categoriasFiltradasEditar,
    juegosJugados,
    juegosPendientes,
    juegosConImagen,
    rankingOrdenado,
    candidatosRuleta,
    listaParaMostrar,
    juegoDetalleActivo,
    alternarCategoriaNuevo,
    alternarCategoriaEditar,
    manejarCrearJuego,
    guardarCambiosJuego,
    alternarPendiente,
    eliminarJuego,
    recargarJuegosManualmente,
    seleccionarJuegoDelCatalogo,
    manejarBuscarPortadaManual,
    abrirModalRuleta,
    girarRuletaAnimada,
    cerrarModalRuleta,
    cambiarModoRuleta,
    seleccionarJuegoParaDetalle,
    irAlJuegoGanador,
  } = useJuegosYRuleta({
    salaActiva,
    tieneUsuarioSeleccionado,
    nombreUsuarioActual,
    simboloUsuarioActual,
    colorIdentUsuarioActual,
    pestana,
    setPestana,
    categoriasExtra,
    selectorCatNuevoRef,
    selectorCatEditarRef,
    setAvisoSala,
    registrarActividadSala,
  });

  useEffect(() => {
    if (!tieneUsuarioSeleccionado) return;
    const unsubscribe = onSnapshot(
      collection(db, "categorias_extra"),
      (snapshot) => {
        const extras: CategoriaExtraDoc[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              nombre: limpiarNombreCategoria(String(data.nombre ?? "")),
              reemplazaClave: data.reemplazaClave
                ? String(data.reemplazaClave)
                : undefined,
              eliminada: Boolean(data.eliminada ?? false),
            };
          })
          .filter(
            (item) => item.nombre.length > 0 || Boolean(item.reemplazaClave),
          );
        setCategoriasExtra(extras);
      },
      (err) => {
        console.error("Error leyendo categorias_extra:", err);
        setMensajeAdminCategorias(
          "Error al leer categorias_extra en Firestore. Revisá las reglas de seguridad.",
        );
      },
    );
    return () => unsubscribe();
  }, [tieneUsuarioSeleccionado]);

  async function refrescarLogrosDeSala(idSala: string) {
    if (!idSala) {
      setLogrosDefinidosSala([]);
      return;
    }
    try {
      const lista = await obtenerLogrosDeSala(idSala);
      setLogrosDefinidosSala(lista);
    } catch (err) {
      console.error("Error al cargar logros de la sala:", err);
    }
  }

  useEffect(() => {
    if (!salaActiva?.id || !tieneUsuarioSeleccionado) {
      setLogrosDefinidosSala([]);
      return;
    }
    refrescarLogrosDeSala(salaActiva.id);
  }, [salaActiva?.id, tieneUsuarioSeleccionado]);

  function limpiarFormularioLogroAdmin() {
    setLogroEditandoId(null);
    setIconoLogroDraft("🏆");
    setTituloLogroDraft("");
    setDescripcionLogroDraft("");
    setCategoriaLogroDraft("Progreso");
    setMetricaLogroDraft("jugados");
    setMetaLogroDraft(1);
  }

  function prepararEdicionLogroAdmin(logro: LogroSala) {
    setMensajeAdminLogros("");
    setLogroEditandoId(logro.id);
    setIconoLogroDraft(logro.icono || "🏆");
    setTituloLogroDraft(logro.titulo);
    setDescripcionLogroDraft(logro.descripcion);
    setCategoriaLogroDraft(logro.categoria);
    setMetricaLogroDraft(logro.metrica);
    setMetaLogroDraft(logro.meta);
  }

  async function manejarGuardarLogroAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!esAdminActivo || !salaActiva) return;
    setMensajeAdminLogros("");

    const tituloLimpio = tituloLogroDraft.trim();
    const descripcionLimpia = descripcionLogroDraft.trim();
    const metaNum = Math.max(1, Number(metaLogroDraft) || 1);

    if (!tituloLimpio) {
      setMensajeAdminLogros("Escribí un título para el logro.");
      return;
    }

    setGuardandoLogroAdmin(true);
    try {
      const esEdicion = Boolean(logroEditandoId);
      const logroPrevio = logrosDefinidosSala.find(
        (l) => l.id === logroEditandoId,
      );

      await guardarLogroSala(salaActiva.id, {
        id: logroEditandoId ?? undefined,
        icono: iconoLogroDraft.trim() || "🏆",
        titulo: tituloLimpio,
        descripcion:
          descripcionLimpia ||
          `Alcanzar ${metaNum} en ${
            METRICAS_LOGRO.find((m) => m.id === metricaLogroDraft)?.etiqueta ??
            metricaLogroDraft
          }.`,
        categoria: categoriaLogroDraft,
        metrica: metricaLogroDraft,
        meta: metaNum,
        esPersonalizado: logroPrevio?.esPersonalizado ?? !esEdicion,
      });

      await refrescarLogrosDeSala(salaActiva.id);
      await registrarActividadSala(
        salaActiva.id,
        esEdicion
          ? `modificó el logro "${tituloLimpio}"`
          : `creó el logro "${tituloLimpio}"`,
      );

      limpiarFormularioLogroAdmin();
      setMensajeAdminLogros(
        esEdicion
          ? `Logro "${tituloLimpio}" actualizado.`
          : `Logro "${tituloLimpio}" agregado a la sala.`,
      );
    } catch (err) {
      console.error("Error al guardar logro en sala:", err);
      setMensajeAdminLogros(
        "No se pudo guardar el logro. Revisá las reglas de Firestore para logros_sala.",
      );
    } finally {
      setGuardandoLogroAdmin(false);
    }
  }

  async function manejarEliminarLogroAdmin(logro: LogroSala) {
    if (!esAdminActivo || !salaActiva) return;
    setMensajeAdminLogros("");
    setGuardandoLogroAdmin(true);
    try {
      await eliminarLogroSala(salaActiva.id, logro.id, logro.esPersonalizado);
      await refrescarLogrosDeSala(salaActiva.id);
      await registrarActividadSala(
        salaActiva.id,
        `eliminó el logro "${logro.titulo}"`,
      );
      if (logroEditandoId === logro.id) {
        limpiarFormularioLogroAdmin();
      }
      setMensajeAdminLogros(`Logro "${logro.titulo}" eliminado de la sala.`);
    } catch (err) {
      console.error("Error al eliminar logro de la sala:", err);
      setMensajeAdminLogros("No se pudo eliminar el logro.");
    } finally {
      setGuardandoLogroAdmin(false);
    }
  }

  async function manejarAgregarCategoriaAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!esAdminActivo) return;
    setMensajeAdminCategorias("");

    const limpia = limpiarNombreCategoria(nuevaCategoriaAdmin);
    const clave = claveCategoria(limpia);
    if (!limpia || !clave) {
      setMensajeAdminCategorias("Escribí el nombre de la nueva categoría.");
      return;
    }

    const yaActiva = categoriasDisponibles.some(
      (c) => claveCategoria(c) === clave,
    );
    if (yaActiva) {
      setMensajeAdminCategorias(
        `La categoría "${limpia}" ya existe en la lista.`,
      );
      return;
    }

    setGuardandoCategoriaAdmin(true);
    try {
      const docEliminado = categoriasExtra.find(
        (c) =>
          c.eliminada &&
          (claveCategoria(c.nombre) === clave || c.reemplazaClave === clave),
      );

      if (docEliminado) {
        await updateDoc(doc(db, "categorias_extra", docEliminado.id), {
          nombre: limpia,
          clave,
          eliminada: false,
          actualizadoEn: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "categorias_extra"), {
          nombre: limpia,
          clave,
          eliminada: false,
          creadoEn: serverTimestamp(),
        });
      }

      setNuevaCategoriaAdmin("");
      setMensajeAdminCategorias(`Categoría "${limpia}" agregada a la lista.`);
      if (salaActiva) {
        await registrarActividadSala(
          salaActiva.id,
          `agregó la categoría "${limpia}"`,
        );
      }
    } catch (err) {
      console.error("Error al agregar categoría como admin:", err);
      setMensajeAdminCategorias(
        "No se pudo agregar la categoría. Revisá las reglas de Firestore para categorias_extra.",
      );
    } finally {
      setGuardandoCategoriaAdmin(false);
    }
  }

  async function manejarModificarCategoriaAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!esAdminActivo || !categoriaAEditarClave) return;
    setMensajeAdminCategorias("");

    const nuevoNombre = limpiarNombreCategoria(nombreEditadoCategoriaAdmin);
    const nuevaClave = claveCategoria(nuevoNombre);
    if (!nuevoNombre || !nuevaClave) {
      setMensajeAdminCategorias("Escribí el nuevo nombre para la categoría.");
      return;
    }

    const colisionaConOtra = categoriasDisponibles.some((c) => {
      const cl = claveCategoria(c);
      return cl === nuevaClave && cl !== categoriaAEditarClave;
    });
    if (colisionaConOtra) {
      setMensajeAdminCategorias(
        `Ya existe otra categoría llamada "${nuevoNombre}".`,
      );
      return;
    }

    setGuardandoCategoriaAdmin(true);
    try {
      const existenteExtra = categoriasExtra.find(
        (c) =>
          !c.eliminada &&
          (claveCategoria(c.nombre) === categoriaAEditarClave ||
            c.reemplazaClave === categoriaAEditarClave),
      );

      if (existenteExtra) {
        await updateDoc(doc(db, "categorias_extra", existenteExtra.id), {
          nombre: nuevoNombre,
          clave: nuevaClave,
          eliminada: false,
          actualizadoEn: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "categorias_extra"), {
          nombre: nuevoNombre,
          clave: nuevaClave,
          reemplazaClave: categoriaAEditarClave,
          eliminada: false,
          creadoEn: serverTimestamp(),
        });
      }

      if (salaActiva) {
        for (const juego of juegos) {
          const partes = separarCategorias(juego.genero);
          const tieneCategoria = partes.some(
            (p) => claveCategoria(p) === categoriaAEditarClave,
          );
          if (tieneCategoria) {
            const actualizadas = partes.map((p) =>
              claveCategoria(p) === categoriaAEditarClave ? nuevoNombre : p,
            );
            await updateDoc(doc(db, "juegos_roblox", juego.id), {
              genero: unirCategoriasConBarras(actualizadas),
            });
          }
        }
        await registrarActividadSala(
          salaActiva.id,
          `modificó una categoría a "${nuevoNombre}"`,
        );
      }

      setCategoriaAEditarClave("");
      setNombreEditadoCategoriaAdmin("");
      setMensajeAdminCategorias(`Categoría actualizada a "${nuevoNombre}".`);
    } catch (err) {
      console.error("Error al modificar categoría como admin:", err);
      setMensajeAdminCategorias(
        "No se pudo modificar la categoría. Revisá las reglas de Firestore para categorias_extra.",
      );
    } finally {
      setGuardandoCategoriaAdmin(false);
    }
  }

  async function manejarEliminarCategoriaAdmin(catNombre: string) {
    if (!esAdminActivo) return;
    setMensajeAdminCategorias("");

    const limpia = limpiarNombreCategoria(catNombre);
    const clave = claveCategoria(limpia);
    if (!limpia || !clave) return;

    setGuardandoCategoriaAdmin(true);
    try {
      const docsCoincidentes = categoriasExtra.filter(
        (c) => claveCategoria(c.nombre) === clave || c.reemplazaClave === clave,
      );
      const esBase = CATEGORIAS_BASE_50.some(
        (b) => claveCategoria(b) === clave,
      );

      if (docsCoincidentes.length > 0) {
        for (const docItem of docsCoincidentes) {
          if (docItem.reemplazaClave || esBase) {
            await updateDoc(doc(db, "categorias_extra", docItem.id), {
              eliminada: true,
              actualizadoEn: serverTimestamp(),
            });
          } else {
            await deleteDoc(doc(db, "categorias_extra", docItem.id));
          }
        }
      } else {
        await addDoc(collection(db, "categorias_extra"), {
          nombre: limpia,
          clave,
          reemplazaClave: clave,
          eliminada: true,
          creadoEn: serverTimestamp(),
        });
      }

      if (salaActiva) {
        for (const juego of juegos) {
          const partes = separarCategorias(juego.genero);
          const tieneCategoria = partes.some(
            (p) => claveCategoria(p) === clave,
          );
          if (tieneCategoria) {
            const restantes = partes.filter((p) => claveCategoria(p) !== clave);
            await updateDoc(doc(db, "juegos_roblox", juego.id), {
              genero: unirCategoriasConBarras(restantes) || "General",
            });
          }
        }
        await registrarActividadSala(
          salaActiva.id,
          `eliminó la categoría "${limpia}"`,
        );
      }

      setCategoriasSeleccionadasNuevo((prev) =>
        prev.filter((c) => claveCategoria(c) !== clave),
      );

      if (categoriaAEditarClave === clave) {
        setCategoriaAEditarClave("");
        setNombreEditadoCategoriaAdmin("");
      }
      setMensajeAdminCategorias(`Categoría "${limpia}" eliminada.`);
    } catch (err) {
      console.error("Error al eliminar categoría como admin:", err);
      setMensajeAdminCategorias(
        "No se pudo eliminar la categoría. Revisá las reglas de Firestore para categorias_extra.",
      );
    } finally {
      setGuardandoCategoriaAdmin(false);
    }
  }

  const { manejarEliminarSala, expulsarJugadorDeSala } = useGestionSalas({
    salaActiva,
    setSalaActiva,
    setSalasGuardadas,
    setEliminandoSalaId,
    setConfirmarEliminarSalaId,
    setErrorUnirseSala,
    setAvisoSala,
    esAdminActivo,
    emailKeyActual,
    nombreUsuarioActual,
    registrarActividadSala,
  });

  async function manejarSalirAlInicio() {
    setErrorAuth("");
    setAvisoSala("");
    setModalRuletaAbierto(false);
    setJuegoGanadorRuleta(null);
    setSalaActiva(null);
    setPanelConfigAbierto(false);
    setMostrarGestorCategoriasAdmin(false);
    setMostrarGestorLogrosAdmin(false);
    limpiarFormularioLogroAdmin();
    setEsAdminActivo(false);
    setMostrarInputAdmin(false);
    setClaveAdminIngresada("");
    setVerClaveAdmin(false);
    setVerClaveUnirseSala(false);
    await cerrarSesionGoogle();
    setModoDemoActivo(false);
    limpiarStorageSesion();
  }

  function generarContrasenaAleatoria(longitud = 8): string {
    const caracteres =
      "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    let resultado = "";
    for (let i = 0; i < longitud; i++) {
      resultado += caracteres.charAt(
        Math.floor(Math.random() * caracteres.length),
      );
    }
    return resultado;
  }

  async function manejarCrearSala(e: React.FormEvent) {
    e.preventDefault();
    setErrorCrearSala("");

    const nombreLimpio = nombreNuevaSala.trim();
    const claveFinal =
      contrasenaNuevaSala.trim() || generarContrasenaAleatoria();

    if (!nombreLimpio) {
      setErrorCrearSala("Escribí un nombre para la sala.");
      return;
    }

    if (claveFinal.length < 4) {
      setErrorCrearSala("La contraseña debe tener al menos 4 caracteres.");
      return;
    }

    setCreandoSala(true);
    try {
      const consultaExistente = query(
        collection(db, "salas_gaming"),
        where("nombre", "==", nombreLimpio),
      );
      const snapshotExistente = await getDocs(consultaExistente);
      if (!snapshotExistente.empty) {
        setErrorCrearSala(
          "Ya existe una sala con ese nombre. Elegí otro nombre o unite desde la lista.",
        );
        return;
      }

      const eventoInicial = crearEventoSala(`creó la sala "${nombreLimpio}"`);

      const docRef = await addDoc(collection(db, "salas_gaming"), {
        nombre: nombreLimpio,
        contrasena: claveFinal,
        creadaPor: etiquetaConectadoActual,
        conectados: [etiquetaConectadoActual],
        actividadReciente: [eventoInicial],
        creadoEn: serverTimestamp(),
      });

      const nuevaSala: SalaGaming = {
        id: docRef.id,
        nombre: nombreLimpio,
        contrasena: claveFinal,
        creadaPor: etiquetaConectadoActual,
        conectados: [etiquetaConectadoActual],
        actividadReciente: [eventoInicial],
      };

      setAvisoSala("");
      setNombreNuevaSala("");
      setContrasenaNuevaSala("");
      setPestana("juegos");
      setSalaActiva(nuevaSala);
    } catch (error) {
      console.error("Error al crear la sala:", error);
      setErrorCrearSala("No se pudo crear la sala en Firestore.");
    } finally {
      setCreandoSala(false);
    }
  }

  async function manejarUnirseASala(e: React.FormEvent) {
    e.preventDefault();
    setErrorUnirseSala("");

    const nombreBuscado = nombreUnirseSala.trim();
    const claveIngresada = contrasenaUnirseSala.trim();

    if (!nombreBuscado || !claveIngresada) {
      setErrorUnirseSala("Completá el nombre de la sala y su contraseña.");
      return;
    }

    setUniendoSala(true);
    try {
      const consulta = query(
        collection(db, "salas_gaming"),
        where("nombre", "==", nombreBuscado),
      );
      const snapshot = await getDocs(consulta);

      if (snapshot.empty) {
        setErrorUnirseSala("No se encontró ninguna sala con ese nombre.");
        return;
      }

      const docSala = snapshot.docs[0];
      const dataSala = docSala.data();
      const claveGuardada = String(dataSala.contrasena ?? "");

      if (claveGuardada !== claveIngresada && !esAdminActivo) {
        setErrorUnirseSala("La contraseña de la sala es incorrecta.");
        return;
      }

      const conectadosUnicos = await sincronizarConectadoEnSalaTransaccion(
        docSala.id,
        etiquetaConectadoActual,
        emailKeyActual,
        nombreUsuarioActual,
      );

      setAvisoSala("");
      setNombreUnirseSala("");
      setContrasenaUnirseSala("");
      setVerClaveUnirseSala(false);
      setPestana("juegos");
      setSalaActiva({
        id: docSala.id,
        nombre: String(dataSala.nombre ?? nombreBuscado),
        contrasena: claveGuardada,
        creadaPor: String(dataSala.creadaPor ?? ""),
        conectados: conectadosUnicos,
        actividadReciente: normalizarActividad(dataSala.actividadReciente),
      });
    } catch (error) {
      console.error("Error al unirse a la sala:", error);
      setErrorUnirseSala("Ocurrió un error al verificar la sala.");
    } finally {
      setUniendoSala(false);
    }
  }

  const estadisticas = useMemo(() => {
    const totalRegistrados = juegos.length;
    const totalJugados = juegosJugados.length;
    const totalPendientes = juegosPendientes.length;

    const promediosValidos = juegosJugados
      .map((j) => calcularPromedioGrupal(j.calificaciones))
      .filter((p): p is number => p !== null);

    const promedioGeneral =
      promediosValidos.length > 0
        ? Number(
            (
              promediosValidos.reduce((acc, n) => acc + n, 0) /
              promediosValidos.length
            ).toFixed(1),
          )
        : null;

    const acumuladorJugadores: Record<
      string,
      { suma: number; cantidad: number; simbolo: string; color: ColorAcentoId }
    > = {};

    for (const juego of juegosJugados) {
      for (const cal of Object.values(juego.calificaciones)) {
        if (cal.puntaje > 0) {
          if (!acumuladorJugadores[cal.jugador]) {
            acumuladorJugadores[cal.jugador] = {
              suma: 0,
              cantidad: 0,
              simbolo: cal.simbolo,
              color: cal.color,
            };
          }
          acumuladorJugadores[cal.jugador].suma += cal.puntaje;
          acumuladorJugadores[cal.jugador].cantidad += 1;
        }
      }
    }

    const promediosPorJugador = Object.entries(acumuladorJugadores).map(
      ([jugador, datos]) => ({
        jugador,
        simbolo: datos.simbolo,
        color: datos.color,
        promedio: Number((datos.suma / datos.cantidad).toFixed(1)),
        votos: datos.cantidad,
      }),
    );

    return {
      totalRegistrados,
      totalJugados,
      totalPendientes,
      promedioGeneral,
      promediosPorJugador,
    };
  }, [juegos, juegosJugados, juegosPendientes]);

  const estadisticasExtra = useMemo(() => {
    let totalVotos = 0;
    let totalResenas = 0;
    let conPlaceId = 0;
    const conteoCategorias: Record<
      string,
      { etiqueta: string; cantidad: number }
    > = {};
    const resenasPorJugador: Record<string, number> = {};

    for (const juego of juegos) {
      if (normalizarPlaceId(juego.placeId)) {
        conPlaceId += 1;
      }

      for (const cat of separarCategorias(juego.genero)) {
        const clave = claveCategoria(cat);
        if (!clave || clave === "general") continue;
        if (!conteoCategorias[clave]) {
          conteoCategorias[clave] = { etiqueta: cat, cantidad: 0 };
        }
        conteoCategorias[clave].cantidad += 1;
      }

      for (const cal of Object.values(juego.calificaciones)) {
        if (cal.puntaje > 0) totalVotos += 1;
        if (cal.opinion.trim().length > 0) {
          totalResenas += 1;
          resenasPorJugador[cal.jugador] =
            (resenasPorJugador[cal.jugador] ?? 0) + 1;
        }
      }
    }

    const topCategorias = Object.values(conteoCategorias)
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 6);

    return {
      totalVotos,
      totalResenas,
      conPlaceId,
      topCategorias,
      resenasPorJugador,
    };
  }, [juegos]);

  const { logros: logrosSala, desbloqueadosCount: logrosDesbloqueadosCount } =
    useMemo<{
      logros: LogroCalculado[];
      desbloqueadosCount: number;
    }>(() => {
      const res = calcularLogrosSala(logrosDefinidosSala, juegos);
      return {
        logros: res.logros,
        desbloqueadosCount: res.desbloqueadosCount,
      };
    }, [logrosDefinidosSala, juegos]);

  const logrosFiltrados = useMemo(() => {
    return logrosSala.filter((logro) => {
      if (filtroEstadoLogros === "desbloqueados" && !logro.desbloqueado) {
        return false;
      }
      if (filtroEstadoLogros === "en_progreso" && logro.desbloqueado) {
        return false;
      }
      if (
        filtroCategoriaLogros !== "todas" &&
        logro.categoria !== filtroCategoriaLogros
      ) {
        return false;
      }
      return true;
    });
  }, [logrosSala, filtroEstadoLogros, filtroCategoriaLogros]);

  const fondoApp = esOscuro
    ? "bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-900 text-slate-100"
    : "bg-gradient-to-br from-purple-50/80 via-pink-50/50 to-sky-100/70 text-slate-800";

  const superficieCard = esOscuro
    ? "bg-slate-900/90 border-slate-800 text-slate-100"
    : "bg-white/95 border-purple-100/90 text-slate-800";

  const superficieSub = esOscuro
    ? "bg-slate-800/70 border-slate-700/80 text-slate-200"
    : "bg-purple-50/55 border-purple-100 text-slate-700";

  // Modal de Ruleta Visual (Pendientes y Todos los juegos)
  const modalRuleta = modalRuletaAbierto && (
    <ModalRuleta
      esOscuro={esOscuro}
      acentoActual={acentoActual}
      superficieSub={superficieSub}
      modoRuletaActivo={modoRuletaActivo}
      girandoRuleta={girandoRuleta}
      rotacionRuletaDeg={rotacionRuletaDeg}
      candidatosRuleta={candidatosRuleta}
      juegosPendientesCount={juegosPendientes.length}
      juegosTotalesCount={juegos.length}
      juegoGanadorRuleta={juegoGanadorRuleta}
      onCerrar={cerrarModalRuleta}
      onCambiarModo={cambiarModoRuleta}
      onGirar={girarRuletaAnimada}
      onIrAlJuegoGanador={irAlJuegoGanador}
    />
  );

  // Modal exclusivo de Administrador para agregar, modificar y eliminar logros de la sala
  const modalLogrosAdmin = esAdminActivo &&
    salaActiva &&
    mostrarGestorLogrosAdmin && (
      <ModalLogrosAdmin
        esOscuro={esOscuro}
        acentoActual={acentoActual}
        superficieSub={superficieSub}
        nombreSala={salaActiva.nombre}
        logrosDefinidosSala={logrosDefinidosSala}
        logroEditandoId={logroEditandoId}
        iconoLogroDraft={iconoLogroDraft}
        tituloLogroDraft={tituloLogroDraft}
        descripcionLogroDraft={descripcionLogroDraft}
        categoriaLogroDraft={categoriaLogroDraft}
        metricaLogroDraft={metricaLogroDraft}
        metaLogroDraft={metaLogroDraft}
        guardandoLogroAdmin={guardandoLogroAdmin}
        mensajeAdminLogros={mensajeAdminLogros}
        onCambiarIcono={setIconoLogroDraft}
        onCambiarTitulo={setTituloLogroDraft}
        onCambiarDescripcion={setDescripcionLogroDraft}
        onCambiarCategoria={setCategoriaLogroDraft}
        onCambiarMetrica={setMetricaLogroDraft}
        onCambiarMeta={setMetaLogroDraft}
        onCerrar={() => {
          setMostrarGestorLogrosAdmin(false);
          limpiarFormularioLogroAdmin();
          setMensajeAdminLogros("");
        }}
        onCancelarEdicion={limpiarFormularioLogroAdmin}
        onSubmit={manejarGuardarLogroAdmin}
        onPrepararEdicion={prepararEdicionLogroAdmin}
        onEliminar={manejarEliminarLogroAdmin}
      />
    );

  // Modal exclusivo de Administrador para agregar, modificar y eliminar categorías
  const modalCategoriasAdmin = esAdminActivo &&
    mostrarGestorCategoriasAdmin && (
      <ModalCategoriasAdmin
        esOscuro={esOscuro}
        acentoActual={acentoActual}
        superficieSub={superficieSub}
        categoriasDisponibles={categoriasDisponibles}
        nuevaCategoriaAdmin={nuevaCategoriaAdmin}
        categoriaAEditarClave={categoriaAEditarClave}
        nombreEditadoCategoriaAdmin={nombreEditadoCategoriaAdmin}
        guardandoCategoriaAdmin={guardandoCategoriaAdmin}
        mensajeAdminCategorias={mensajeAdminCategorias}
        onCambiarNuevaCategoria={setNuevaCategoriaAdmin}
        onCambiarNombreEditado={setNombreEditadoCategoriaAdmin}
        onSeleccionarParaEditar={(clave, cat) => {
          setMensajeAdminCategorias("");
          setCategoriaAEditarClave(clave);
          setNombreEditadoCategoriaAdmin(cat);
        }}
        onCancelarEdicion={() => {
          setCategoriaAEditarClave("");
          setNombreEditadoCategoriaAdmin("");
        }}
        onCerrar={() => {
          setMostrarGestorCategoriasAdmin(false);
          setCategoriaAEditarClave("");
          setNombreEditadoCategoriaAdmin("");
          setMensajeAdminCategorias("");
        }}
        onAgregar={manejarAgregarCategoriaAdmin}
        onModificar={manejarModificarCategoriaAdmin}
        onEliminar={manejarEliminarCategoriaAdmin}
      />
    );

  const modalConfiguracion = panelConfigAbierto && (
    <ModalConfiguracion
      esOscuro={esOscuro}
      esAdminActivo={esAdminActivo}
      emailKeyActual={emailKeyActual}
      acentoActual={acentoActual}
      coloresAcento={COLORES_ACENTO}
      apodoDraft={apodoDraft}
      avatarUrlDraft={avatarUrlDraft}
      iconoDraft={iconoDraft}
      colorIdentDraft={colorIdentDraft}
      colorPrincipalDraft={colorPrincipalDraft}
      temaDraft={temaDraft}
      tamanoFuenteDraft={tamanoFuenteDraft}
      errorPerfil={errorPerfil}
      mensajeGuardadoConfig={mensajeGuardadoConfig}
      guardandoPerfil={guardandoPerfil}
      onCambiarApodo={setApodoDraft}
      onCambiarAvatarUrl={setAvatarUrlDraft}
      onCambiarIcono={setIconoDraft}
      onCambiarColorIdent={setColorIdentDraft}
      onCambiarTema={setTemaDraft}
      onCambiarColorPrincipal={setColorPrincipalDraft}
      onCambiarTamanoFuente={setTamanoFuenteDraft}
      onCerrar={() => setPanelConfigAbierto(false)}
      onGuardar={manejarGuardarConfiguracion}
    />
  );

  // 1. Pantalla de inicio
  if (!tieneUsuarioSeleccionado) {
    return (
      <PantallaInicio
        fondoApp={fondoApp}
        claseTamanoBase={claseTamanoBase}
        superficieCard={superficieCard}
        superficieSub={superficieSub}
        esOscuro={esOscuro}
        acentoActual={acentoActual}
        iniciandoGoogle={iniciandoGoogle}
        authListo={authListo}
        modoAuthCorreo={modoAuthCorreo}
        apodoRegistroCorreo={apodoRegistroCorreo}
        emailCorreo={emailCorreo}
        passwordCorreo={passwordCorreo}
        enviandoCorreo={enviandoCorreo}
        mostrarInputAdmin={mostrarInputAdmin}
        claveAdminIngresada={claveAdminIngresada}
        verClaveAdmin={verClaveAdmin}
        errorAuth={errorAuth}
        onContinuarConGoogle={() => manejarContinuarConGoogle(false)}
        onCambiarModoAuthCorreo={() => {
          setErrorAuth("");
          setModoAuthCorreo((prev) =>
            prev === "login" ? "registro" : "login",
          );
        }}
        onCambiarApodoRegistro={setApodoRegistroCorreo}
        onCambiarEmailCorreo={setEmailCorreo}
        onCambiarPasswordCorreo={setPasswordCorreo}
        onSubmitCorreo={manejarSubmitCorreo}
        onEntrarDemo={(integrante) => {
          setErrorAuth("");
          setEsAdminActivo(false);
          setSalaActiva(null);
          setIntegranteActivo(integrante);
          setModoDemoActivo(true);
        }}
        onAbrirInputAdmin={() => {
          setErrorAuth("");
          setMostrarInputAdmin(true);
        }}
        onCancelarInputAdmin={() => {
          setMostrarInputAdmin(false);
          setClaveAdminIngresada("");
          setVerClaveAdmin(false);
          setErrorAuth("");
        }}
        onCambiarClaveAdmin={setClaveAdminIngresada}
        onAlternarVerClaveAdmin={() => setVerClaveAdmin((prev) => !prev)}
        onIngresarAdmin={manejarIngresarAdmin}
      />
    );
  }

  // 2. Pantalla de Salas
  if (!salaActiva) {
    return (
      <PantallaSalas
        fondoApp={fondoApp}
        claseTamanoBase={claseTamanoBase}
        superficieCard={superficieCard}
        superficieSub={superficieSub}
        esOscuro={esOscuro}
        acentoActual={acentoActual}
        coloresAcento={COLORES_ACENTO}
        preferenciasActivas={preferenciasActivas}
        nombreUsuarioActual={nombreUsuarioActual}
        avatarUsuarioActual={avatarUsuarioActual}
        simboloUsuarioActual={simboloUsuarioActual}
        colorIdentUsuarioActual={colorIdentUsuarioActual}
        esAdminActivo={esAdminActivo}
        hayUsuarioGoogle={Boolean(usuarioGoogle)}
        categoriasDisponiblesCount={categoriasDisponibles.length}
        modalConfiguracion={modalConfiguracion}
        modalCategoriasAdmin={modalCategoriasAdmin}
        nombreNuevaSala={nombreNuevaSala}
        contrasenaNuevaSala={contrasenaNuevaSala}
        creandoSala={creandoSala}
        errorCrearSala={errorCrearSala}
        nombreUnirseSala={nombreUnirseSala}
        contrasenaUnirseSala={contrasenaUnirseSala}
        verClaveUnirseSala={verClaveUnirseSala}
        uniendoSala={uniendoSala}
        errorUnirseSala={errorUnirseSala}
        salasGuardadas={salasGuardadas}
        cargandoSalas={cargandoSalas}
        emailKeyActual={emailKeyActual}
        confirmarEliminarSalaId={confirmarEliminarSalaId}
        eliminandoSalaId={eliminandoSalaId}
        onAbrirGestorCategorias={() => {
          setMensajeAdminCategorias("");
          setMostrarGestorCategoriasAdmin(true);
        }}
        onAbrirConfiguracion={abrirPanelConfiguracion}
        onCambiarCuentaGoogle={() => manejarContinuarConGoogle(true)}
        onCargarSalas={cargarSalasDisponibles}
        onSalirAlInicio={manejarSalirAlInicio}
        onCambiarNombreNuevaSala={setNombreNuevaSala}
        onCambiarContrasenaNuevaSala={setContrasenaNuevaSala}
        onCrearSala={manejarCrearSala}
        onCambiarNombreUnirseSala={setNombreUnirseSala}
        onCambiarContrasenaUnirseSala={setContrasenaUnirseSala}
        onAlternarVerClaveUnirse={() => setVerClaveUnirseSala((prev) => !prev)}
        onUnirseASala={manejarUnirseASala}
        onConfirmarEliminarSala={setConfirmarEliminarSalaId}
        onEliminarSala={manejarEliminarSala}
        onEntrarASala={(sala) => {
          setAvisoSala("");
          setPestana("juegos");
          setSalaActiva(sala);
        }}
        onSeleccionarSalaParaUnirse={(nombreSala) => {
          setNombreUnirseSala(nombreSala);
          setContrasenaUnirseSala("");
          setVerClaveUnirseSala(false);
          setErrorUnirseSala("");
        }}
      />
    );
  }

  // 3. Espacio principal dentro de la sala
  const urlRobloxDetalle = juegoDetalleActivo
    ? construirUrlRoblox(juegoDetalleActivo.placeId)
    : "";

  const categoriasSeleccionadasEditarDetalle = juegoDetalleActivo
    ? separarCategorias(
        generosEdicionDraft[juegoDetalleActivo.id] ?? juegoDetalleActivo.genero,
      ).filter((c) => claveCategoria(c) !== "general")
    : [];

  return (
    <main className={`min-h-screen ${fondoApp} ${claseTamanoBase} pb-14`}>
      {modalConfiguracion}
      {modalCategoriasAdmin}
      {modalLogrosAdmin}
      {modalRuleta}

      <div className="max-w-6xl mx-auto px-3 sm:px-8 pt-5 sm:pt-6 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎮</span>
            <span
              className={`text-sm sm:text-base font-extrabold tracking-wide ${
                esOscuro
                  ? acentoActual.textoAcentoOscuro
                  : acentoActual.textoAcentoClaro
              }`}
            >
              Gaming With Our Memories ♥
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {esAdminActivo && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMensajeAdminCategorias("");
                    setMostrarGestorCategoriasAdmin(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/50 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 px-3 py-1 text-xs font-bold transition-all"
                >
                  <span>🏷️ Gestionar categorías</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMensajeAdminLogros("");
                    limpiarFormularioLogroAdmin();
                    setMostrarGestorLogrosAdmin(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 px-3 py-1 text-xs font-bold transition-all"
                >
                  <span>🏆 Gestionar logros</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={abrirPanelConfiguracion}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold transition-all ${superficieCard}`}
            >
              <AvatarJugador
                nombre={nombreUsuarioActual}
                avatarUrl={avatarUsuarioActual}
                simbolo={simboloUsuarioActual}
                color={colorIdentUsuarioActual}
                estilosColor={COLORES_ACENTO[colorIdentUsuarioActual]}
                oscuro={esOscuro}
                tamano="sm"
              />
              <span>
                {simboloUsuarioActual} {nombreUsuarioActual}
              </span>
              <span className="opacity-65">⚙️</span>
            </button>
          </div>
        </div>

        <header
          className={`rounded-3xl border shadow-xs p-4 sm:p-6 space-y-4 ${superficieCard}`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold">
                  {salaActiva.nombre}
                </h1>
                <span
                  className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border ${superficieSub}`}
                >
                  Clave: {salaActiva.contrasena}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap mt-2">
                <span className="text-xs opacity-65 mr-0.5">En la sala:</span>
                {conectadosSinDuplicados.map((jugador) => {
                  const estilos = COLORES_ACENTO[jugador.color];
                  return (
                    <span
                      key={jugador.raw}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        esOscuro ? estilos.pillOscuro : estilos.pillClaro
                      }`}
                    >
                      <span>{jugador.simbolo}</span>
                      <span>{jugador.apodo}</span>
                      {esAdminActivo && !jugador.esYo && (
                        <button
                          type="button"
                          onClick={() => expulsarJugadorDeSala(jugador.raw)}
                          title={`Quitar a ${jugador.apodo} de la sala`}
                          className="ml-0.5 rounded-full px-1 text-[10px] font-extrabold opacity-75 hover:opacity-100 hover:bg-black/15"
                        >
                          ✕
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => abrirModalRuleta("todos")}
                className="rounded-full bg-gradient-to-r from-purple-600 via-pink-500 to-sky-500 hover:brightness-105 text-white px-3.5 py-2 text-xs sm:text-sm font-extrabold shadow-xs transition-all"
              >
                🎲 Ruleta: Todos ({juegos.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  setPestana("juegos");
                  setMostrarFormJuego(true);
                  setTimeout(() => {
                    formAgregarRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                    });
                    tituloInputRef.current?.focus();
                  }, 60);
                }}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold shadow-xs transition-all ${acentoActual.botonPrimario}`}
              >
                + Agregar Juego
              </button>

              <button
                type="button"
                disabled={refrescandoManual}
                onClick={recargarJuegosManualmente}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${superficieSub}`}
              >
                {refrescandoManual ? "Actualizando..." : "↻ Actualizar"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAvisoSala("");
                  setSalaActiva(null);
                }}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold ${superficieSub}`}
              >
                Cambiar de sala
              </button>

              <button
                type="button"
                onClick={manejarSalirAlInicio}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold opacity-80 hover:opacity-100 ${superficieSub}`}
              >
                Inicio
              </button>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 sm:gap-2 flex-wrap border-t border-slate-200/20 pt-3.5 text-xs sm:text-sm">
            {(
              [
                ["juegos", "Catálogo de Juegos", juegosJugados.length],
                ["ranking", "Ranking General", rankingOrdenado.length],
                ["estadisticas", "Estadísticas", null],
                [
                  "logros",
                  "🏆 Logros",
                  `${logrosDesbloqueadosCount}/${logrosSala.length}`,
                ],
                ["pendientes", "Juegos Pendientes", juegosPendientes.length],
                ["galeria", "Galería de Capturas", juegosConImagen.length],
              ] as Array<[PestanaActiva, string, number | string | null]>
            ).map(([idPestana, etiqueta, contador]) => {
              const activa = pestana === idPestana;
              return (
                <button
                  key={idPestana}
                  type="button"
                  onClick={() => {
                    setPestana(idPestana);
                    setJuegoSeleccionadoId(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition-all ${
                    activa
                      ? acentoActual.botonPrimario
                      : `${superficieSub} opacity-80 hover:opacity-100`
                  }`}
                >
                  <span>{etiqueta}</span>
                  {contador !== null && (
                    <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-black/15">
                      {contador}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </header>

        {pestana === "pendientes" && (
          <div
            className={`rounded-3xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${superficieCard}`}
          >
            <div>
              <h2 className="text-base sm:text-lg font-extrabold">
                ⏳ Ruleta de Juegos Pendientes
              </h2>
              <p className="text-xs opacity-75 mt-0.5">
                ¿No saben cuál de sus {juegosPendientes.length} juegos
                pendientes estrenar hoy? Hagan girar la ruleta con los colores
                de la sala.
              </p>
            </div>
            <button
              type="button"
              onClick={() => abrirModalRuleta("pendientes")}
              className="rounded-2xl bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 hover:brightness-105 text-white px-4 py-2.5 text-xs sm:text-sm font-extrabold shadow-sm shrink-0"
            >
              🎲 Girar ruleta de Pendientes ({juegosPendientes.length})
            </button>
          </div>
        )}

        {avisoSala && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-500 px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3">
            <span>{avisoSala}</span>
            <button
              type="button"
              onClick={() => setAvisoSala("")}
              className="text-xs font-extrabold underline shrink-0"
            >
              Cerrar
            </button>
          </div>
        )}

        {pestana !== "estadisticas" && pestana !== "logros" && (
          <div
            className={`rounded-2xl border shadow-xs p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 ${superficieCard}`}
          >
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por título, género, jugador u opinión..."
              className={`flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                esOscuro
                  ? "bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-400"
                  : "bg-slate-50/90 border-slate-200 text-slate-800 placeholder:text-slate-400"
              }`}
            />

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setFiltroRapido("todos")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filtroRapido === "todos"
                    ? acentoActual.botonPrimario
                    : `${superficieSub} opacity-80 hover:opacity-100`
                }`}
              >
                Todos
              </button>
              <button
                type="button"
                onClick={() => setFiltroRapido("favoritos")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filtroRapido === "favoritos"
                    ? "bg-amber-400 text-slate-900"
                    : `${superficieSub} opacity-80 hover:opacity-100`
                }`}
              >
                ★ Destacados 4★+
              </button>
              <button
                type="button"
                onClick={() => setFiltroRapido("falta_puntuar")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filtroRapido === "falta_puntuar"
                    ? "bg-rose-500 text-white"
                    : `${superficieSub} opacity-80 hover:opacity-100`
                }`}
              >
                Sin mi voto
              </button>

              <select
                value={ordenActual}
                onChange={(e) =>
                  setOrdenActual(e.target.value as CriterioOrden)
                }
                aria-label="Ordenar juegos"
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold focus:outline-none ${
                  esOscuro
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              >
                <option value="reciente">Orden: Más recientes</option>
                <option value="mayor_puntaje">Orden: Mayor puntaje</option>
                <option value="menor_puntaje">Orden: Menor puntaje</option>
                <option value="alfabetico">Orden: A – Z</option>
              </select>
            </div>
          </div>
        )}

        {mostrarFormJuego &&
          pestana !== "estadisticas" &&
          pestana !== "logros" && (
            <section
              className={`rounded-3xl border shadow-xs p-4 sm:p-6 space-y-4 ${superficieCard}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold uppercase tracking-wider opacity-85">
                  Agregar juego a &ldquo;{salaActiva.nombre}&rdquo;
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setMostrarFormJuego(false);
                    setMostrarDesplegableCategorias(false);
                  }}
                  className="text-xs font-semibold opacity-65 hover:opacity-100"
                >
                  Ocultar
                </button>
              </div>

              <div
                className={`rounded-2xl border p-3.5 space-y-2.5 ${superficieSub}`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold">
                    Buscar en el catálogo ({catalogoCompleto.length} juegos)
                  </label>
                  {busquedaCatalogo && (
                    <button
                      type="button"
                      onClick={() => setBusquedaCatalogo("")}
                      className="text-[11px] font-semibold underline"
                    >
                      Limpiar filtro
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={busquedaCatalogo}
                  onChange={(e) => setBusquedaCatalogo(e.target.value)}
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
                      onClick={() => seleccionarJuegoDelCatalogo(juegoCat)}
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

              <form
                ref={formAgregarRef}
                onSubmit={manejarCrearJuego}
                className="space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Título del juego
                    </label>
                    <input
                      ref={tituloInputRef}
                      type="text"
                      value={nuevoTitulo}
                      onChange={(e) => setNuevoTitulo(e.target.value)}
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
                          onClick={() => setCategoriasSeleccionadasNuevo([])}
                          className="text-[11px] font-bold opacity-70 hover:opacity-100 underline"
                        >
                          Limpiar
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setMostrarDesplegableCategorias((prev) => !prev)
                      }
                      className={`w-full rounded-xl px-3 py-2 border text-sm text-left flex items-center justify-between gap-2 focus:outline-none ${
                        esOscuro
                          ? "bg-slate-800 border-slate-700 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                    >
                      <span className="truncate">
                        {categoriasSeleccionadasNuevo.length > 0
                          ? unirCategoriasConBarras(
                              categoriasSeleccionadasNuevo,
                            )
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
                            setFiltroCategoriasNuevo(e.target.value)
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
                                onClick={() => alternarCategoriaNuevo(cat)}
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
                            onClick={() =>
                              setMostrarDesplegableCategorias(false)
                            }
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
                        onChange={(e) => setPlaceIdConsulta(e.target.value)}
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
                        onClick={manejarBuscarPortadaManual}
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
                      onChange={(e) => setNuevaImagenUrl(e.target.value)}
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
                        onChange={(e) => setNuevoEsPendiente(e.target.checked)}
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
          )}

        {pestana === "logros" ? (
          <section className="space-y-5">
            {(() => {
              const porcentajeTotalLogros =
                logrosSala.length > 0
                  ? Math.round(
                      (logrosDesbloqueadosCount / logrosSala.length) * 100,
                    )
                  : 0;

              return (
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
                        Progreso de &ldquo;{salaActiva.nombre}&rdquo;
                      </h2>
                      <p className="text-xs opacity-75">
                        Se desbloquean automáticamente a medida que cargan
                        juegos, categorías y reseñas juntos.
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
                            `En progreso (${
                              logrosSala.length - logrosDesbloqueadosCount
                            })`,
                          ],
                        ] as const
                      ).map(([estadoId, etiqueta]) => {
                        const activo = filtroEstadoLogros === estadoId;
                        return (
                          <button
                            key={estadoId}
                            type="button"
                            onClick={() => setFiltroEstadoLogros(estadoId)}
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
                        onClick={() => setFiltroCategoriaLogros("todas")}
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
                            onClick={() => setFiltroCategoriaLogros(cat)}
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
              );
            })()}

            {logrosFiltrados.length === 0 ? (
              <div
                className={`rounded-3xl border border-dashed p-10 text-center text-sm ${superficieCard}`}
              >
                No hay logros que coincidan con el filtro seleccionado.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {logrosFiltrados.map((logro) => {
                  return (
                    <article
                      key={logro.id}
                      className={`rounded-3xl border p-5 flex flex-col justify-between space-y-4 transition-all ${superficieCard} ${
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
                            {logro.desbloqueado
                              ? "✓ Completado"
                              : "En progreso"}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-60">
                            {logro.categoria}
                          </p>
                          <h3 className="text-base font-extrabold leading-snug">
                            {logro.titulo}
                          </h3>
                          <p className="text-xs opacity-75 leading-relaxed">
                            {logro.descripcion}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="opacity-75">
                            {logro.porcentaje}%
                          </span>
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
                  );
                })}
              </div>
            )}
          </section>
        ) : pestana === "estadisticas" ? (
          <section className="space-y-5">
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
                    {logrosDesbloqueadosCount} / {logrosSala.length}
                  </p>
                  <p className="text-xs opacity-75 mt-1">
                    {logrosSala.length > 0
                      ? Math.round(
                          (logrosDesbloqueadosCount / logrosSala.length) * 100,
                        )
                      : 0}
                    % de logros completados
                  </p>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-400/20 overflow-hidden">
                  <div
                    style={{
                      width: `${
                        logrosSala.length > 0
                          ? Math.round(
                              (logrosDesbloqueadosCount / logrosSala.length) *
                                100,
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
                    {juegosConImagen.length} / {estadisticas.totalRegistrados}
                  </p>
                </div>
                <p className="text-xs opacity-75">
                  Con enlace a Roblox: {estadisticasExtra.conPlaceId} juegos
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div
                className={`lg:col-span-7 rounded-3xl border shadow-xs p-5 sm:p-6 space-y-4 ${superficieCard}`}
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
                    <h3 className="text-lg font-extrabold">
                      Promedio por jugador
                    </h3>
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
                  <div className="space-y-3">
                    {estadisticas.promediosPorJugador.map((p) => {
                      const estilosJugador = COLORES_ACENTO[p.color];
                      const resenasJugador =
                        estadisticasExtra.resenasPorJugador[p.jugador] ?? 0;
                      const pct = Math.min(
                        100,
                        Math.round((p.promedio / 5) * 100),
                      );
                      return (
                        <div
                          key={p.jugador}
                          className={`rounded-2xl border p-3.5 space-y-2.5 ${superficieSub}`}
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
                    <h3 className="text-lg font-extrabold">
                      Géneros más presentes
                    </h3>
                  </div>

                  {estadisticasExtra.topCategorias.length === 0 ? (
                    <p className="text-xs opacity-70">
                      Todavía no hay categorías registradas en la sala.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {estadisticasExtra.topCategorias.map((cat) => {
                        const maxCat =
                          estadisticasExtra.topCategorias[0]?.cantidad || 1;
                        const pct = Math.round((cat.cantidad / maxCat) * 100);
                        return (
                          <div key={cat.etiqueta} className="space-y-1">
                            <div className="flex items-center justify-between text-xs font-bold">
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
                    <h3 className="text-base font-extrabold">
                      🏆 Podio actual
                    </h3>
                    {rankingOrdenado.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setPestana("ranking")}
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
        ) : cargandoLista ? (
          <div
            className={`rounded-3xl border p-10 text-center text-sm ${superficieCard}`}
          >
            Cargando juegos de la sala...
          </div>
        ) : listaParaMostrar.length === 0 ? (
          <div
            className={`rounded-3xl border border-dashed p-10 text-center text-sm ${superficieCard}`}
          >
            No hay juegos que coincidan con esta vista o filtro.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {pestana === "ranking" ? (
              <VistaRanking
                lista={listaParaMostrar}
                hayDetalleActivo={Boolean(juegoDetalleActivo)}
                juegoSeleccionadoId={juegoSeleccionadoId}
                esOscuro={esOscuro}
                acentoActual={acentoActual}
                superficieCard={superficieCard}
                superficieSub={superficieSub}
                onSeleccionarJuego={seleccionarJuegoParaDetalle}
              />
            ) : pestana === "galeria" ? (
              <section
                className={
                  juegoDetalleActivo
                    ? "lg:col-span-8 space-y-4"
                    : "lg:col-span-12 space-y-4"
                }
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider opacity-75">
                    🖼️ {listaParaMostrar.length}{" "}
                    {listaParaMostrar.length === 1
                      ? "captura guardada"
                      : "capturas guardadas"}
                  </p>
                  <p className="text-xs opacity-65">
                    Hacé clic en una portada para ver reseñas o editar su imagen
                  </p>
                </div>

                <div
                  className={
                    juegoDetalleActivo
                      ? "grid grid-cols-1 sm:grid-cols-2 gap-4"
                      : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
                  }
                >
                  {listaParaMostrar.map((item) => {
                    const promedio = calcularPromedioGrupal(
                      item.calificaciones,
                    );
                    const seleccionado = juegoSeleccionadoId === item.id;
                    const imagenTarjeta = normalizarUrlSegura(item.imagenUrl);
                    const urlRobloxTarjeta = construirUrlRoblox(item.placeId);

                    return (
                      <article
                        key={item.id}
                        onClick={() => seleccionarJuegoParaDetalle(item)}
                        className={`group rounded-3xl border shadow-xs hover:shadow-lg transition-all cursor-pointer overflow-hidden flex flex-col ${superficieCard} ${
                          seleccionado ? acentoActual.bordeActivo : ""
                        }`}
                      >
                        <div className="relative aspect-video w-full bg-slate-900/30 overflow-hidden">
                          {imagenTarjeta && (
                            <img
                              src={imagenTarjeta}
                              alt={item.titulo}
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          )}

                          <div className="absolute top-3 right-3 flex items-center justify-end">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-extrabold backdrop-blur shadow-xs ${
                                esOscuro
                                  ? "bg-slate-900/85 text-amber-300 border border-slate-700/70"
                                  : "bg-white/95 text-amber-600 border border-amber-200/80"
                              }`}
                            >
                              ★{" "}
                              {promedio !== null
                                ? `${promedio} / 5`
                                : "Sin puntaje"}
                            </span>
                          </div>
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-base font-extrabold truncate">
                              {item.titulo}
                            </h3>
                            <span className="text-[11px] font-bold opacity-65 shrink-0">
                              {item.pendiente ? "⏳ Pendiente" : "✓ Jugado"}
                            </span>
                          </div>

                          {urlRobloxTarjeta ? (
                            <a
                              href={urlRobloxTarjeta}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              title="Abrir experiencia en Roblox"
                              className="block w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 text-center text-xs font-extrabold shadow-xs transition-colors"
                            >
                              ▶ Jugar
                            </a>
                          ) : (
                            <span
                              className={`block w-full rounded-2xl border px-3 py-2 text-center text-xs font-semibold opacity-70 ${superficieSub}`}
                            >
                              Tocá para ver detalle
                            </span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ) : (
              <section
                className={
                  juegoDetalleActivo
                    ? "lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
                    : "lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5"
                }
              >
                {listaParaMostrar.map((item) => {
                  const promedio = calcularPromedioGrupal(item.calificaciones);
                  const seleccionado = juegoSeleccionadoId === item.id;
                  const imagenTarjeta = normalizarUrlSegura(item.imagenUrl);
                  const urlRobloxTarjeta = construirUrlRoblox(item.placeId);

                  return (
                    <article
                      key={item.id}
                      onClick={() => seleccionarJuegoParaDetalle(item)}
                      className={`rounded-3xl border shadow-xs hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col ${superficieCard} ${
                        seleccionado ? acentoActual.bordeActivo : ""
                      }`}
                    >
                      <div className="relative h-44 w-full bg-slate-800/30 overflow-hidden">
                        {imagenTarjeta ? (
                          <img
                            src={imagenTarjeta}
                            alt={item.titulo}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs opacity-60">
                            Sin portada
                          </div>
                        )}

                        <div className="absolute top-3 right-3 flex items-center justify-end">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-extrabold backdrop-blur shadow-xs ${
                              esOscuro
                                ? "bg-slate-900/85 text-amber-300 border border-slate-700/70"
                                : "bg-white/95 text-amber-600 border border-amber-200/80"
                            }`}
                          >
                            ★{" "}
                            {promedio !== null
                              ? `${promedio} / 5`
                              : "Sin puntaje"}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <h3 className="text-base font-extrabold line-clamp-1">
                          {item.titulo}
                        </h3>

                        {urlRobloxTarjeta ? (
                          <a
                            href={urlRobloxTarjeta}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title="Abrir experiencia en Roblox"
                            className="block w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 text-center text-xs font-extrabold shadow-xs transition-colors"
                          >
                            ▶ Jugar
                          </a>
                        ) : (
                          <span
                            className={`block w-full rounded-2xl border px-3 py-2 text-center text-xs font-semibold opacity-70 ${superficieSub}`}
                          >
                            Tocá para ver detalle
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </section>
            )}

            {juegoDetalleActivo && (
              <aside
                className={`lg:col-span-4 rounded-3xl border shadow-lg flex flex-col lg:sticky lg:top-5 lg:max-h-[min(calc(100vh-2.5rem),44rem)] overflow-hidden ${superficieCard}`}
              >
                <div className="flex items-center justify-between gap-2 px-5 pt-4 pb-3 border-b border-slate-200/15 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider opacity-70">
                      Detalle y puntuación
                    </span>
                    {(() => {
                      const promDetalle = calcularPromedioGrupal(
                        juegoDetalleActivo.calificaciones,
                      );
                      return (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold border ${superficieSub} text-amber-400`}
                        >
                          ★ {promDetalle !== null ? `${promDetalle} / 5` : "—"}
                        </span>
                      );
                    })()}
                  </div>
                  <button
                    type="button"
                    onClick={() => setJuegoSeleccionadoId(null)}
                    className="rounded-xl px-2.5 py-1 text-xs font-bold border border-slate-300/30 opacity-75 hover:opacity-100 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-5 space-y-3.5 lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
                  {normalizarUrlSegura(juegoDetalleActivo.imagenUrl) && (
                    <img
                      src={normalizarUrlSegura(juegoDetalleActivo.imagenUrl)}
                      alt={juegoDetalleActivo.titulo}
                      className="w-full h-36 sm:h-40 object-cover rounded-2xl"
                    />
                  )}

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-xl font-extrabold leading-tight">
                        {juegoDetalleActivo.titulo}
                      </h3>
                      {separarCategorias(juegoDetalleActivo.genero).length >
                        0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {separarCategorias(juegoDetalleActivo.genero).map(
                            (cat) => (
                              <span
                                key={cat}
                                className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${superficieSub}`}
                              >
                                {cat}
                              </span>
                            ),
                          )}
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

                  {Object.values(juegoDetalleActivo.calificaciones).some(
                    (c) => c.puntaje > 0 || c.opinion.trim().length > 0,
                  ) && (
                    <div className="space-y-2">
                      <p className="text-xs font-bold opacity-75">
                        Calificaciones y opiniones en la sala
                      </p>
                      {Object.values(juegoDetalleActivo.calificaciones)
                        .filter(
                          (c) => c.puntaje > 0 || c.opinion.trim().length > 0,
                        )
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
                              <p className="leading-relaxed opacity-90">
                                {c.opinion}
                              </p>
                            )}
                          </div>
                        ))}
                    </div>
                  )}

                  <div
                    className={`rounded-2xl border p-3.5 space-y-3 ${superficieSub}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">
                        Tu calificación ({nombreUsuarioActual})
                      </span>
                    </div>

                    <SelectorEstrellas
                      valor={
                        puntajeMioDraft[juegoDetalleActivo.id] ??
                        juegoDetalleActivo.calificaciones[nombreUsuarioActual]
                          ?.puntaje ??
                        0
                      }
                      onChange={(val: number) =>
                        setPuntajeMioDraft((prev) => ({
                          ...prev,
                          [juegoDetalleActivo.id]: val,
                        }))
                      }
                    />

                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        Tu opinión personal
                      </label>
                      <textarea
                        rows={2}
                        value={
                          opinionMiaDraft[juegoDetalleActivo.id] ??
                          juegoDetalleActivo.calificaciones[nombreUsuarioActual]
                            ?.opinion ??
                          ""
                        }
                        onChange={(e) =>
                          setOpinionMiaDraft((prev) => ({
                            ...prev,
                            [juegoDetalleActivo.id]: e.target.value,
                          }))
                        }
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
                          onClick={() =>
                            setMostrarDesplegableCategoriasEditar(
                              (prev) => !prev,
                            )
                          }
                          className={`w-full rounded-xl border px-2.5 py-1.5 text-xs text-left flex items-center justify-between gap-1.5 ${
                            esOscuro
                              ? "bg-slate-900 border-slate-700 text-white"
                              : "bg-white border-slate-200 text-slate-800"
                          }`}
                        >
                          <span className="truncate">
                            {categoriasSeleccionadasEditarDetalle.length > 0
                              ? unirCategoriasConBarras(
                                  categoriasSeleccionadasEditarDetalle,
                                )
                              : "Elegir categorías..."}
                          </span>
                          <span className="text-[10px] opacity-65 shrink-0">
                            {mostrarDesplegableCategoriasEditar ? "▲" : "▼"}
                          </span>
                        </button>

                        {mostrarDesplegableCategoriasEditar && (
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
                              onChange={(e) =>
                                setFiltroCategoriasEditar(e.target.value)
                              }
                              placeholder="Filtrar..."
                              className={`w-full rounded-lg px-2 py-1 border text-[11px] focus:outline-none ${
                                esOscuro
                                  ? "bg-slate-800 border-slate-700 text-white"
                                  : "bg-slate-50 border-slate-200 text-slate-800"
                              }`}
                            />

                            <div className="max-h-36 overflow-y-auto flex flex-wrap gap-1">
                              {categoriasFiltradasEditar.map((cat) => {
                                const activa =
                                  categoriasSeleccionadasEditarDetalle.some(
                                    (c) =>
                                      claveCategoria(c) === claveCategoria(cat),
                                  );
                                return (
                                  <button
                                    key={cat}
                                    type="button"
                                    onClick={() =>
                                      alternarCategoriaEditar(
                                        juegoDetalleActivo.id,
                                        cat,
                                      )
                                    }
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
                                onClick={() =>
                                  setMostrarDesplegableCategoriasEditar(false)
                                }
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
                          value={
                            placeIdsEdicionDraft[juegoDetalleActivo.id] ??
                            juegoDetalleActivo.placeId
                          }
                          onChange={(e) =>
                            setPlaceIdsEdicionDraft((prev) => ({
                              ...prev,
                              [juegoDetalleActivo.id]: e.target.value,
                            }))
                          }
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
                        value={
                          imagenesEdicionDraft[juegoDetalleActivo.id] ??
                          juegoDetalleActivo.imagenUrl
                        }
                        onChange={(e) =>
                          setImagenesEdicionDraft((prev) => ({
                            ...prev,
                            [juegoDetalleActivo.id]: e.target.value,
                          }))
                        }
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
                      onClick={() => alternarPendiente(juegoDetalleActivo)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${superficieSub}`}
                    >
                      {juegoDetalleActivo.pendiente
                        ? "A jugados"
                        : "A pendientes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => eliminarJuego(juegoDetalleActivo.id)}
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500 px-3 py-2 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer"
                    >
                      Eliminar
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={guardandoId === juegoDetalleActivo.id}
                    onClick={() => guardarCambiosJuego(juegoDetalleActivo)}
                    className={`rounded-xl px-4 py-2 text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer ${acentoActual.botonPrimario}`}
                  >
                    {guardandoId === juegoDetalleActivo.id
                      ? "Guardando..."
                      : "Guardar cambios"}
                  </button>
                </div>
              </aside>
            )}
          </div>
        )}

        <section
          className={`rounded-3xl border shadow-xs p-4 sm:p-5 space-y-3 ${superficieCard}`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider opacity-75">
              Actividad reciente de la sala
            </h2>
            <span className="text-[11px] opacity-60">
              Últimos {salaActiva.actividadReciente.length} movimientos
            </span>
          </div>

          {salaActiva.actividadReciente.length === 0 ? (
            <p className="text-xs opacity-65">
              Todavía no hay movimientos registrados en esta sala.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {salaActiva.actividadReciente.map((ev) => (
                <li
                  key={ev.id}
                  className={`rounded-2xl border px-3.5 py-2 text-xs flex items-center justify-between gap-3 ${superficieSub}`}
                >
                  <span className="truncate">
                    <span>{ev.simbolo}</span>{" "}
                    <strong className="font-bold">{ev.actor}</strong>{" "}
                    <span className="opacity-90">{ev.texto}</span>
                  </span>
                  {ev.hora && (
                    <span className="text-[11px] font-mono opacity-60 shrink-0">
                      {ev.hora}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
