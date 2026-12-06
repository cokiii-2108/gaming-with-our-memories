import { NextRequest, NextResponse } from "next/server";
import { getAdminFirestore } from "@/lib/firebaseAdmin";
import { protegerRutaApi } from "@/lib/protegerRutaApi";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const authResult = await protegerRutaApi(req);
  if (!authResult.esValido) {
    return authResult.respuestaError;
  }

  const uidActual = authResult.uid;

  try {
    const body = (await req.json()) as { salaId?: unknown };
    const salaId = typeof body?.salaId === "string" ? body.salaId.trim() : "";

    if (!salaId) {
      return NextResponse.json(
        { error: "Falta el identificador de la sala." },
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
      const creadorActual =
        typeof data.creadorUid === "string" && data.creadorUid.trim().length > 0
          ? data.creadorUid.trim()
          : null;

      // Si la sala aún no tiene creadorUid (salas antiguas), el primer usuario autenticado que la reclama queda como creadorUid único.
      const creadorUidFinal = creadorActual ?? uidActual;
      const esCreador = creadorUidFinal === uidActual;

      const miembrosPrevios =
        data.miembros && typeof data.miembros === "object"
          ? (data.miembros as Record<string, unknown>)
          : {};

      const rolPrevio = miembrosPrevios[uidActual];
      const rolFinal = esCreador
        ? "admin"
        : rolPrevio === "admin"
          ? "miembro"
          : typeof rolPrevio === "string" && rolPrevio.trim().length > 0
            ? rolPrevio
            : "miembro";

      const miembrosUidsPrevios = Array.isArray(data.miembrosUids)
        ? data.miembrosUids.filter(
            (id): id is string =>
              typeof id === "string" && id.trim().length > 0,
          )
        : [];
      const miembrosUidsActualizados = miembrosUidsPrevios.includes(uidActual)
        ? miembrosUidsPrevios
        : [...miembrosUidsPrevios, uidActual];

      tx.set(
        salaRef,
        {
          creadorUid: creadorUidFinal,
          miembros: {
            ...miembrosPrevios,
            [uidActual]: rolFinal,
          },
          miembrosUids: miembrosUidsActualizados,
        },
        { merge: true },
      );

      return {
        ok: true as const,
        salaId,
        creadorUid: creadorUidFinal,
        rol: rolFinal,
      };
    });

    if (!resultado.ok) {
      return NextResponse.json(
        { error: resultado.error },
        { status: resultado.status },
      );
    }

    return NextResponse.json({
      ok: true,
      salaId: resultado.salaId,
      creadorUid: resultado.creadorUid,
      rol: resultado.rol,
    });
  } catch (error) {
    console.error("Error en POST /api/salas/unirse:", error);
    return NextResponse.json(
      { error: "No se pudo registrar la membresía en la sala." },
      { status: 500 },
    );
  }
}
