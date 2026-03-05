'use client'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import ProtectedImage from '@/components/ProtectedImage'
import ProtectedVideo from '@/components/ProtectedVideo'
import BookingModal from '@/components/BookingModal'
import { MapPin, ShieldCheck, Star, Calendar, MessageSquare, Play, Camera } from 'lucide-react'

export default function ProfileView({ profile, galleryItems }: { profile: any, galleryItems: any[] }) {
    const [isBookingOpen, setIsBookingOpen] = useState(false)

    return (
        <main className="min-h-screen bg-black">
            <Navbar />

            <div className="mx-auto max-w-7xl px-4 py-32 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">

                    {/* Media Section */}
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4">
                            {galleryItems.map((item, idx) => (
                                <div key={idx} className="relative aspect-[3/4] overflow-hidden border border-zinc-900 bg-zinc-950">
                                    {item.type === 'video' ? (
                                        <>
                                            <ProtectedVideo src={item.url} />
                                            <div className="absolute top-6 left-6 z-20 flex items-center gap-2 bg-accent px-3 py-1 shadow-2xl">
                                                <div className="h-2 w-2 animate-pulse rounded-full bg-black" />
                                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-black">LIVE PREVIEW</span>
                                            </div>
                                        </>
                                    ) : (
                                        <ProtectedImage
                                            src={item.url}
                                            alt={profile.name}
                                            modelName={profile.name}
                                            fill
                                            className="object-cover"
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Info Section */}
                    <div className="space-y-12">
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <span className="text-[10px] font-black text-accent uppercase tracking-[0.5em]">{profile.verificationLevel} tier</span>
                                <div className="h-px flex-1 bg-zinc-900" />
                            </div>

                            <h1 className="text-6xl font-light text-white uppercase tracking-tighter font-serif italic">
                                {profile.name}
                            </h1>

                            <div className="flex items-center gap-6 text-zinc-400">
                                <div className="flex items-center gap-2">
                                    <MapPin size={14} className="text-accent" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">{profile.city}</span>
                                </div>
                                <div className="h-4 w-px bg-zinc-800" />
                                <div className="flex items-center gap-2">
                                    <ShieldCheck size={14} className="text-accent" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Verificada</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-8 border-y border-zinc-900 py-12">
                            <p className="text-lg font-light leading-relaxed text-zinc-300 font-sans">
                                {profile.details?.services?.[0]?.description || 'Perfil de alto patrón verificado.'}
                            </p>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Tarifa por Hora</p>
                                    <p className="text-2xl font-light text-accent">${profile.pricePerHour?.toLocaleString()}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Disponibilidad</p>
                                    <p className="text-2xl font-light text-white">Inmediata</p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <button
                                onClick={() => setIsBookingOpen(true)}
                                className="flex items-center justify-center gap-4 bg-accent px-8 py-6 text-[10px] font-black text-black uppercase tracking-[0.4em] transition-all hover:bg-white active:scale-95"
                            >
                                <Calendar size={18} />
                                RESERVAR SESIÓN
                            </button>
                            <button className="flex items-center justify-center gap-4 border border-zinc-800 bg-transparent px-8 py-6 text-[10px] font-black text-white uppercase tracking-[0.4em] transition-all hover:border-accent hover:text-accent">
                                <MessageSquare size={18} />
                                CONTACTAR ELITE
                            </button>
                        </div>

                        {/* Extra Features */}
                        <div className="grid grid-cols-3 gap-4">
                            {[
                                { icon: <Play size={16} />, label: 'Content' },
                                { icon: <Camera size={16} />, label: 'Verified' },
                                { icon: <Star size={16} />, label: 'Elite' }
                            ].map((item, i) => (
                                <div key={i} className="flex flex-col items-center justify-center border border-zinc-900 p-6 space-y-3 grayscale opacity-30">
                                    <div className="text-accent">{item.icon}</div>
                                    <span className="text-[8px] font-black uppercase tracking-[0.3em]">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <BookingModal
                isOpen={isBookingOpen}
                onClose={() => setIsBookingOpen(false)}
                profile={{
                    id: profile.id,
                    name: profile.name,
                    price_per_hour: profile.pricePerHour || 0
                }}
            />
        </main>
    )
}
