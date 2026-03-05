'use client'

import { Crown, ShieldCheck } from 'lucide-react'
import ProtectedImage from './ProtectedImage'
import { useScreenshotProtection } from '@/hooks/useScreenshotProtection'

interface MasseurCardProps {
    masseur: any
}

export default function MasseurCard({ masseur }: MasseurCardProps) {
    const { isBlurry } = useScreenshotProtection()

    return (
        <div className="group relative aspect-[3/4] overflow-hidden rounded-none border border-zinc-900 bg-black transition-all duration-700">
            {/* Image Section - PROTECTED */}
            <ProtectedImage
                src={masseur.photo_url || 'https://images.unsplash.com/photo-1544161515-4ae6ce6db87e?auto=format&fit=crop&q=80&w=400'}
                alt={masseur.name}
                modelName={masseur.name}
                isBlurry={isBlurry}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />

            {/* Premium Badge */}
            <div className="absolute top-4 right-4 z-30 flex h-6 w-6 items-center justify-center bg-black/40 backdrop-blur-md border border-accent/20 rounded-none text-accent">
                {masseur.tier === 'premium' ? <Crown size={12} /> : <ShieldCheck size={12} />}
            </div>

            {/* Information Overlay */}
            <div className="absolute inset-0 z-20 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/20 to-transparent p-6 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <div className="transform translate-y-4 transition-transform duration-500 group-hover:translate-y-0">
                    <h3 className="text-xl font-light text-white tracking-widest uppercase font-serif italic mb-1">
                        {masseur.name}
                    </h3>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-accent uppercase tracking-[0.2em]">
                            {masseur.city?.name || 'Chile'}
                        </span>
                        <div className="h-px w-4 bg-zinc-800" />
                        <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">
                            ${masseur.price_per_hour?.toLocaleString()}
                        </span>
                    </div>
                </div>
            </div>

            {/* Link wrapper (optional, depends on interaction model) */}
            <a
                href={`/profile/${masseur.slug || masseur.id}`}
                className="absolute inset-0 z-40 cursor-pointer"
                aria-label={`Ver perfil de ${masseur.name}`}
            />

        </div>
    )
}
