'use client'

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import MasseurCard from './MasseurCard'
import FilterBar from './FilterBar'
import EmptySearch from './EmptySearch'
import { AnimatePresence, motion } from 'framer-motion'

export default function MasseurGallery() {
    const supabase = createClient()
    const [allMasseurs, setAllMasseurs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [locations, setLocations] = useState<any[]>([])

    // Search & Filter State
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedLocation, setSelectedLocation] = useState('all')
    const [filters, setFilters] = useState({
        verified: false,
        video: false,
        elite: false
    })

    // Initial Fetch - Get all active models
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)

            // 1. Fetch locations
            const { data: locs } = await supabase.from('locations').select('*').order('name')
            if (locs) setLocations(locs)

            // 2. Fetch all active models (Client-side filtering for "Swiss Watch" speed)
            const { data, error } = await supabase
                .from('profiles')
                .select('*, details:profile_details(*), media(*)')
                .eq('status', 'ACTIVE')
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Error fetching models:', error)
            } else {
                // Map the Prisma-style data to the frontend-style "masseur" object
                const mappedData = (data || []).map(p => ({
                    id: p.id,
                    name: p.name || p.slug,
                    photo_url: p.media?.find((m: any) => m.type === 'IMAGE' && m.order === 0)?.url || p.media?.find((m: any) => m.type === 'IMAGE')?.url,
                    video_url: p.media?.find((m: any) => m.type === 'VIDEO')?.url,
                    city_id: p.city,
                    is_verified: p.verification_level === 'VERIFIED' || p.verification_level === 'VIP',
                    is_elite: p.is_elite,
                    tier: p.is_elite ? 'gold' : 'standard', // Mapping for legacy tier check
                    price_per_hour: p.pricePerHour,
                    city: { name: p.city } // Simple city object for mapping
                }))
                setAllMasseurs(mappedData)
            }
            setLoading(false)
        }


        fetchData()
    }, [supabase])

    // Intelligent Real-time Filtering Logic (The "Swiss Watch" Engine)
    const filteredMasseurs = useMemo(() => {
        const normalize = (str: string) =>
            str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()

        const normalizedQuery = normalize(searchQuery)

        return allMasseurs.filter(m => {
            // Search by name (Accent-insensitive)
            if (searchQuery && !normalize(m.name).includes(normalizedQuery)) return false

            // Filter by Location
            if (selectedLocation !== 'all' && m.city_id !== selectedLocation) return false

            // Filter by Verified
            if (filters.verified && !m.is_verified) return false

            // Filter by Video
            if (filters.video && !m.video_url) return false

            // Filter by Elite (Gold Tier)
            if (filters.elite && m.tier !== 'gold') return false

            return true
        })
    }, [allMasseurs, searchQuery, selectedLocation, filters])

    const clearFilters = () => {
        setSearchQuery('')
        setSelectedLocation('all')
        setFilters({ verified: false, video: false, elite: false })
    }

    return (
        <section className="relative min-h-screen">
            {/* Intelligent Filter Bar - Sticky */}
            <FilterBar
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedLocation={selectedLocation}
                setSelectedLocation={setSelectedLocation}
                filters={filters}
                setFilters={setFilters}
                locations={locations}
            />

            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
                <div className="mb-12">
                    <h2 className="text-4xl font-light text-white tracking-widest uppercase font-serif italic">
                        Directorio <span className="text-accent not-italic font-sans font-bold">Elite</span>
                    </h2>
                    <p className="mt-2 text-[9px] font-black text-zinc-500 uppercase tracking-[0.5em]">
                        {filteredMasseurs.length} PERFILES ENCONTRADOS
                    </p>
                </div>

                {loading ? (
                    <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                            <div key={i} className="aspect-[3/4] animate-pulse bg-zinc-900 border border-zinc-800" />
                        ))}
                    </div>
                ) : filteredMasseurs.length > 0 ? (
                    <motion.div
                        layout
                        className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
                    >
                        <AnimatePresence mode="popLayout">
                            {filteredMasseurs.map((masseur) => (
                                <motion.div
                                    key={masseur.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 300,
                                        damping: 30,
                                        opacity: { duration: 0.2 }
                                    }}
                                >
                                    <MasseurCard masseur={masseur} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                ) : (
                    <EmptySearch onClear={clearFilters} />
                )}
            </div>
        </section>
    )
}
