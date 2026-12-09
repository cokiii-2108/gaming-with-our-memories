import { useEffect, useMemo, useRef, useState } from "react";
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
import { db } from "@/lib/firebase";
import {
  CATALOGO_ROBLOX_100,
  type JuegoCatalogoRoblox,
} from "@/data/catalogoRoblox100";
import {
  CATEGORIAS_BASE_50,
  claveCategoria,
  limpiarNombreCategoria,
  separarCategorias,
  unirCategoriasConBarras,
} from "@/data/categoriasRoblox50";
import {
  type CalificacionJugador,
  type CategoriaExtraDoc,
  type CriterioOrden,
  type FiltroRapido,
  type JuegoRoblox,
  type ModoRuleta,
  type PestanaActiva,
  type SalaGaming,
} from "@/types/gwom";
import {
  normalizarUrlSegura,
} from "@/lib/gwomHelpers";
import {
  calcularPromedioGrupal,
  extraerCalificacionesDesdeDoc,
  normalizarClaveJuego,
  normalizarPlaceId,
} from "@/lib/juegosSync";

interface UseJuegosYRuletaParams {
  salaActiva: SalaGaming | null;
  tieneUsuarioSeleccionado: boolean;
  nombreUsuarioActual: string;
  simboloUsuarioActual: string;
  colorIdentUsuarioActual: CalificacionJugador["color"];
  pestana: PestanaActiva;
  setPestana: (pestana: PestanaActiva) => void;
  categoriasExtra: CategoriaExtraDoc[];
  selectorCatNuevoRef: { current: HTMLDivElement | null };
  selectorCatEditarRef: { current: HTMLDivElement | null };
  setAvisoSala: (aviso: string) => void;
  registrarActividadSala: (salaId: string, texto: string) => Promise<void>;
}

