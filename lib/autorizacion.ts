import "server-only";

export interface DecodedIdToken {
  aud: string;
  auth_time: number;
  email?: string;
  email_verified?: boolean;
  firebase: {
    identities: { [key: string]: any };
    sign_in_provider: string;
    [key: string]: any;
  };
  iss: string;
  sub: string;
  uid: string;
  user_id: string;
  iat: number;
  exp: number;
  [key: string]: any;
}

export type TipoErrorAutorizacion = "auth" | "servidor";

export type ResultadoVerificacionToken =
  | { exito: true; uid: string; tokenDecodificado: DecodedIdToken }
  | { exito: false; tipoError: TipoErrorAutorizacion; mensaje: string };

/**
 * Verifica un token ID de Firebase enviado desde el cliente usando la API REST de Google Identity Toolkit.
 * Esto evita importar firebase-admin/auth y resuelve el error ERR_REQUIRE_ESM (jwks-rsa / jose) en Vercel Node 26.
 */
export async function verificarIdToken(
  token: string,
): Promise<ResultadoVerificacionToken> {
  if (!token || typeof token !== "string") {
    return {
      exito: false,
      tipoError: "auth",
      mensaje: "Token de autenticación no proporcionado o inválido.",
    };
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) {
    console.error(
      "Falta la variable NEXT_PUBLIC_FIREBASE_API_KEY para validar el ID token.",
    );
    return {
      exito: false,
      tipoError: "servidor",
      mensaje: "Error de configuración del servidor de autenticación.",
    };
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idToken: token }),
      },
    );

    const data = (await res.json()) as {
      error?: { code?: number; message?: string };
      users?: Array<{
        localId: string;
        email?: string;
        emailVerified?: boolean;
        displayName?: string;
        providerUserInfo?: Array<{ providerId: string }>;
      }>;
    };

    if (!res.ok || data.error || !data.users || data.users.length === 0) {
      const msg =
        data.error?.message || "Token de autenticación no válido o expirado.";
      return {
        exito: false,
        tipoError: "auth",
        mensaje: msg,
      };
    }

    const user = data.users[0];
    const uid = user.localId;
    const projectId =
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
      process.env.FIREBASE_PROJECT_ID ||
      "";

    const tokenDecodificado: DecodedIdToken = {
      uid,
      user_id: uid,
      sub: uid,
      email: user.email,
      email_verified: user.emailVerified,
      aud: projectId,
      iss: `https://securetoken.google.com/${projectId}`,
      auth_time: Math.floor(Date.now() / 1000),
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
      firebase: {
        identities: user.email ? { email: [user.email] } : {},
        sign_in_provider: user.providerUserInfo?.[0]?.providerId || "password",
      },
    };

    return {
      exito: true,
      uid,
      tokenDecodificado,
    };
  } catch (error: unknown) {
    console.error(
      "Error al verificar token con Google Identity Toolkit:",
      error,
    );
    return {
      exito: false,
      tipoError: "servidor",
      mensaje:
        "Error de servidor al verificar las credenciales de autenticación.",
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
  creadorUid: string,
): boolean {
  if (!uidUsuario || !creadorUid) return false;
  return uidUsuario === creadorUid;
}

/**
 * Función preparatoria para validar acceso a un recurso según el creadorUid.
 */
export function validarMembresiaCreador(
  uidUsuario: string,
  creadorUid: string,
): ResultadoValidacionMembresia {
  if (!uidUsuario) {
    return { autorizado: false, motivo: "Identificador de usuario no válido." };
  }
  if (!creadorUid) {
    return {
      autorizado: false,
      motivo: "Creador del recurso no especificado.",
    };
  }
  if (uidUsuario !== creadorUid) {
    return {
      autorizado: false,
      motivo: "El usuario no es el creador del recurso.",
    };
  }
  return { autorizado: true };
}

export type RolEnSala = "creador" | "admin" | "miembro";

export interface DatosSalaAutorizacion {
  creadorUid?: string;
  miembros?: Record<string, "admin" | "miembro">;
  miembrosUids?: string[];
}

/**
 * Obtiene el rol real de un usuario dentro de una sala según creadorUid y el mapa miembros.
 */
export function obtenerRolEnSala(
  uidUsuario: string | null | undefined,
  sala: DatosSalaAutorizacion | null | undefined,
): RolEnSala | null {
  if (!uidUsuario || !sala) return null;

  if (sala.creadorUid && sala.creadorUid === uidUsuario) {
    return "creador";
  }

  const rolEnMapa = sala.miembros?.[uidUsuario];
  if (rolEnMapa === "admin") return "admin";
  if (rolEnMapa === "miembro") return "miembro";

  if (
    Array.isArray(sala.miembrosUids) &&
    sala.miembrosUids.includes(uidUsuario)
  ) {
    return "miembro";
  }

  return null;
}

/**
 * Indica si el usuario puede realizar acciones administrativas/críticas en la sala
 * (ser creador o tener rol "admin" en el mapa miembros).
 */
export function puedeAdministrarSala(
  uidUsuario: string | null | undefined,
  sala: DatosSalaAutorizacion | null | undefined,
): boolean {
  const rol = obtenerRolEnSala(uidUsuario, sala);
  return rol === "creador" || rol === "admin";
}
