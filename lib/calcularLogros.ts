import { MetricaLogro } from "@/data/logrosRoblox50";
import { claveCategoria, separarCategorias } from "@/data/categoriasRoblox50";
import { LogroSala } from "@/lib/logrosSala";

export interface JuegoParaLogros {
  id: string;
  genero?: string;
  placeId?: string;
  imagenUrl?: string;
  pendiente?: boolean;
  calificaciones?: Record<
    string,
    {
      puntaje?: number;
      opinion?: string;
    }
  >;
}

export interface LogroCalculado extends LogroSala {
  valorActual: number;
  actualClamped: number;
  porcentaje: number;
  desbloqueado: boolean;
}

export interface ResumenMetricasSala {
  jugados: number;
  pendientes: number;
  total_juegos: number;
  resenas: number;
  puntajes_emitidos: number;
  categorias_distintas: number;
  coincidencias_exactas: number;
  cinco_estrellas: number;
  portadas_cargadas: number;
  con_place_id: number;
}

function promedioJuego(
  calificaciones?: Record<string, { puntaje?: number; opinion?: string }>
): number | null {
  if (!calificaciones) return null;
  const puntajes = Object.values(calificaciones)
    .map((c) => c?.puntaje)
    .filter((p): p is number => typeof p === "number" && !Number.isNaN(p) && p > 0);
  if (puntajes.length === 0) return null;
  const suma = puntajes.reduce((acc, n) => acc + n, 0);
  return Number((suma / puntajes.length).toFixed(1));
}

export function calcularMetricasDeJuegos(
  juegos: JuegoParaLogros[]
): ResumenMetricasSala {
  let jugados = 0;
  let pendientes = 0;
  let resenas = 0;
  let puntajes_emitidos = 0;
  let coincidencias_exactas = 0;
  let cinco_estrellas = 0;
  let portadas_cargadas = 0;
  let con_place_id = 0;
  const categoriasUnicas = new Set<string>();

  for (const juego of juegos) {
    const esPendiente = Boolean(juego.pendiente);
    if (esPendiente) {
      pendientes += 1;
    } else {
      jugados += 1;
    }

    if (juego.imagenUrl && juego.imagenUrl.trim().length > 0) {
      portadas_cargadas += 1;
    }

    if (juego.placeId && juego.placeId.trim().length > 0) {
      con_place_id += 1;
    }

    if (juego.genero) {
      for (const parte of separarCategorias(juego.genero)) {
        const clave = claveCategoria(parte);
        if (clave && clave !== "general") {
          categoriasUnicas.add(clave);
        }
      }
    }

    const calList = juego.calificaciones
      ? Object.values(juego.calificaciones)
      : [];

    const votosPositivos: number[] = [];

    for (const cal of calList) {
      if (cal?.opinion && cal.opinion.trim().length > 0) {
        resenas += 1;
      }
      if (typeof cal?.puntaje === "number" && cal.puntaje > 0) {
        puntajes_emitidos += 1;
        votosPositivos.push(cal.puntaje);
      }
    }

    if (votosPositivos.length >= 2) {
      const primero = votosPositivos[0];
      if (votosPositivos.every((v) => v === primero)) {
        coincidencias_exactas += 1;
      }
    }

    if (!esPendiente) {
      const prom = promedioJuego(juego.calificaciones);
      if (prom !== null && prom >= 4.8) {
        cinco_estrellas += 1;
      }
    }
  }

  return {
    jugados,
    pendientes,
    total_juegos: juegos.length,
    resenas,
    puntajes_emitidos,
    categorias_distintas: categoriasUnicas.size,
    coincidencias_exactas,
    cinco_estrellas,
    portadas_cargadas,
    con_place_id,
  };
}

export function calcularLogrosSala(
  logrosSala: LogroSala[],
  juegos: JuegoParaLogros[]
): {
  logros: LogroCalculado[];
  metricas: ResumenMetricasSala;
  desbloqueadosCount: number;
} {
  const metricas = calcularMetricasDeJuegos(juegos);

  const logros: LogroCalculado[] = logrosSala.map((logro) => {
    const metricaClave: MetricaLogro = logro.metrica || "jugados";
    const valorActual = metricas[metricaClave] ?? 0;
    const metaSegura = Math.max(1, Number(logro.meta) || 1);
    const actualClamped = Math.min(valorActual, metaSegura);
    const porcentaje = Math.min(
      100,
      Math.max(0, Math.round((valorActual / metaSegura) * 100))
    );
    const desbloqueado = valorActual >= metaSegura;

    return {
      ...logro,
      meta: metaSegura,
      valorActual,
      actualClamped,
      porcentaje,
      desbloqueado,
    };
  });

  const desbloqueadosCount = logros.filter((l) => l.desbloqueado).length;

  return {
    logros,
    metricas,
    desbloqueadosCount,
  };
}