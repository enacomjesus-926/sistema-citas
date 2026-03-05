'use client'

import Image, { ImageProps } from 'next/image'
import { useState } from 'react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

interface OptimizedImageProps extends Omit<ImageProps, 'alt'> {
    alt?: string
    modelName?: string
    variant?: 'thumbnail' | 'display' | 'og'
    className?: string
}

export default function OptimizedImage({
    src,
    alt,
    modelName,
    variant = 'display',
    className,
    ...props
}: OptimizedImageProps) {
    const [isLoading, setLoading] = useState(true)

    // Automatic SEO alt text
    const finalAlt = alt || (modelName ? `Perfil profesional de ${modelName} - Masajes Elite 2.0` : 'Imagen de Masajes Elite 2.0')

    // Cloudinary transformation prefix logic could go here or via a dedicated loader
    // For now using the raw src assuming it's a Cloudinary URL or using a loader

    return (
        <div className={cn(
            "relative overflow-hidden bg-zinc-950",
            className
        )}>
            {/* Shimmer/Skeleton Effect (Luxury Black & Gold) */}
            {isLoading && (
                <div className="absolute inset-0 z-10 animate-pulse bg-black">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent/5 to-transparent skew-x-12 animate-[shimmer_2s_infinite]" />
                </div>
            )}

            <Image
                src={src}
                alt={finalAlt}
                className={cn(
                    "duration-700 ease-in-out",
                    isLoading ? "scale-110 blur-2xl grayscale" : "scale-100 blur-0 grayscale-0",
                    className
                )}
                onLoadingComplete={() => setLoading(false)}
                {...props}
            />
        </div>
    )
}
