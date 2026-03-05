'use client'

import { useEffect, useRef, useState } from 'react'

export function useIntersectionObserver(options = {}) {
    const [isIntersecting, setIntersecting] = useState(false)
    const elementRef = useRef<any>(null)

    useEffect(() => {
        const element = elementRef.current
        if (!element) return

        const observer = new IntersectionObserver(([entry]) => {
            setIntersecting(entry.isIntersecting)
        }, {
            threshold: 0.1,
            ...options
        })

        observer.observe(element)

        return () => {
            if (element) observer.unobserve(element)
        }
    }, [options])

    return [elementRef, isIntersecting]
}
