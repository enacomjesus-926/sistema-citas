'use client'

import { useState } from 'react'
import {
    X,
    CheckCircle2,
    XCircle,
    Star,
    MapPin,
    User as UserIcon,
    ShieldCheck,
    AlertTriangle,
    Play
} from 'lucide-react'

interface AuditModalProps {
    profile: any
    isOpen: boolean
    onClose: () => void
    onAction: (action: 'APPROVE' | 'REJECT' | 'ELITE', note?: string) => Promise<void>
}

export default function AuditModal({ profile, isOpen, onClose, onAction }: AuditModalProps) {
    const [note, setNote] = useState('')
    const [showRejectForm, setShowRejectForm] = useState(false)
    const [loading, setLoading] = useState(false)

    if (!isOpen || !profile) return null

    const handleAction = async (action: 'APPROVE' | 'REJECT' | 'ELITE') => {
        setLoading(true)
        try {
            await onAction(action, action === 'REJECT' ? note : undefined)
            onClose()
        } catch (error) {
            console.error('Action failed:', error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-sm">
            <div className="h-full w-full max-w-5xl bg-[#0a0a0a] border-l border-zinc-800 flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-zinc-900">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 bg-accent flex items-center justify-center">
                            <ShieldCheck size={20} className="text-black" />
                        </div>
                        <div>
                            <h2 className="text-xs font-black text-white uppercase tracking-[0.2em]">{profile.slug}</h2>
                            <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Auditoría de Protocolo de Excelencia</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-zinc-500 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 lg:p-12">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Col A: Technical Info */}
                        <div className="space-y-10">
                            <section className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <div className="h-1 w-4 bg-accent" />
                                    <h3 className="text-[10px] font-black text-white uppercase tracking-widest">Información Técnica</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-6 bg-zinc-950 p-6 border border-zinc-900">
                                    <InfoItem label="Edad" value={`${profile.details?.age || '--'} Años`} icon={UserIcon} />
                                    <InfoItem label="Ciudad" value={profile.city} icon={MapPin} />
                                    <InfoItem label="Estatura" value={`${profile.details?.height || '--'} cm`} />
                                    <InfoItem label="Ojos" value={profile.details?.eyes || '--'} />
                                </div>
                            </section>

                            <section className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <div className="h-1 w-4 bg-accent" />
                                    <h3 className="text-[10px] font-black text-white uppercase tracking-widest">Servicios & Tarifas</h3>
                                </div>
                                <div className="space-y-4">
                                    {profile.details?.services?.map((service: any, idx: number) => (
                                        <div key={idx} className="flex justify-between items-center bg-zinc-900/50 p-4 border border-zinc-800">
                                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{service.name}</span>
                                            <span className="text-[10px] font-black text-accent">${service.price?.toLocaleString()}</span>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {showRejectForm && (
                                <section className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
                                    <div className="bg-red-950/20 border border-red-900/50 p-6 space-y-4">
                                        <label className="text-[9px] font-black text-red-500 uppercase tracking-widest flex items-center gap-2">
                                            <AlertTriangle size={12} /> Motivo del Rechazo
                                        </label>
                                        <textarea
                                            value={note}
                                            onChange={(e) => setNote(e.target.value)}
                                            placeholder="Detalle los puntos a corregir por la modelo..."
                                            className="w-full bg-black border border-red-900/30 p-4 text-[10px] text-white focus:outline-none focus:border-red-500 h-24"
                                        />
                                        <div className="flex gap-4">
                                            <button
                                                onClick={() => handleAction('REJECT')}
                                                disabled={!note || loading}
                                                className="flex-1 bg-red-600 text-white py-3 text-[9px] font-black uppercase tracking-widest hover:bg-red-500 disabled:opacity-50"
                                            >
                                                CONFIRMAR RECHAZO
                                            </button>
                                            <button
                                                onClick={() => setShowRejectForm(false)}
                                                className="px-6 text-[9px] font-black text-zinc-500 hover:text-white uppercase tracking-widest"
                                            >
                                                CANCELAR
                                            </button>
                                        </div>
                                    </div>
                                </section>
                            )}
                        </div>

                        {/* Col B: Media Check */}
                        <div className="space-y-10">
                            <section className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <div className="h-1 w-4 bg-accent" />
                                    <h3 className="text-[10px] font-black text-white uppercase tracking-widest">Media Check (KYC)</h3>
                                </div>

                                {/* Verification Video Loop */}
                                <div className="aspect-[9/16] w-full bg-zinc-950 border border-zinc-900 overflow-hidden relative group">
                                    {profile.media?.find((m: any) => m.type === 'VIDEO') ? (
                                        <video
                                            src={profile.media.find((m: any) => m.type === 'VIDEO').url}
                                            autoPlay
                                            loop
                                            muted
                                            playsInline
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="h-full w-full flex flex-col items-center justify-center text-zinc-700 space-y-4">
                                            <Play size={48} className="opacity-20" />
                                            <span className="text-[9px] font-black uppercase tracking-[0.3em]">Video No Disponible</span>
                                        </div>
                                    )}
                                    <div className="absolute top-4 left-4 bg-accent text-black px-3 py-1 text-[8px] font-black uppercase tracking-widest shadow-xl">
                                        Verification Loop
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4">
                                <h3 className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Galería Cargada</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    {profile.media?.filter((m: any) => m.type === 'IMAGE').map((img: any, idx: number) => (
                                        <div key={idx} className="aspect-square bg-zinc-900 border border-zinc-800 overflow-hidden group">
                                            <img
                                                src={img.url}
                                                alt={`Galeria ${idx}`}
                                                className="h-full w-full object-cover transition-transform group-hover:scale-110"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>

                {/* Actions Footer */}
                {!showRejectForm && (
                    <div className="p-8 border-t border-zinc-900 bg-black flex gap-4">
                        <button
                            onClick={() => handleAction('APPROVE')}
                            disabled={loading}
                            className="flex-1 bg-accent text-black py-5 text-[10px] font-black uppercase tracking-[0.4em] hover:bg-white transition-all flex items-center justify-center gap-3 group"
                        >
                            <CheckCircle2 size={16} />
                            APROBAR Y PUBLICAR
                        </button>

                        <button
                            onClick={() => handleAction('ELITE')}
                            disabled={loading}
                            className={`px-8 border ${profile.isElite ? 'bg-zinc-800 border-accent text-accent' : 'border-zinc-800 text-zinc-500'} hover:border-accent hover:text-accent transition-all flex items-center gap-2`}
                            title="Marcar como Elite"
                        >
                            <Star size={16} className={profile.isElite ? 'fill-accent' : ''} />
                            <span className="text-[9px] font-black uppercase tracking-widest">{profile.isElite ? 'ELITE' : 'HACER ELITE'}</span>
                        </button>

                        <button
                            onClick={() => setShowRejectForm(true)}
                            disabled={loading}
                            className="px-8 border border-zinc-800 text-zinc-500 hover:text-red-500 hover:border-red-900 transition-all flex items-center gap-2"
                        >
                            <XCircle size={16} />
                            <span className="text-[9px] font-black uppercase tracking-widest">RECHAZAR</span>
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

function InfoItem({ label, value, icon: Icon }: { label: string, value: string, icon?: any }) {
    return (
        <div className="space-y-1">
            <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">{label}</p>
            <div className="flex items-center gap-2">
                {Icon && <Icon size={12} className="text-accent" />}
                <p className="text-[10px] font-bold text-white uppercase tracking-widest">{value}</p>
            </div>
        </div>
    )
}
