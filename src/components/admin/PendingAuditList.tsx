'use client'

import { useState } from 'react'
import { Clock, MapPin, Eye, AlertTriangle } from 'lucide-react'
import AuditModal from './AuditModal'

export default function PendingAuditList({ initialProfiles }: { initialProfiles: any[] }) {
    const [profiles, setProfiles] = useState(initialProfiles)
    const [selectedProfile, setSelectedProfile] = useState<any>(null)
    const [isModalOpen, setIsModalOpen] = useState(false)

    const handleAction = async (action: string, note?: string) => {
        if (!selectedProfile) return

        const res = await fetch(`/api/admin/profiles/${selectedProfile.id}/audit`, {
            method: 'POST',
            body: JSON.stringify({ action, note }),
            headers: { 'Content-Type': 'application/json' }
        })

        if (res.ok) {
            // Remove approved/rejected profile from list if it's not and ELITE toggle
            if (action !== 'ELITE') {
                setProfiles(prev => prev.filter(p => p.id !== selectedProfile.id))
            } else {
                // Update local state for elite toggle
                setProfiles(prev => prev.map(p =>
                    p.id === selectedProfile.id ? { ...p, isElite: !p.isElite } : p
                ))
            }
        } else {
            const error = await res.json()
            alert(`Error: ${error.error}`)
        }
    }

    if (profiles.length === 0) {
        return (
            <div className="border border-zinc-900 bg-zinc-950/50 p-20 flex flex-col items-center justify-center text-center space-y-6">
                <div className="h-16 w-16 bg-zinc-900 rounded-full flex items-center justify-center">
                    <Clock size={32} className="text-zinc-700" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-xs font-black text-white uppercase tracking-widest">Bandeja de Entrada Vacía</h3>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest">No hay perfiles pendientes de auditoría en este momento.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {profiles.map((profile) => (
                <div
                    key={profile.id}
                    className="group relative border border-zinc-800 bg-black overflow-hidden transition-all hover:border-zinc-500"
                >
                    {/* Badge */}
                    <div className="absolute top-4 left-4 z-10 bg-amber-500 text-black px-3 py-1 text-[8px] font-black uppercase tracking-widest">
                        Pending
                    </div>

                    {/* Image Preview */}
                    <div className="aspect-[3/4] overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-500">
                        {profile.media?.find((m: any) => m.type === 'IMAGE') ? (
                            <img
                                src={profile.media.find((m: any) => m.type === 'IMAGE').url}
                                alt={profile.slug}
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                        ) : (
                            <div className="h-full w-full bg-zinc-900 flex items-center justify-center">
                                <AlertTriangle size={32} className="text-zinc-800" />
                            </div>
                        )}
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-4">
                        <div className="space-y-1">
                            <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">{profile.slug}</h3>
                            <div className="flex items-center gap-2 text-[9px] text-zinc-500 font-bold uppercase tracking-widest">
                                <MapPin size={10} className="text-accent" />
                                {profile.city}
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                setSelectedProfile(profile)
                                setIsModalOpen(true)
                            }}
                            className="w-full flex items-center justify-center gap-2 bg-zinc-900 py-3 text-[9px] font-black text-white uppercase tracking-widest hover:bg-white hover:text-black transition-all"
                        >
                            <Eye size={14} />
                            Iniciar Auditoría
                        </button>
                    </div>
                </div>
            ))}

            <AuditModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                profile={selectedProfile}
                onAction={handleAction}
            />
        </div>
    )
}
