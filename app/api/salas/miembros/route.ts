import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "@/lib/firebaseAdmin";
import { protegerRutaApi } from "@/lib/protegerRutaApi";

export const runtime = "nodejs";

type AccionMiembro = "cambiar_rol" | "expulsar";
type RolEditable = "admin" | "miembro";

export async function POST(req: NextRequest) {
  const authResult = await protegerRutaApi(req);
  if (!authResult.esValido) {
    return authResult.respuestaError;
  }

  const uidSolicitante = authResult.uid;

  try {
    const body = (await req.json()) as {
      salaId?: unknown;
      targetUid?: unknown;
      accion?: unknown;
      nuevoRol?: unknown;
    };

    const salaId = typeof body?.salaId === "string" ? body.salaId.trim() : "";
    const targetUid =
      typeof body?.targetUid === "string" ? body.targetUid.trim() : "";
    const accion = body?.accion as AccionMiembro;
    const nuevoRol = body?.nuevoRol as RolEditable;

    if (
      !salaId ||
      !targetUid ||
      (accion !== "cambiar_rol" && accion !== "expulsar")
    ) {
      return NextResponse.json(
        { error: "Parámetros inválidos para gestionar miembros." },
        { status: 400 },
      );
    }

    if (
      accion === "cambiar_rol" &&
      nuevoRol !== "admin" &&
      nuevoRol !== "miembro"
    ) {
      return NextResponse.json(
        { error: "Rol destino no válido." },
        { status: 400 },
      );
    }

    const db = getAdminFirestore();
    const salaRef = db.collection("salas_gaming").doc(salaId);

    const resultado = await db.runTransaction(async (tx) => {
      const snap = await tx.get(salaRef);
      if (!snap.exists) {
        return { ok: false as const, status: 404, error: "La sala no existe." };
      }

      const data = snap.data() ?? {};
      const creadorUid =
        typeof data.creadorUid === "string" ? data.creadorUid.trim() : "";
      const miembrosObj =
        data.miembros && typeof data.miembros === "object"
          ? { ...(data.miembros as Record<string, unknown>) }
          : {};

      const esCreador = Boolean(creadorUid) && creadorUid === uidSolicitante;
      const esAdmin = miembrosObj[uidSolicitante] === "admin";

      if (!esCreador && !esAdmin) {
        return {
          ok: false as const,
          status: 403,
          error: "Solo el creador o un administrador puede gestionar miembros.",
        };
      }

      if (targetUid === creadorUid) {
        return {
          ok: false as const,
          status: 403,
          error: "No se puede modificar ni expulsar al creador de la sala.",
        };
      }

      if (accion === "cambiar_rol") {
        if (!(targetUid in miembrosObj)) {
          return {
            ok: false as const,
            status: 404,
            error: "El usuario objetivo no pertenece a la sala.",
          };
        }

        tx.set(
          salaRef,
          {
            miembros: {
              ...miembrosObj,
              [targetUid]: nuevoRol,
            },
          },
          { merge: true },
        );

        return { ok: true as const, accion, targetUid, rol: nuevoRol };
      }

      // accion === "expulsar"
      delete miembrosObj[targetUid];
      tx.set(
        salaRef,
        {
          miembros: miembrosObj,
          miembrosUids: FieldValue.arrayRemove(targetUid),
        },
        { merge: true },
      );

      return { ok: true as const, accion, targetUid };
    });

    if (!resultado.ok) {
      return NextResponse.json(
        { error: resultado.error },
        { status: resultado.status },
      );
    }

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en POST /api/salas/miembros:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar la membresía en el servidor." },
      { status: 500 },
    );
  }
}
