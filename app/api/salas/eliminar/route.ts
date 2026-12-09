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
    const salaSnap = await salaRef.get();

    if (!salaSnap.exists) {
      return NextResponse.json(
        { error: "La sala no existe." },
        { status: 404 },
      );
    }

    const salaData = salaSnap.data() ?? {};
    const creadorUid =
      typeof salaData.creadorUid === "string" ? salaData.creadorUid.trim() : "";
    const miembrosObj =
      salaData.miembros && typeof salaData.miembros === "object"
        ? (salaData.miembros as Record<string, unknown>)
        : {};
    const rolEnMapa = miembrosObj[uidActual];

    const tieneEsquemaMembresia =
      Boolean(creadorUid) || Object.keys(miembrosObj).length > 0;

    const autorizado = tieneEsquemaMembresia
      ? Boolean(uidActual) &&
        (creadorUid === uidActual || rolEnMapa === "admin")
      : Boolean(uidActual);

    if (!autorizado) {
      return NextResponse.json(
        {
          error:
            "Acceso denegado. Solo el creador o un administrador de la sala puede eliminarla.",
        },
        { status: 403 },
      );
    }

    const juegosSnap = await db
      .collection("juegos_roblox")
      .where("salaId", "==", salaId)
      .get();

    const batch = db.batch();
    juegosSnap.docs.forEach((juegoDoc) => {
      batch.delete(juegoDoc.ref);
    });
    batch.delete(salaRef);
    await batch.commit();

    return NextResponse.json({
      ok: true,
      salaId,
      juegosEliminados: juegosSnap.size,
    });
  } catch (error) {
    console.error("Error en POST /api/salas/eliminar:", error);
    return NextResponse.json(
      { error: "No se pudo eliminar la sala en el servidor." },
      { status: 500 },
    );
  }
}
