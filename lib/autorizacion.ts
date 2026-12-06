import "server-only";
import { DecodedIdToken } from "firebase-admin/auth";
import { getAdminAuth } from "./firebaseAdmin";

export type TipoErrorAutorizacion = "auth" | "servidor";

export type ResultadoVerificacionToken =
  | { exito: true; uid: string; tokenDecodificado: DecodedIdToken }
  | { exito: false; tipoError: TipoErrorAutorizacion; mensaje: string };

/**
 * Verifica un token ID de Firebase enviado desde el cliente.
 * Separa los errores de autenticación (token inválido/expirado/ausente)
 * de los errores internos del servidor.
 */
export async function verificarIdToken(
  token: string
): Promise<ResultadoVerificacionToken> {
  if (!token || typeof token !== "string") {
    return {
      exito: false,
      tipoError: "auth",
      mensaje: "Token de autenticación no proporcionado o inválido.",
    };
  }

  try {
    const auth = getAdminAuth();
    const tokenDecodificado = await auth.verifyIdToken(token);
    return {
      exito: true,
      uid: tokenDecodificado.uid,
      tokenDecodificado,
    };
  } catch (error: unknown) {
    const err = error as { code?: string; message?: string };
    const code = err?.code || "";
    const esErrorAuth =
      typeof code === "string" && (code.startsWith("auth/") || code.includes("auth/"));

    if (esErrorAuth) {
      return {
        exito: false,
        tipoError: "auth",
        mensaje: err.message || "Token de autenticación no válido o expirado.",
      };
    }

    return {
      exito: false,
      tipoError: "servidor",
      mensaje: "Error de servidor al verificar las credenciales de autenticación.",
    };
  }
}

export interface ResultadoValidacionMembresia {
  autorizado: boolean;
  motivo?: string;
}

/**
 * Función preparatoria de membresía/autorización basada en la pertenencia por creadorUid.
 * Compara si el uid del usuario autenticado coincide con el creadorUid del recurso.
 */
export function esCreadorRecurso(
  uidUsuario: string,
  creadorUid: string
): boolean {
  if (!uidUsuario || !creadorUid) return false;
  return uidUsuario === creadorUid;
}

/**
 * Función preparatoria para validar acceso a un recurso según el creadorUid.
 */
export function validarMembresiaCreador(
  uidUsuario: string,
  creadorUid: string
): ResultadoValidacionMembresia {
  if (!uidUsuario) {
    return { autorizado: false, motivo: "Identificador de usuario no válido." };
  }
  if (!creadorUid) {
    return { autorizado: false, motivo: "Creador del recurso no especificado." };
  }
  if (uidUsuario !== creadorUid) {
    return { autorizado: false, motivo: "El usuario no es el creador del recurso." };
  }
  return { autorizado: true };
}