export function useJuegosYRuleta({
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
}: UseJuegosYRuletaParams) {
  const timerRuletaRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [busqueda, setBusqueda] = useState<string>("");
  const [filtroRapido, setFiltroRapido] = useState<FiltroRapido>("todos");
  const [ordenActual, setOrdenActual] = useState<CriterioOrden>("reciente");
  const [mostrarFormJuego, setMostrarFormJuego] = useState<boolean>(false);
  const [juegoSeleccionadoId, setJuegoSeleccionadoId] = useState<string | null>(
    null,
  );
  const [modalRuletaAbierto, setModalRuletaAbierto] = useState<boolean>(false);
  const [modoRuletaActivo, setModoRuletaActivo] =
    useState<ModoRuleta>("pendientes");
  const [rotacionRuletaDeg, setRotacionRuletaDeg] = useState<number>(0);
  const [girandoRuleta, setGirandoRuleta] = useState<boolean>(false);
  const [juegoGanadorRuleta, setJuegoGanadorRuleta] =
    useState<JuegoRoblox | null>(null);
  const [juegos, setJuegos] = useState<JuegoRoblox[]>([]);
  const [cargandoLista, setCargandoLista] = useState<boolean>(false);
  const [refrescandoManual, setRefrescandoManual] = useState<boolean>(false);
  const [juegosCatalogoExtra, setJuegosCatalogoExtra] = useState<
    JuegoCatalogoRoblox[]
  >([]);
  const [busquedaCatalogo, setBusquedaCatalogo] = useState<string>("");
  const [mostrarDesplegableCategorias, setMostrarDesplegableCategorias] =
    useState<boolean>(false);
  const [filtroCategoriasNuevo, setFiltroCategoriasNuevo] =
    useState<string>("");
  const [
    mostrarDesplegableCategoriasEditar,
    setMostrarDesplegableCategoriasEditar,
  ] = useState<boolean>(false);
  const [filtroCategoriasEditar, setFiltroCategoriasEditar] =
    useState<string>("");
  const [placeIdConsulta, setPlaceIdConsulta] = useState<string>("");
  const [buscandoPortada, setBuscandoPortada] = useState<boolean>(false);
  const [estadoPortada, setEstadoPortada] = useState<string>("");
  const [nuevoTitulo, setNuevoTitulo] = useState("");
  const [categoriasSeleccionadasNuevo, setCategoriasSeleccionadasNuevo] =
    useState<string[]>([]);
  const [nuevaImagenUrl, setNuevaImagenUrl] = useState("");
  const [nuevoEsPendiente, setNuevoEsPendiente] = useState(false);
  const [creandoJuego, setCreandoJuego] = useState(false);
  const [puntajeMioDraft, setPuntajeMioDraft] = useState<
    Record<string, number>
  >({});
  const [opinionMiaDraft, setOpinionMiaDraft] = useState<
    Record<string, string>
  >({});
  const [imagenesEdicionDraft, setImagenesEdicionDraft] = useState<
    Record<string, string>
  >({});
  const [generosEdicionDraft, setGenerosEdicionDraft] = useState<
    Record<string, string>
  >({});
  const [placeIdsEdicionDraft, setPlaceIdsEdicionDraft] = useState<
    Record<string, string>
  >({});
  const [guardandoId, setGuardandoId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (timerRuletaRef.current) {
        clearTimeout(timerRuletaRef.current);
      }
    };
  }, []);

  useEffect(() => {
    function manejarClickFuera(event: MouseEvent) {
      const target = event.target as Node;
      if (
        selectorCatNuevoRef.current &&
        !selectorCatNuevoRef.current.contains(target)
      ) {
        setMostrarDesplegableCategorias(false);
      }
      if (
        selectorCatEditarRef.current &&
        !selectorCatEditarRef.current.contains(target)
      ) {
        setMostrarDesplegableCategoriasEditar(false);
      }
    }

    document.addEventListener("mousedown", manejarClickFuera);
    return () => document.removeEventListener("mousedown", manejarClickFuera);
  }, [selectorCatNuevoRef, selectorCatEditarRef]);

  const catalogoCompleto = useMemo(() => {
    const mapaTitulos = new Set<string>();
    const mapaPlaceIds = new Set<string>();
    const combinados: JuegoCatalogoRoblox[] = [];

    for (const extra of juegosCatalogoExtra) {
      const clave = normalizarClaveJuego(extra.titulo);
      const pid = normalizarPlaceId(extra.placeId);
      if (!clave) continue;
      if (!mapaTitulos.has(clave) && (!pid || !mapaPlaceIds.has(pid))) {
        mapaTitulos.add(clave);
        if (pid) mapaPlaceIds.add(pid);
        combinados.push(extra);
      }
    }

    for (const base of CATALOGO_ROBLOX_100) {
      const clave = normalizarClaveJuego(base.titulo);
      const pid = normalizarPlaceId(base.placeId);
      if (!clave) continue;
      if (!mapaTitulos.has(clave) && (!pid || !mapaPlaceIds.has(pid))) {
        mapaTitulos.add(clave);
        if (pid) mapaPlaceIds.add(pid);
        combinados.push(base);
      }
    }

    return combinados;
  }, [juegosCatalogoExtra]);

  const mapaPlaceIdPorTitulo = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const item of catalogoCompleto) {
      const pid = normalizarPlaceId(item.placeId);
      const clave = normalizarClaveJuego(item.titulo);
      if (pid && clave) {
        mapa.set(clave, pid);
      }
    }
    return mapa;
  }, [catalogoCompleto]);

  const categoriasDisponibles = useMemo(() => {
    const lista: string[] = [];
    const vistas = new Set<string>();
    const clavesReemplazadas = new Set<string>();
    const clavesEliminadas = new Set<string>();

    for (const extra of categoriasExtra) {
      if (extra.eliminada) {
        if (extra.reemplazaClave) clavesEliminadas.add(extra.reemplazaClave);
        if (extra.nombre) clavesEliminadas.add(claveCategoria(extra.nombre));
      } else if (extra.reemplazaClave) {
        clavesReemplazadas.add(extra.reemplazaClave);
      }
    }

    const agregarSiNoExiste = (raw: string, ignorarSiReemplazada = false) => {
      const limpia = limpiarNombreCategoria(raw);
      const clave = claveCategoria(limpia);
      if (!limpia || !clave || clave === "general" || vistas.has(clave)) return;
      if (clavesEliminadas.has(clave)) return;
      if (ignorarSiReemplazada && clavesReemplazadas.has(clave)) return;
      vistas.add(clave);
      lista.push(limpia);
    };

    for (const base of CATEGORIAS_BASE_50) {
      const claveBase = claveCategoria(base);
      if (clavesEliminadas.has(claveBase)) continue;
      const reemplazo = categoriasExtra.find(
        (e) => !e.eliminada && e.reemplazaClave === claveBase,
      );
      if (reemplazo) {
        agregarSiNoExiste(reemplazo.nombre, false);
      } else {
        agregarSiNoExiste(base, true);
      }
    }

    for (const extra of categoriasExtra) {
      if (!extra.eliminada) {
        agregarSiNoExiste(extra.nombre, false);
      }
    }

    for (const j of juegos) {
      for (const parte of separarCategorias(j.genero)) {
        agregarSiNoExiste(parte, true);
      }
    }

    return lista;
  }, [categoriasExtra, juegos]);

  const categoriasFiltradasNuevo = useMemo(() => {
    const q = claveCategoria(filtroCategoriasNuevo);
    if (!q) return categoriasDisponibles;
    return categoriasDisponibles.filter((cat) =>
      claveCategoria(cat).includes(q),
    );
  }, [filtroCategoriasNuevo, categoriasDisponibles]);

  const categoriasFiltradasEditar = useMemo(() => {
    const q = claveCategoria(filtroCategoriasEditar);
    if (!q) return categoriasDisponibles;
    return categoriasDisponibles.filter((cat) =>
      claveCategoria(cat).includes(q),
    );
  }, [filtroCategoriasEditar, categoriasDisponibles]);

  const sugerenciasCatalogo = useMemo(() => {
    const q = busquedaCatalogo.trim().toLowerCase();
    if (!q) return catalogoCompleto.slice(0, 8);
    return catalogoCompleto
      .filter(
        (j) =>
          j.titulo.toLowerCase().includes(q) ||
          j.categoria.toLowerCase().includes(q) ||
          j.placeId.includes(q),
      )
      .slice(0, 8);
  }, [busquedaCatalogo, catalogoCompleto]);

  useEffect(() => {
    if (!tieneUsuarioSeleccionado) return;
    const unsubscribe = onSnapshot(
      collection(db, "catalogo_juegos_extra"),
      (snapshot) => {
        const extras: JuegoCatalogoRoblox[] = snapshot.docs.map((d) => {
          const data = d.data();
          const placeId = normalizarPlaceId(String(data.placeId ?? ""));
          const imagenGuardada = normalizarUrlSegura(
            String(data.imagenUrl ?? ""),
          );
          return {
            id: d.id,
            titulo: String(data.titulo ?? "").trim(),
            categoria:
              unirCategoriasConBarras(
                separarCategorias(String(data.categoria ?? "")),
              ) || "General",
            placeId,
            universeId: String(data.universeId ?? "").trim(),
            imagenOficialApi: imagenGuardada,
            verificado: Boolean(placeId || imagenGuardada),
            estadoVerificacion: "En catálogo",
          };
        });
        setJuegosCatalogoExtra(extras);
      },
      (err) => {
        console.error("Error leyendo catálogo extra:", err);
      },
    );
    return () => unsubscribe();
  }, [tieneUsuarioSeleccionado]);

  async function sincronizarJuegoEnCatalogoAutomatico(datos: {
    titulo: string;
    categoria: string;
    placeId: string;
    imagenUrl: string;
  }) {
    const tituloLimpio = datos.titulo.trim();
    const claveTitulo = normalizarClaveJuego(tituloLimpio);
    if (!claveTitulo) return;

    const placeIdLimpio = normalizarPlaceId(datos.placeId);
    const categoriaLimpia =
      unirCategoriasConBarras(separarCategorias(datos.categoria)) || "General";
    const imagenLimpia = normalizarUrlSegura(datos.imagenUrl);

    const snapshotExtra = await getDocs(
      collection(db, "catalogo_juegos_extra"),
    );
    const coincidenciaExtra = snapshotExtra.docs.find((d) => {
      const data = d.data();
      const claveDoc = normalizarClaveJuego(String(data.titulo ?? ""));
      const pidDoc = normalizarPlaceId(String(data.placeId ?? ""));
      return (
        claveDoc === claveTitulo ||
        (Boolean(placeIdLimpio) && Boolean(pidDoc) && pidDoc === placeIdLimpio)
      );
    });

    if (coincidenciaExtra) {
      const dataActual = coincidenciaExtra.data();
      const actualizacion: Record<string, unknown> = {};
      if (categoriaLimpia) {
        actualizacion.categoria = categoriaLimpia;
      }
      if (placeIdLimpio) {
        actualizacion.placeId = placeIdLimpio;
      } else if (normalizarPlaceId(String(dataActual.placeId ?? ""))) {
        actualizacion.placeId = normalizarPlaceId(
          String(dataActual.placeId ?? ""),
        );
      }
      if (imagenLimpia) {
        actualizacion.imagenUrl = imagenLimpia;
      }
      if (Object.keys(actualizacion).length > 0) {
        actualizacion.actualizadoEn = serverTimestamp();
        await updateDoc(
          doc(db, "catalogo_juegos_extra", coincidenciaExtra.id),
          actualizacion,
        );
      }
      return;
    }

    const existeEnCatalogoBase = CATALOGO_ROBLOX_100.some((base) => {
      const claveBase = normalizarClaveJuego(base.titulo);
      const pidBase = normalizarPlaceId(base.placeId);
      return (
        claveBase === claveTitulo ||
        (Boolean(placeIdLimpio) &&
          Boolean(pidBase) &&
          pidBase === placeIdLimpio)
      );
    });

    if (existeEnCatalogoBase) {
      return;
    }

    await addDoc(collection(db, "catalogo_juegos_extra"), {
      titulo: tituloLimpio,
      tituloClave: claveTitulo,
      categoria: categoriaLimpia,
      placeId: placeIdLimpio,
      imagenUrl: imagenLimpia,
      creadoEn: serverTimestamp(),
    });
  }

  function aplicarSnapshotJuegos(
    docs: Array<{ id: string; data: () => Record<string, unknown> }>,
  ) {
    const lista: JuegoRoblox[] = docs
      .map((documento) => {
        const data = documento.data();
        const creadoEnObj = data.creadoEn as { toMillis?: () => number } | null;
        const creadoEnMs =
          creadoEnObj && typeof creadoEnObj.toMillis === "function"
            ? creadoEnObj.toMillis()
            : 0;
        const titulo = String(data.titulo ?? "");
        const placeIdGuardado = normalizarPlaceId(String(data.placeId ?? ""));
        const placeIdResuelto =
          placeIdGuardado ||
          mapaPlaceIdPorTitulo.get(normalizarClaveJuego(titulo)) ||
          "";
        const generoFormateado =
          unirCategoriasConBarras(
            separarCategorias(String(data.genero ?? "")),
          ) || "General";

        return {
          id: documento.id,
          salaId: String(data.salaId ?? ""),
          titulo,
          genero: generoFormateado,
          placeId: placeIdResuelto,
          imagenUrl: normalizarUrlSegura(String(data.imagenUrl ?? "")),
          pendiente: Boolean(data.pendiente ?? false),
          calificaciones: extraerCalificacionesDesdeDoc(data),
          creadoEnMs,
        };
      })
      .sort((a, b) => b.creadoEnMs - a.creadoEnMs);

    setJuegos(lista);

    setPuntajeMioDraft((prev) => {
      const next = { ...prev };
      for (const item of lista) {
        const actual = item.calificaciones[nombreUsuarioActual];
        if (next[item.id] === undefined) {
          next[item.id] = actual?.puntaje ?? 0;
        }
      }
      return next;
    });

    setOpinionMiaDraft((prev) => {
      const next = { ...prev };
      for (const item of lista) {
        const actual = item.calificaciones[nombreUsuarioActual];
        if (next[item.id] === undefined) {
          next[item.id] = actual?.opinion ?? "";
        }
      }
      return next;
    });

    setImagenesEdicionDraft((prev) => {
      const next = { ...prev };
      for (const item of lista) {
        if (next[item.id] === undefined) {
          next[item.id] = item.imagenUrl;
        }
      }
      return next;
    });

    setGenerosEdicionDraft((prev) => {
      const next = { ...prev };
      for (const item of lista) {
        if (next[item.id] === undefined) {
          next[item.id] = item.genero;
        }
      }
      return next;
    });

    setPlaceIdsEdicionDraft((prev) => {
      const next = { ...prev };
      for (const item of lista) {
        if (next[item.id] === undefined) {
          next[item.id] = item.placeId;
        }
      }
      return next;
    });
  }

  useEffect(() => {
    if (!salaActiva) {
      setJuegos([]);
      return;
    }

    setCargandoLista(true);
    const consulta = query(
      collection(db, "juegos_roblox"),
      where("salaId", "==", salaActiva.id),
    );

    const unsubscribe = onSnapshot(
      consulta,
      (snapshot) => {
        aplicarSnapshotJuegos(snapshot.docs);
        setCargandoLista(false);
      },
      (error) => {
        console.error("Error al escuchar juegos de la sala:", error);
        setAvisoSala("No se pudieron cargar los juegos en tiempo real.");
        setCargandoLista(false);
      },
    );

    return () => unsubscribe();
  }, [salaActiva?.id, mapaPlaceIdPorTitulo]);

  async function recargarJuegosManualmente() {
    if (!salaActiva) return;
    setAvisoSala("");
    setRefrescandoManual(true);
    try {
      const consulta = query(
        collection(db, "juegos_roblox"),
        where("salaId", "==", salaActiva.id),
      );
      const snapshot = await getDocs(consulta);
      aplicarSnapshotJuegos(snapshot.docs);
    } catch (error) {
      console.error("Error al recargar juegos:", error);
      setAvisoSala("No se pudo actualizar la lista de juegos.");
    } finally {
      setRefrescandoManual(false);
    }
  }

  async function consultarPortadaPorPlaceId(placeId: string): Promise<string> {
    const limpio = normalizarPlaceId(placeId);
    if (!limpio) return "";
    try {
      const resp = await fetch(
        `/api/roblox-thumbnail?placeId=${encodeURIComponent(limpio)}`,
      );
      if (!resp.ok) return "";
      const data = await resp.json();
      return typeof data?.imageUrl === "string"
        ? normalizarUrlSegura(data.imageUrl)
        : "";
    } catch {
      return "";
    }
  }

  async function seleccionarJuegoDelCatalogo(juego: JuegoCatalogoRoblox) {
    const pid = normalizarPlaceId(juego.placeId);
    setNuevoTitulo(juego.titulo);
    const partesCat = separarCategorias(juego.categoria).filter(
      (c) => claveCategoria(c) !== "general",
    );
    setCategoriasSeleccionadasNuevo(partesCat);
    setMostrarDesplegableCategorias(false);
    setPlaceIdConsulta(pid);
    setEstadoPortada("");

    if (pid) {
      setBuscandoPortada(true);
      const urlOficial = await consultarPortadaPorPlaceId(pid);
      setBuscandoPortada(false);
      if (urlOficial) {
        setNuevaImagenUrl(urlOficial);
        setEstadoPortada("Portada oficial cargada automáticamente.");
        return;
      }
    }

    const portadaCatalogo = normalizarUrlSegura(juego.imagenOficialApi ?? "");
    if (portadaCatalogo) {
      setNuevaImagenUrl(portadaCatalogo);
      setEstadoPortada("Portada del catálogo cargada.");
      return;
    }

    setNuevaImagenUrl("");
    setEstadoPortada(
      juego.verificado
        ? "No se pudo cargar la portada ahora; podés pegar una URL con https://."
        : "Este juego aún no tiene Place ID verificado: ingresá un Place ID o URL con https://.",
    );
  }

  async function manejarBuscarPortadaManual() {
    setEstadoPortada("");
    const limpio = normalizarPlaceId(placeIdConsulta);
    if (!limpio) {
      setEstadoPortada(
        "Ingresá un ID numérico de experiencia o pegá el link del juego de Roblox.",
      );
      return;
    }
    setPlaceIdConsulta(limpio);
    setBuscandoPortada(true);
    const urlOficial = await consultarPortadaPorPlaceId(limpio);
    setBuscandoPortada(false);
    if (urlOficial) {
      setNuevaImagenUrl(urlOficial);
      setEstadoPortada("Portada oficial encontrada.");
    } else {
      setEstadoPortada("No se encontró portada para ese Place ID.");
    }
  }

  function alternarCategoriaNuevo(categoria: string) {
    const limpia = limpiarNombreCategoria(categoria);
    const clave = claveCategoria(limpia);
    if (!limpia || !clave) return;

    setCategoriasSeleccionadasNuevo((prev) => {
      const existe = prev.some((c) => claveCategoria(c) === clave);
      if (existe) {
        return prev.filter((c) => claveCategoria(c) !== clave);
      }
      return [...prev, limpia];
    });
  }

  function alternarCategoriaEditar(juegoId: string, categoria: string) {
    const limpia = limpiarNombreCategoria(categoria);
    const clave = claveCategoria(limpia);
    if (!limpia || !clave) return;

    setGenerosEdicionDraft((prev) => {
      const actualStr = prev[juegoId] ?? "";
      const listaActual = separarCategorias(actualStr).filter(
        (c) => claveCategoria(c) !== "general",
      );
      const existe = listaActual.some((c) => claveCategoria(c) === clave);
      const siguienteLista = existe
        ? listaActual.filter((c) => claveCategoria(c) !== clave)
        : [...listaActual, limpia];
      return {
        ...prev,
        [juegoId]: unirCategoriasConBarras(siguienteLista),
      };
    });
  }

  async function manejarCrearJuego(e: React.FormEvent) {
    e.preventDefault();
    if (!salaActiva || !nuevoTitulo.trim()) return;
    setAvisoSala("");

    const tituloLimpio = nuevoTitulo.trim();
    const claveTitulo = normalizarClaveJuego(tituloLimpio);
    const generoLimpio =
      unirCategoriasConBarras(categoriasSeleccionadasNuevo) || "General";
    const imagenCruda = nuevaImagenUrl.trim();
    const imagenLimpia = normalizarUrlSegura(imagenCruda);
    const placeIdLimpio =
      normalizarPlaceId(placeIdConsulta) ||
      mapaPlaceIdPorTitulo.get(claveTitulo) ||
      "";

    if (imagenCruda && !imagenLimpia) {
      setAvisoSala(
        "La URL de portada debe empezar con https:// o quedar vacía.",
      );
      return;
    }

    const yaExisteEnSala = juegos.some((j) => {
      const mismaClave = normalizarClaveJuego(j.titulo) === claveTitulo;
      const mismoPlaceId =
        Boolean(placeIdLimpio) &&
        Boolean(normalizarPlaceId(j.placeId)) &&
        normalizarPlaceId(j.placeId) === placeIdLimpio;
      return mismaClave || mismoPlaceId;
    });

    if (yaExisteEnSala) {
      setAvisoSala(
        `"${tituloLimpio}" ya está agregado en esta sala. No se permiten juegos duplicados.`,
      );
      return;
    }

    setCreandoJuego(true);
    try {
      await sincronizarJuegoEnCatalogoAutomatico({
        titulo: tituloLimpio,
        categoria: generoLimpio,
        placeId: placeIdLimpio,
        imagenUrl: imagenLimpia,
      });

      await addDoc(collection(db, "juegos_roblox"), {
        salaId: salaActiva.id,
        titulo: tituloLimpio,
        tituloClave: claveTitulo,
        genero: generoLimpio,
        placeId: placeIdLimpio,
        imagenUrl: imagenLimpia,
        pendiente: nuevoEsPendiente,
        calificaciones: {},
        creadoEn: serverTimestamp(),
      });

      await registrarActividadSala(
        salaActiva.id,
        nuevoEsPendiente
          ? `sumó "${tituloLimpio}" a pendientes y al catálogo`
          : `agregó "${tituloLimpio}" al catálogo`,
      );

      setNuevoTitulo("");
      setCategoriasSeleccionadasNuevo([]);
      setFiltroCategoriasNuevo("");
      setNuevaImagenUrl("");
      setPlaceIdConsulta("");
      setEstadoPortada("");
      setBusquedaCatalogo("");
      setMostrarDesplegableCategorias(false);
      setNuevoEsPendiente(false);
      setMostrarFormJuego(false);
    } catch (error) {
      console.error("Error al crear juego:", error);
      setAvisoSala("No se pudo guardar el juego en la sala.");
    } finally {
      setCreandoJuego(false);
    }
  }

  async function guardarCambiosJuego(item: JuegoRoblox) {
    if (!salaActiva) return;
    setAvisoSala("");

    const draftImagenCruda = (
      imagenesEdicionDraft[item.id] ?? item.imagenUrl
    ).trim();
    const draftImagen = normalizarUrlSegura(draftImagenCruda);
    if (draftImagenCruda && !draftImagen) {
      setAvisoSala("La URL de portada editada debe empezar con https://.");
      return;
    }

    const draftPlaceIdCrudo = (
      placeIdsEdicionDraft[item.id] ?? item.placeId
    ).trim();
    const draftPlaceId = normalizarPlaceId(draftPlaceIdCrudo);
    if (draftPlaceIdCrudo && !draftPlaceId) {
      setAvisoSala(
        "El Place ID debe ser numérico (o pegá el link completo del juego de Roblox).",
      );
      return;
    }

    setGuardandoId(item.id);
    try {
      const puntajeElegido =
        puntajeMioDraft[item.id] ??
        item.calificaciones[nombreUsuarioActual]?.puntaje ??
        0;
      const opinionElegida =
        opinionMiaDraft[item.id] ??
        item.calificaciones[nombreUsuarioActual]?.opinion ??
        "";
      const draftGenero =
        unirCategoriasConBarras(
          separarCategorias(generosEdicionDraft[item.id] ?? item.genero),
        ) || "General";

      const siguienteCalificaciones: Record<string, CalificacionJugador> = {
        ...item.calificaciones,
      };

      if (puntajeElegido > 0 || opinionElegida.trim().length > 0) {
        siguienteCalificaciones[nombreUsuarioActual] = {
          jugador: nombreUsuarioActual,
          simbolo: simboloUsuarioActual,
          color: colorIdentUsuarioActual,
          puntaje: puntajeElegido,
          opinion: opinionElegida.trim(),
        };
      } else {
        delete siguienteCalificaciones[nombreUsuarioActual];
      }

      await updateDoc(doc(db, "juegos_roblox", item.id), {
        genero: draftGenero,
        placeId: draftPlaceId,
        imagenUrl: draftImagen,
        calificaciones: siguienteCalificaciones,
      });

      setMostrarDesplegableCategoriasEditar(false);

      try {
        await sincronizarJuegoEnCatalogoAutomatico({
          titulo: item.titulo,
          categoria: draftGenero,
          placeId: draftPlaceId,
          imagenUrl: draftImagen,
        });
      } catch (errCatalogo) {
        console.warn(
          "No se pudo sincronizar el juego en el catálogo global:",
          errCatalogo,
        );
      }

      try {
        await registrarActividadSala(
          salaActiva.id,
          puntajeElegido > 0
            ? `puntuó "${item.titulo}" con ★ ${puntajeElegido}`
            : `actualizó "${item.titulo}"`,
        );
      } catch (errActividad) {
        console.warn(
          "No se pudo registrar la actividad de la sala:",
          errActividad,
        );
      }
    } catch (error) {
      console.error("Error al guardar cambios del juego:", error);
      setAvisoSala("No se pudieron guardar los cambios del juego.");
    } finally {
      setGuardandoId(null);
    }
  }

  async function alternarPendiente(item: JuegoRoblox) {
    if (!salaActiva) return;
    setAvisoSala("");
    const siguientePendiente = !item.pendiente;
    try {
      await updateDoc(doc(db, "juegos_roblox", item.id), {
        pendiente: siguientePendiente,
      });
      await registrarActividadSala(
        salaActiva.id,
        siguientePendiente
          ? `movió "${item.titulo}" a pendientes`
          : `marcó "${item.titulo}" como jugado`,
      );
    } catch (error) {
      console.error("Error al cambiar estado pendiente:", error);
      setAvisoSala("No se pudo mover el juego de estado.");
    }
  }

  async function eliminarJuego(id: string) {
    if (!salaActiva) return;
    setAvisoSala("");
    const objetivo = juegos.find((j) => j.id === id);
    try {
      await deleteDoc(doc(db, "juegos_roblox", id));
      if (juegoSeleccionadoId === id) {
        setJuegoSeleccionadoId(null);
      }
      if (objetivo) {
        await registrarActividadSala(
          salaActiva.id,
          `eliminó "${objetivo.titulo}"`,
        );
      }
    } catch (error) {
      console.error("Error al eliminar juego:", error);
      setAvisoSala("No se pudo eliminar el juego.");
    }
  }

  const juegosJugados = useMemo(
    () => juegos.filter((j) => !j.pendiente),
    [juegos],
  );

  const juegosPendientes = useMemo(
    () => juegos.filter((j) => j.pendiente),
    [juegos],
  );

  const juegosConImagen = useMemo(
    () => juegos.filter((j) => Boolean(normalizarUrlSegura(j.imagenUrl))),
    [juegos],
  );

  const candidatosRuleta = useMemo(() => {
    return modoRuletaActivo === "pendientes" ? juegosPendientes : juegos;
  }, [modoRuletaActivo, juegosPendientes, juegos]);

  function abrirModalRuleta(modo: ModoRuleta) {
    if (timerRuletaRef.current) {
      clearTimeout(timerRuletaRef.current);
      timerRuletaRef.current = null;
    }
    setAvisoSala("");
    setModoRuletaActivo(modo);
    setGirandoRuleta(false);
    setJuegoGanadorRuleta(null);
    setModalRuletaAbierto(true);
  }

  function girarRuletaAnimada() {
    if (girandoRuleta || candidatosRuleta.length === 0) return;

    const total = candidatosRuleta.length;
    const indiceGanador = Math.floor(Math.random() * total);
    const elegido = candidatosRuleta[indiceGanador];

    const anguloPorGajo = 360 / total;
    const centroGajoDeg = indiceGanador * anguloPorGajo + anguloPorGajo / 2;
    const objetivoModulo = (360 - (centroGajoDeg % 360) + 360) % 360;
    const actualModulo = ((rotacionRuletaDeg % 360) + 360) % 360;
    const delta = (objetivoModulo - actualModulo + 360) % 360;

    const nuevaRotacion = rotacionRuletaDeg + 360 * 6 + delta;

    setJuegoGanadorRuleta(null);
    setGirandoRuleta(true);
    setRotacionRuletaDeg(nuevaRotacion);

    if (timerRuletaRef.current) {
      clearTimeout(timerRuletaRef.current);
    }

    timerRuletaRef.current = setTimeout(() => {
      setGirandoRuleta(false);
      setJuegoGanadorRuleta(elegido);
      if (salaActiva) {
        registrarActividadSala(
          salaActiva.id,
          `giró la ruleta (${
            modoRuletaActivo === "pendientes" ? "Pendientes" : "Todos"
          }) y salió "${elegido.titulo}"`,
        );
      }
    }, 4300);
  }

  function cerrarModalRuleta() {
    if (timerRuletaRef.current) clearTimeout(timerRuletaRef.current);
    setGirandoRuleta(false);
    setModalRuletaAbierto(false);
  }

  function cambiarModoRuleta(modo: ModoRuleta) {
    setModoRuletaActivo(modo);
    setJuegoGanadorRuleta(null);
  }

  function seleccionarJuegoParaDetalle(item: JuegoRoblox) {
    const seleccionado = juegoSeleccionadoId === item.id;
    const miCal = item.calificaciones[nombreUsuarioActual];
    setPuntajeMioDraft((prev) => ({
      ...prev,
      [item.id]: miCal?.puntaje ?? 0,
    }));
    setOpinionMiaDraft((prev) => ({
      ...prev,
      [item.id]: miCal?.opinion ?? "",
    }));
    setImagenesEdicionDraft((prev) => ({
      ...prev,
      [item.id]: item.imagenUrl,
    }));
    setGenerosEdicionDraft((prev) => ({
      ...prev,
      [item.id]: item.genero,
    }));
    setPlaceIdsEdicionDraft((prev) => ({
      ...prev,
      [item.id]: item.placeId,
    }));
    setMostrarDesplegableCategoriasEditar(false);
    setJuegoSeleccionadoId(seleccionado ? null : item.id);
  }

  function irAlJuegoGanador(juego: JuegoRoblox) {
    const miCal = juego.calificaciones[nombreUsuarioActual];
    setPuntajeMioDraft((prev) => ({
      ...prev,
      [juego.id]: miCal?.puntaje ?? 0,
    }));
    setOpinionMiaDraft((prev) => ({
      ...prev,
      [juego.id]: miCal?.opinion ?? "",
    }));
    setImagenesEdicionDraft((prev) => ({
      ...prev,
      [juego.id]: juego.imagenUrl,
    }));
    setGenerosEdicionDraft((prev) => ({
      ...prev,
      [juego.id]: juego.genero,
    }));
    setPlaceIdsEdicionDraft((prev) => ({
      ...prev,
      [juego.id]: juego.placeId,
    }));
    setMostrarDesplegableCategoriasEditar(false);

    setModalRuletaAbierto(false);
    setJuegoGanadorRuleta(null);
    setPestana(juego.pendiente ? "pendientes" : "juegos");
    setBusqueda("");
    setFiltroRapido("todos");
    setJuegoSeleccionadoId(juego.id);
  }

  const rankingOrdenado = useMemo(() => {
    return [...juegosJugados]
      .map((j) => ({
        ...j,
        promedio: calcularPromedioGrupal(j.calificaciones),
      }))
      .sort((a, b) => {
        if (a.promedio === null && b.promedio === null) return 0;
        if (a.promedio === null) return 1;
        if (b.promedio === null) return -1;
        return b.promedio - a.promedio;
      });
  }, [juegosJugados]);

  const listaParaMostrar = useMemo(() => {
    let base: JuegoRoblox[] = [];
    if (pestana === "pendientes") base = juegosPendientes;
    else if (pestana === "ranking") base = rankingOrdenado;
    else if (pestana === "galeria") base = juegosConImagen;
    else base = juegosJugados;

    const q = busqueda.trim().toLowerCase();
    if (q) {
      base = base.filter((j) => {
        const textoOpiniones = Object.values(j.calificaciones)
          .map((c) => `${c.jugador} ${c.opinion}`)
          .join(" ")
          .toLowerCase();
        return (
          j.titulo.toLowerCase().includes(q) ||
          j.genero.toLowerCase().includes(q) ||
          textoOpiniones.includes(q)
        );
      });
    }

    if (filtroRapido === "favoritos") {
      base = base.filter((j) => {
        const prom = calcularPromedioGrupal(j.calificaciones);
        return prom !== null && prom >= 4;
      });
    } else if (filtroRapido === "falta_puntuar") {
      base = base.filter((j) => {
        const mia = j.calificaciones[nombreUsuarioActual];
        return !mia || mia.puntaje <= 0;
      });
    }

    const criterioEfectivo: CriterioOrden =
      pestana === "ranking" && ordenActual === "reciente"
        ? "mayor_puntaje"
        : ordenActual;

    const ordenada = [...base];
    if (criterioEfectivo === "alfabetico") {
      ordenada.sort((a, b) =>
        a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" }),
      );
    } else if (criterioEfectivo === "mayor_puntaje") {
      ordenada.sort((a, b) => {
        const pa = calcularPromedioGrupal(a.calificaciones);
        const pb = calcularPromedioGrupal(b.calificaciones);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pb - pa;
      });
    } else if (criterioEfectivo === "menor_puntaje") {
      ordenada.sort((a, b) => {
        const pa = calcularPromedioGrupal(a.calificaciones);
        const pb = calcularPromedioGrupal(b.calificaciones);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pa - pb;
      });
    } else {
      ordenada.sort((a, b) => b.creadoEnMs - a.creadoEnMs);
    }

    return ordenada;
  }, [
    pestana,
    juegosPendientes,
    rankingOrdenado,
    juegosConImagen,
    juegosJugados,
    busqueda,
    filtroRapido,
    ordenActual,
    nombreUsuarioActual,
  ]);

  const juegoDetalleActivo = useMemo(() => {
    if (!juegoSeleccionadoId) return null;
    return listaParaMostrar.find((j) => j.id === juegoSeleccionadoId) ?? null;
  }, [juegoSeleccionadoId, listaParaMostrar]);

  return {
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
    setModoRuletaActivo,
    rotacionRuletaDeg,
    girandoRuleta,
    setGirandoRuleta,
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
    setGenerosEdicionDraft,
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
  };
}
