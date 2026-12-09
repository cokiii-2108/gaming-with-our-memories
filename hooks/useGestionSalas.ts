import type { Dispatch, SetStateAction } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, runTransaction } from "firebase/firestore";
import { parsearEtiquetaConectado } from "@/lib/gwomHelpers";
import {
  STORAGE_SALA_ACTIVA_KEY,
  type SalaGaming,
} from "@/types/gwom";

interface UseGestionSalasParams {
  salaActiva: SalaGaming | null;
  setSalaActiva: Dispatch<SetStateAction<SalaGaming | null>>;
  setSalasGuardadas: Dispatch<SetStateAction<SalaGaming[]>>;
  setEliminandoSalaId: Dispatch<SetStateAction<string | null>>;
  setConfirmarEliminarSalaId: Dispatch<SetStateAction<string | null>>;
  setErrorUnirseSala: Dispatch<SetStateAction<string>>;
  setAvisoSala: Dispatch<SetStateAction<string>>;
  esAdminActivo: boolean;
  emailKeyActual: string;
  nombreUsuarioActual: string;
  registrarActividadSala: (salaId: string, texto: string) => Promise<void>;
}

export function useGestionSalas({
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
}: UseGestionSalasParams) {
  function puedeGestionarSala(sala: SalaGaming | null | undefined): boolean {
    if (!sala) return false;

    const uidActual = auth.currentUser?.uid || "";
    const tieneEsquemaMembresia =
      Boolean(sala.creadorUid) ||
      (sala.miembros !== undefined && Object.keys(sala.miembros).length > 0);

    if (tieneEsquemaMembresia) {
      if (!uidActual) return false;
      if (sala.creadorUid === uidActual) return true;
      return sala.miembros?.[uidActual] === "admin";
    }

    const creadorParsed = parsearEtiquetaConectado(sala.creadaPor || "Usuario");
    return (
      esAdminActivo ||
      (emailKeyActual
        ? Boolean(creadorParsed.emailKey) &&
          creadorParsed.emailKey === emailKeyActual
        : creadorParsed.apodo.trim().toLowerCase() ===
          nombreUsuarioActual.trim().toLowerCase())
    );
  }

  async function manejarEliminarSala(sala: SalaGaming) {
    if (!puedeGestionarSala(sala)) {
      setErrorUnirseSala(
        "Solo el creador o un administrador de la sala puede eliminarla.",
      );
      return;
    }

    setEliminandoSalaId(sala.id);
    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) {
        setErrorUnirseSala("Debés iniciar sesión para eliminar una sala.");
        return;
      }

      const res = await fetch("/api/salas/eliminar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ salaId: sala.id }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorUnirseSala(
          data.error || "No se pudo eliminar la sala en el servidor.",
        );
        return;
      }

      setSalasGuardadas((prev) => prev.filter((s) => s.id !== sala.id));
      setConfirmarEliminarSalaId(null);

      if (salaActiva?.id === sala.id) {
        setSalaActiva(null);
        try {
          window.sessionStorage.removeItem(STORAGE_SALA_ACTIVA_KEY);
        } catch {
          // ignorar
        }
      }
    } catch (error) {
      console.error("Error al eliminar la sala:", error);
      setErrorUnirseSala("No se pudo eliminar la sala.");
    } finally {
      setEliminandoSalaId(null);
    }
  }

  async function expulsarJugadorDeSala(etiquetaRaw: string) {
    if (!salaActiva || !puedeGestionarSala(salaActiva)) return;
    setAvisoSala("");
    const quitado = parsearEtiquetaConectado(etiquetaRaw);

    try {
      const uidActual = auth.currentUser?.uid || "";
      const idsMiembros = Array.isArray(salaActiva.miembrosUids)
        ? salaActiva.miembrosUids
        : salaActiva.miembros
          ? Object.keys(salaActiva.miembros)
          : [];

      const candidatosUid = idsMiembros.filter(
        (uid) =>
          Boolean(uid) && uid !== uidActual && uid !== salaActiva.creadorUid,
      );

      // Si hay un único miembro candidato claro o coincide con un uid registrado,
      // validamos y quitamos la membresía en el servidor antes de tocar `conectados`.
      if (candidatosUid.length === 1) {
        const idToken = await auth.currentUser?.getIdToken();
        if (!idToken) {
          setAvisoSala(
            "Debés iniciar sesión para quitar jugadores de la sala.",
          );
          return;
        }

        const res = await fetch("/api/salas/miembros", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            salaId: salaActiva.id,
            targetUid: candidatosUid[0],
            accion: "expulsar",
          }),
        });

        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setAvisoSala(
            data.error ||
              "No se pudo quitar al jugador de la sala en el servidor.",
          );
          return;
        }
      }

      const salaRef = doc(db, "salas_gaming", salaActiva.id);
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(salaRef);
        if (!snap.exists()) return;
        const actuales = Array.isArray(snap.data().conectados)
          ? snap.data().conectados.map((u: unknown) => String(u))
          : [];
        const actualizados = actuales.filter((u: string) => u !== etiquetaRaw);
        transaction.update(salaRef, { conectados: actualizados });
      });

      await registrarActividadSala(
        salaActiva.id,
        `quitó a ${quitado.apodo} de la sala`,
      );
    } catch (error) {
      console.error("Error al quitar jugador de la sala:", error);
      setAvisoSala("No se pudo quitar al jugador de la sala.");
    }
  }

  return {
    manejarEliminarSala,
    expulsarJugadorDeSala,
  };
}
