'use client'

import OptimizedImage from './OptimizedImage'
import { ImageProps } from 'next/image'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

interface ProtectedImageProps extends Omit<ImageProps, 'alt'> {
    alt?: string
    modelName?: string
    className?: string
    isBlurry?: boolean
}

export default function ProtectedImage({
    src,
    alt,
    modelName,
    className,
    isBlurry,
    ...props
}: ProtectedImageProps) {

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault()
    }

    return (
        <div
            className={cn(
                "group relative select-none overflow-hidden",
                isBlurry && "blur-2xl transition-all duration-300",
                className
            )}
            onContextMenu={handleContextMenu}
        >
            {/* Overlay Layer: Blocks direct drag and right-click target */}
            <div className="absolute inset-0 z-20 cursor-default bg-transparent" />

            <OptimizedImage
                src={src}
                alt={alt}
                modelName={modelName}
                className={cn(
                    "pointer-events-none transition-transform duration-700 group-hover:scale-110",
                    className
                )}
                {...props}
            />

            {/* Copyright Note (Hidden but present for screen readers/bots) */}
            <span className="sr-only">© {new Date().getFullYear()} Modelos 2.0 - Contenido Protegido</span>
        </div>
    )
}
