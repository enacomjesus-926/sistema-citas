'use client'

import { SearchX, X } from 'lucide-react'

interface EmptySearchProps {
    onClear: () => void
}

export default function EmptySearch({ onClear }: EmptySearchProps) {
    return (
        <div className="flex flex-col items-center justify-center border border-zinc-900 bg-zinc-950/20 py-32 px-4 text-center animate-in fade-in duration-700">
            <div className="relative mb-8">
                <SearchX size={48} className="text-zinc-800" />
                <div className="absolute -right-2 -top-2 h-4 w-4 bg-accent animate-pulse" />
            </div>

            <h3 className="text-xl font-light text-white uppercase tracking-[0.3em] font-serif italic mb-4">
                Sin coincidencias de <span className="text-accent underline decoration-1 underline-offset-8">Élite</span>
            </h3>

            <p className="max-w-md text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-relaxed mb-10">
                No hemos encontrado perfiles que coincidan con tu selección perfeccionista.
                Prueba ampliando tus criterios para descubrir nuevas joyas en nuestra colección.
            </p>

            <button
                onClick={onClear}
                className="flex items-center gap-3 border border-accent/30 bg-transparent px-10 py-4 text-[9px] font-black text-accent uppercase tracking-[0.4em] transition-all hover:bg-accent hover:text-black"
            >
                <X size={14} />
                LIMPIAR FILTROS
            </button>
        </div>
    )
}
