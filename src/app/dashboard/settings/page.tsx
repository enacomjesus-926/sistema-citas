'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Save, User, DollarSign, Camera, MessageSquare, ArrowLeft, Loader2, Sparkles } from 'lucide-react'
import Link from 'next/link'

export default function SettingsPage() {
    const [profile, setProfile] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const router = useRouter()

    useEffect(() => {
        fetchProfile()
    }, [])

    const fetchProfile = async () => {
        try {
            const res = await fetch('/api/profile/me')
            if (res.ok) {
                const data = await res.json()
                setProfile(data)
            } else if (res.status === 401) {
                // Only redirect to login on unauthorized (not authenticated)
                router.push('/login')
            } else {
                console.error('Could not load profile, status:', res.status)
            }
        } catch (error) {
            console.error('Error fetching profile:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            const res = await fetch('/api/profile/me', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(profile)
            })
            if (res.ok) {
                alert('Perfil actualizado con éxito')
            }
        } catch (error) {
            console.error('Error saving profile:', error)
        } finally {
            setSaving(false)
        }
    }

    if (loading) return (
        <div className="flex min-h-screen items-center justify-center bg-black">
            <Loader2 className="h-10 w-10 animate-spin text-accent" />
        </div>
    )

    if (!profile) return null

    return (
        <div className="min-h-screen bg-black text-white p-6 md:p-12 selection:bg-accent selection:text-black">
            <div className="max-w-4xl mx-auto space-y-12">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-zinc-900 pb-8">
                    <div className="space-y-2">
                        <Link href="/" className="inline-flex items-center gap-2 text-[10px] font-black text-zinc-500 hover:text-accent transition-colors uppercase tracking-widest">
                            <ArrowLeft size={12} />
                            Ver mi Perfil Público
                        </Link>
                        <h1 className="text-4xl font-light uppercase tracking-[0.2em] font-serif italic">
                            Ajustes de <span className="text-accent not-italic font-sans font-bold">Perfil</span>
                        </h1>
                    </div>
                    <div className="flex gap-4">
                        <Link
                            href={`/admin/models/${profile.id}/media`}
                            className="flex items-center gap-3 border border-zinc-800 bg-zinc-950 px-6 py-3 text-[10px] font-black uppercase tracking-widest hover:border-accent hover:text-accent transition-all"
                        >
                            <Camera size={14} />
                            Gestionar Portfolio
                        </Link>
                    </div>
                </div>

                <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    {/* Basic Info */}
                    <div className="space-y-8">
                        <div className="flex items-center gap-4">
                            <User size={16} className="text-accent" />
                            <h3 className="text-xs font-black uppercase tracking-[0.3em]">Información General</h3>
                        </div>

                        <div className="space-y-6 bg-zinc-950/50 border border-zinc-900 p-8">
                            <div className="space-y-2">
                                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Ciudad</label>
                                <input
                                    type="text"
                                    value={profile.city || ''}
                                    onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                                    className="w-full bg-black border border-zinc-800 p-4 text-[10px] font-bold outline-none focus:border-accent"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Región / Comuna</label>
                                <input
                                    type="text"
                                    value={profile.region || ''}
                                    onChange={(e) => setProfile({ ...profile, region: e.target.value })}
                                    className="w-full bg-black border border-zinc-800 p-4 text-[10px] font-bold outline-none focus:border-accent"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Precio por Hora ($)</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={14} />
                                    <input
                                        type="number"
                                        value={profile.pricePerHour || ''}
                                        onChange={(e) => setProfile({ ...profile, pricePerHour: e.target.value })}
                                        className="w-full bg-black border border-zinc-800 p-4 pl-10 text-[10px] font-bold outline-none focus:border-accent"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Physical Details */}
                    <div className="space-y-8">
                        <div className="flex items-center gap-4">
                            <Sparkles size={16} className="text-accent" />
                            <h3 className="text-xs font-black uppercase tracking-[0.3em]">Detalles Físicos</h3>
                        </div>

                        <div className="space-y-6 bg-zinc-950/50 border border-zinc-900 p-8">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Edad</label>
                                    <input
                                        type="number"
                                        value={profile.details?.age || ''}
                                        onChange={(e) => setProfile({ ...profile, details: { ...profile.details, age: e.target.value } })}
                                        className="w-full bg-black border border-zinc-800 p-4 text-[10px] font-bold outline-none focus:border-accent"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Altura (cm)</label>
                                    <input
                                        type="number"
                                        value={profile.details?.height || ''}
                                        onChange={(e) => setProfile({ ...profile, details: { ...profile.details, height: e.target.value } })}
                                        className="w-full bg-black border border-zinc-800 p-4 text-[10px] font-bold outline-none focus:border-accent"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Etnia</label>
                                <input
                                    type="text"
                                    value={profile.details?.ethnicity || ''}
                                    onChange={(e) => setProfile({ ...profile, details: { ...profile.details, ethnicity: e.target.value } })}
                                    className="w-full bg-black border border-zinc-800 p-4 text-[10px] font-bold outline-none focus:border-accent"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Color de Ojos</label>
                                <input
                                    type="text"
                                    value={profile.details?.eyes || ''}
                                    onChange={(e) => setProfile({ ...profile, details: { ...profile.details, eyes: e.target.value } })}
                                    className="w-full bg-black border border-zinc-800 p-4 text-[10px] font-bold outline-none focus:border-accent"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Bio Section */}
                    <div className="md:col-span-2 space-y-8">
                        <div className="flex items-center gap-4">
                            <MessageSquare size={16} className="text-accent" />
                            <h3 className="text-xs font-black uppercase tracking-[0.3em]">Mi Biografía</h3>
                        </div>
                        <textarea
                            value={profile.description || ''}
                            onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                            rows={6}
                            placeholder="Cuéntales a tus clientes sobre ti..."
                            className="w-full bg-zinc-950/50 border border-zinc-900 p-8 text-sm font-light leading-relaxed text-zinc-300 outline-none focus:border-accent transition-all resize-none font-sans"
                        />
                    </div>

                    {/* Submit Bar */}
                    <div className="md:col-span-2 pt-12 border-t border-zinc-900 flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="group flex items-center gap-4 bg-accent px-12 py-5 text-[10px] font-black text-black uppercase tracking-[0.4em] hover:bg-white transition-all disabled:opacity-50"
                        >
                            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            GUARDAR CAMBIOS
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

