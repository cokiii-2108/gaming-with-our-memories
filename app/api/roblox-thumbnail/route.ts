import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const placeId = request.nextUrl.searchParams.get("placeId")?.trim() ?? "";

  if (!/^\d+$/.test(placeId)) {
    return NextResponse.json(
      { error: "Ingresá un placeId numérico válido." },
      { status: 400 }
    );
  }

  try {
    const endpoint = `https://thumbnails.roblox.com/v1/places/gameicons?placeIds=${placeId}&returnPolicy=PlaceHolder&size=512x512&format=Png&isCircular=false`;
    const respuesta = await fetch(endpoint, {
      next: { revalidate: 86400 },
    });

    if (!respuesta.ok) {
      return NextResponse.json(
        { error: "Roblox no respondió correctamente al pedir la miniatura." },
        { status: 502 }
      );
    }

    const datos = await respuesta.json();
    const primerElemento = Array.isArray(datos?.data) ? datos.data[0] : null;
    const imageUrl =
      typeof primerElemento?.imageUrl === "string"
        ? primerElemento.imageUrl
        : "";
    const estado =
      typeof primerElemento?.state === "string"
        ? primerElemento.state
        : "Completed";

    if (!imageUrl || estado === "Blocked") {
      return NextResponse.json(
        {
          error:
            "No se encontró una portada pública disponible para ese placeId.",
          imageUrl: "",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      placeId,
      imageUrl,
      estado,
    });
  } catch (error) {
    console.error("Error al consultar miniatura de Roblox:", error);
    return NextResponse.json(
      { error: "Error de red al consultar la miniatura en Roblox." },
      { status: 500 }
    );
  }
}