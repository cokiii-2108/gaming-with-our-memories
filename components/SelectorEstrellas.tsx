"use client";

import { useState } from "react";

interface SelectorEstrellasProps {
  valor: number;
  onChange: (nuevoValor: number) => void;
  deshabilitado?: boolean;
}

export function SelectorEstrellas({
  valor,
  onChange,
  deshabilitado = false,
}: SelectorEstrellasProps) {
  const [hoverValor, setHoverValor] = useState<number | null>(null);
  const activoVisual = hoverValor !== null ? hoverValor : valor;

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((estrella) => {
        const llena = estrella <= activoVisual;
        return (
          <button
            key={estrella}
            type="button"
            disabled={deshabilitado}
            onMouseEnter={() => !deshabilitado && setHoverValor(estrella)}
            onMouseLeave={() => setHoverValor(null)}
            onClick={() => onChange(estrella === valor ? 0 : estrella)}
            title={`${estrella} ${estrella === 1 ? "estrella" : "estrellas"}`}
            className={`text-xl leading-none transition-transform ${
              deshabilitado
                ? "cursor-default opacity-80"
                : "hover:scale-110 cursor-pointer"
            } ${llena ? "text-amber-400" : "text-slate-300"}`}
          >
            ★
          </button>
        );
      })}
      <span className="ml-1.5 text-xs font-semibold opacity-75">
        {valor > 0 ? `${valor}/5` : "—"}
      </span>
    </div>
  );
}
