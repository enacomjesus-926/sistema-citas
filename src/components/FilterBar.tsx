'use client'

import { useState } from 'react'
import { Search, MapPin, SlidersHorizontal, X, Video, ShieldCheck, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AnimatePresence, motion } from 'framer-motion'

interface FilterBarProps {
    searchQuery: string
    setSearchQuery: (val: string) => void
    selectedLocation: string
    setSelectedLocation: (val: string) => void
    filters: {
        verified: boolean
        video: boolean
        elite: boolean
    }
    setFilters: (newFilters: any) => void
    locations: any[]
}

export default function FilterBar({
    searchQuery,
    setSearchQuery,
    selectedLocation,
    setSelectedLocation,
    filters,
    setFilters,
    locations
}: FilterBarProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    const toggleFilter = (key: string) => {
        setFilters((prev: any) => ({ ...prev, [key]: !prev[key] }))
    }

    const FilterPills = () => (
        <>
            <button
                onClick={() => toggleFilter('verified')}
                className={cn(
                    "flex items-center gap-2 px-6 py-3 text-[9px] font-black uppercase tracking-[0.2em] transition-all border",
                    filters.verified
                        ? "border-accent text-accent bg-accent/5 shadow-[0_0_15px_var(--accent-glow)]"
                        : "border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                )}
            >
                <ShieldCheck size={12} />
                Verificadas
            </button>
            <button
                onClick={() => toggleFilter('video')}
                className={cn(
                    "flex items-center gap-2 px-6 py-3 text-[9px] font-black uppercase tracking-[0.2em] transition-all border",
                    filters.video
                        ? "border-accent text-accent bg-accent/5 shadow-[0_0_15px_var(--accent-glow)]"
                        : "border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                )}
            >
                <Video size={12} />
                Con Video
            </button>
            <button
                onClick={() => toggleFilter('elite')}
                className={cn(
                    "flex items-center gap-2 px-6 py-3 text-[9px] font-black uppercase tracking-[0.2em] transition-all border",
                    filters.elite
                        ? "border-accent text-accent bg-accent/5 shadow-[0_0_15px_var(--accent-glow)]"
                        : "border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                )}
            >
                <Star size={12} />
                Elite Tier
            </button>
        </>
    )

    return (
        <div className="sticky top-20 z-40 w-full border-b border-accent/20 bg-black/80 backdrop-blur-md">
            <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between gap-6">

                    {/* Search & Location - Desktop Left */}
                    <div className="flex flex-1 items-center gap-4">
                        <div className="relative group flex-1 max-w-xs">
                            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600 group-focus-within:text-accent transition-colors" />
                            <input
                                type="text"
                                placeholder="NOMBRE..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-none bg-zinc-900/30 border border-zinc-900 py-3 pl-12 pr-4 text-[9px] font-black text-white placeholder-zinc-700 focus:border-accent focus:ring-0 focus:outline-none transition-all uppercase tracking-[0.4em]"
                            />
                        </div>

                        <div className="hidden lg:flex relative items-center group">
                            <MapPin className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" />
                            <select
                                value={selectedLocation}
                                onChange={(e) => setSelectedLocation(e.target.value)}
                                className="appearance-none rounded-none bg-zinc-900/30 border border-zinc-900 py-3 pl-12 pr-10 text-[9px] font-black text-zinc-400 focus:border-accent focus:outline-none transition-all uppercase tracking-[0.3em] min-w-[180px]"
                            >
                                <option value="all">TODAS LAS CIUDADES</option>
                                {locations.map(loc => (
                                    <option key={loc.id} value={loc.id}>{loc.name.toUpperCase()}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Desktop Filters - Center/Right */}
                    <div className="hidden md:flex items-center gap-3">
                        <FilterPills />
                    </div>

                    {/* Mobile Trigger */}
                    <button
                        onClick={() => setIsMenuOpen(true)}
                        className="flex md:hidden items-center justify-center p-3 border border-zinc-800 text-zinc-400"
                    >
                        <SlidersHorizontal size={18} />
                    </button>
                </div>
            </div>

            {/* Mobile Sidebar (Sheet) */}
            <AnimatePresence>
                {isMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMenuOpen(false)}
                            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed right-0 top-0 z-50 h-full w-full max-w-sm bg-black border-l border-zinc-900 p-8 shadow-2xl overflow-y-auto"
                        >
                            <div className="flex items-center justify-between mb-12">
                                <h2 className="text-sm font-black text-white uppercase tracking-[0.4em]">Filtros de Élite</h2>
                                <button onClick={() => setIsMenuOpen(false)} className="text-zinc-500 hover:text-white">
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="space-y-10">
                                <div className="space-y-4">
                                    <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Ubicación</label>
                                    <div className="grid grid-cols-1 gap-2">
                                        <button
                                            onClick={() => setSelectedLocation('all')}
                                            className={cn(
                                                "w-full text-left px-5 py-4 text-[10px] uppercase font-bold tracking-widest border transition-all",
                                                selectedLocation === 'all' ? "border-accent text-accent bg-accent/5" : "border-zinc-900 text-zinc-400"
                                            )}
                                        >
                                            Todas las Ciudades
                                        </button>
                                        {locations.map(loc => (
                                            <button
                                                key={loc.id}
                                                onClick={() => setSelectedLocation(loc.id)}
                                                className={cn(
                                                    "w-full text-left px-5 py-4 text-[10px] uppercase font-bold tracking-widest border transition-all",
                                                    selectedLocation === loc.id ? "border-accent text-accent bg-accent/5" : "border-zinc-900 text-zinc-400"
                                                )}
                                            >
                                                {loc.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Refinamiento</label>
                                    <div className="flex flex-col gap-3">
                                        <FilterPills />
                                    </div>
                                </div>

                                <button
                                    onClick={() => setIsMenuOpen(false)}
                                    className="w-full mt-8 bg-accent py-5 text-[10px] font-black text-black uppercase tracking-[0.4em]"
                                >
                                    Aplicar Filtros
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    )
}
