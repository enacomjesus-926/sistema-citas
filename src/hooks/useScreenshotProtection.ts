'use client'

import { useState, useEffect } from 'react'

export function useScreenshotProtection() {
    const [isBlurry, setBlurry] = useState(false)

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Detect PrintScreen
            if (e.key === 'PrintScreen') {
                triggerProtection()
            }

            // Detect Cmd+Shift+4 (Mac) or Ctrl+Shift+S (Window Snipping)
            const isSnippet = (e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === '4' || e.key === 'S' || e.key === 's')
            if (isSnippet) {
                triggerProtection()
            }
        }

        const triggerProtection = () => {
            setBlurry(true)
            // Optional: Send alert to backend for monitoring
            console.warn('Screenshot attempt detected. Protective blur applied.')

            // Auto-recover after some time or keep blurry until navigation
            setTimeout(() => setBlurry(false), 3000)
        }

        window.addEventListener('keydown', handleKeyDown)
        // Note: Some browsers don't allow blocking PrintScreen directly, 
        // but we can react to it.

        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    return { isBlurry }
}
