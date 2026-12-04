import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase"; // Ajustá esta ruta si tu archivo firebase está en otro lado
import {
  CategoriaLogro,
  DefinicionLogro,
  LOGROS_BASE_50,
} from "@/data/logrosRoblox50"; // Ajustá si no usás alias @/

export interface LogroSala extends DefinicionLogro {
  salaId: string;
  esPersonalizado?: boolean;
  eliminado?: boolean;
}

export type EntradaLogroSala = Omit<DefinicionLogro, "id"> & {
  id?: string;
  esPersonalizado?: boolean;
};

const COLECCION_LOGROS_SALA = "logros_sala";

/**
 * Obtiene la lista final de logros de una sala combinando LOGROS_BASE_50
 * con las creaciones, ediciones y eliminaciones guardadas en Firestore.
 */
export async function obtenerLogrosDeSala(salaId: string): Promise<LogroSala[]> {
  if (!salaId) {
    return LOGROS_BASE_50.map((logro) => ({ ...logro, salaId: "" }));
  }

  const q = query(
    collection(db, COLECCION_LOGROS_SALA),
    where("salaId", "==", salaId)
  );
  const snapshot = await getDocs(q);

  const overridesPorId = new Map<string, Partial<LogroSala>>();
  const logrosNuevos: LogroSala[] = [];

  snapshot.forEach((docSnap) => {
    const data = docSnap.data() as Partial<LogroSala>;
    const idDoc = data.id || docSnap.id;

    const esLogroBase = LOGROS_BASE_50.some((base) => base.id === idDoc);

    if (esLogroBase) {
      overridesPorId.set(idDoc, { ...data, id: idDoc, salaId });
    } else if (!data.eliminado) {
      logrosNuevos.push({
        id: idDoc,
        salaId,
        icono: data.icono || "🏆",
        titulo: data.titulo || "Logro sin título",
        descripcion: data.descripcion || "",
        categoria: (data.categoria as CategoriaLogro) || "Progreso",
        meta: typeof data.meta === "number" ? data.meta : 1,
        metrica: data.metrica || "jugados",
        esPersonalizado: true,
        eliminado: false,
      });
    }
  });

  const logrosBaseResueltos: LogroSala[] = [];

  for (const base of LOGROS_BASE_50) {
    const override = overridesPorId.get(base.id);
    if (override?.eliminado) {
      continue;
    }

    logrosBaseResueltos.push({
      ...base,
      ...override,
      id: base.id,
      salaId,
      eliminado: false,
    });
  }

  return [...logrosBaseResueltos, ...logrosNuevos];
}

/**
 * Crea un logro nuevo o guarda los cambios de uno existente dentro de la sala.
 */
export async function guardarLogroSala(
  salaId: string,
  logro: EntradaLogroSala
): Promise<LogroSala> {
  if (!salaId) {
    throw new Error("Falta el salaId para guardar el logro.");
  }

  const idFinal =
    logro.id && logro.id.trim().length > 0
      ? logro.id.trim()
      : `logro-custom-${Date.now()}`;

  const esLogroBase = LOGROS_BASE_50.some((base) => base.id === idFinal);

  const documentoFinal: LogroSala = {
    id: idFinal,
    salaId,
    icono: logro.icono.trim() || "🏆",
    titulo: logro.titulo.trim(),
    descripcion: logro.descripcion.trim(),
    categoria: logro.categoria,
    meta: Math.max(1, Number(logro.meta) || 1),
    metrica: logro.metrica,
    esPersonalizado: esLogroBase ? false : logro.esPersonalizado ?? true,
    eliminado: false,
  };

  await setDoc(doc(db, COLECCION_LOGROS_SALA, idFinal), documentoFinal, {
    merge: true,
  });

  return documentoFinal;
}

/**
 * Elimina un logro de la sala:
 * - Si es personalizado, borra el documento en Firestore.
 * - Si es uno de los 50 base, lo marca como eliminado solo en esa sala.
 */
export async function eliminarLogroSala(
  salaId: string,
  logroId: string,
  esPersonalizado?: boolean
): Promise<void> {
  if (!salaId || !logroId) return;

  const esLogroBase = LOGROS_BASE_50.some((base) => base.id === logroId);

  if (esPersonalizado || !esLogroBase) {
    await deleteDoc(doc(db, COLECCION_LOGROS_SALA, logroId));
    return;
  }

  await setDoc(
    doc(db, COLECCION_LOGROS_SALA, logroId),
    {
      id: logroId,
      salaId,
      eliminado: true,
    },
    { merge: true }
  );
}

/**
 * Quita la marca de "eliminado" de un logro base en la sala para volver a mostrarlo.
 */
export async function restaurarLogroBaseSala(
  salaId: string,
  logroId: string
): Promise<void> {
  if (!salaId || !logroId) return;

  await setDoc(
    doc(db, COLECCION_LOGROS_SALA, logroId),
    {
      id: logroId,
      salaId,
      eliminado: false,
    },
    { merge: true }
  );
}