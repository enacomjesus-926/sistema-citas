'use client'

import { useRef, useEffect } from 'react'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { cn } from '@/lib/utils'

interface ProtectedVideoProps {
    src: string
    poster?: string
    className?: string
}

export default function ProtectedVideo({ src, poster, className }: ProtectedVideoProps) {
    const [videoRef, isVisible] = useIntersectionObserver()
    const internalRef = useRef<HTMLVideoElement>(null)

    useEffect(() => {
        if (!internalRef.current) return

        if (isVisible) {
            internalRef.current.play().catch(() => {
                // Autoplay blocked or failed
            })
        } else {
            internalRef.current.pause()
        }
    }, [isVisible])

    return (
        <div className={cn("relative h-full w-full overflow-hidden bg-black", className)}>
            <video
                ref={(node) => {
                    // Sync two refs
                    (videoRef as any).current = node;
                    (internalRef as any).current = node;
                }}
                src={src}
                poster={poster}
                muted
                loop
                playsInline
                className="h-full w-full object-cover transition-opacity duration-1000"
                onContextMenu={(e) => e.preventDefault()}
            />

            {/* Invisible Security Layer - Absorbs clicks/drags */}
            <div
                className="absolute inset-0 z-10 cursor-default"
                onContextMenu={(e) => e.preventDefault()}
            />

            {/* Faint Noise/Overlay to break direct scrapers */}
            <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]" />
        </div>
    )
}
