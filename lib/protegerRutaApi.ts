import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { verificarIdToken, ResultadoVerificacionToken } from "./autorizacion";

export type ResultadoProteccionApi =
  | { esValido: true; uid: string; tokenDecodificado: ResultadoVerificacionToken & { exito: true } }
  | { esValido: false; respuestaError: NextResponse };

/**
 * Helper para validar solicitudes en rutas API de Next.js.
 * Extrae el token del header `Authorization: Bearer <token>`, lo verifica,
 * y devuelve el `uid` autenticado o una `NextResponse` de error lista para retornar.
 */
export async function protegerRutaApi(
  req: NextRequest
): Promise<ResultadoProteccionApi> {
  const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      esValido: false,
      respuestaError: NextResponse.json(
        { error: "Acceso denegado. Encabezado Authorization Bearer requerido." },
        { status: 401 }
      ),
    };
  }

  const token = authHeader.substring(7).trim();
  if (!token) {
    return {
      esValido: false,
      respuestaError: NextResponse.json(
        { error: "Token de autenticación no proporcionado." },
        { status: 401 }
      ),
    };
  }

  const resultado = await verificarIdToken(token);

  if (!resultado.exito) {
    const status = resultado.tipoError === "auth" ? 401 : 500;
    return {
      esValido: false,
      respuestaError: NextResponse.json(
        { error: resultado.mensaje },
        { status }
      ),
    };
  }

  return {
    esValido: true,
    uid: resultado.uid,
    tokenDecodificado: resultado,
  };
}
