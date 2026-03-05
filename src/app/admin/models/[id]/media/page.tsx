'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import ImageUpload from '@/components/media/ImageUpload'
import { ArrowLeft, Trash2, Eye, EyeOff, Check, ArrowUp, ArrowDown } from 'lucide-react'
import Link from 'next/link'
import { getOptimizedUrl } from '@/lib/cloudinary-utils'

export default function MediaManagementPage() {
    const { id } = useParams()
    const [media, setMedia] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [telegramId, setTelegramId] = useState('')
    const [savingTelegram, setSavingTelegram] = useState(false)

    useEffect(() => {
        fetchMedia()
    }, [id])

    const fetchMedia = async () => {
        setLoading(true)
        try {
            const res = await fetch(`/api/admin/profiles/${id}/media`)
            if (res.ok) {
                const data = await res.json()
                setMedia(data.media || [])
                setTelegramId(data.telegramId || '')
            }
        } catch (error) {
            console.error('Error fetching media:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSaveTelegram = async () => {
        setSavingTelegram(true)
        try {
            const res = await fetch(`/api/admin/profiles/${id}/telegram`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ telegramId })
            })
            if (res.ok) {
                alert('ID de Telegram actualizado')
            }
        } catch (error) {
            console.error('Error saving telegram id:', error)
        } finally {
            setSavingTelegram(false)
        }
    }

    const handleUploadSuccess = async (result: any) => {
        try {
            const res = await fetch('/api/media', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    profileId: id,
                    url: result.public_id,
                    type: 'IMAGE',
                    order: media.length
                })
            })
            if (res.ok) {
                fetchMedia()
            }
        } catch (error) {
            console.error('Error linking media:', error)
        }
    }

    const handleDelete = async (mediaId: string) => {
        if (!confirm('¿Estás seguro de eliminar esta fotografía?')) return

        try {
            const res = await fetch(`/api/media?id=${mediaId}`, { method: 'DELETE' })
            if (res.ok) {
                setMedia(media.filter(m => m.id !== mediaId))
            }
        } catch (error) {
            console.error('Error deleting media:', error)
        }
    }

    const handleToggleBlur = async (item: any) => {
        try {
            const res = await fetch('/api/media', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: item.id,
                    isBlurred: !item.isBlurred
                })
            })
            if (res.ok) {
                setMedia(media.map(m => m.id === item.id ? { ...m, isBlurred: !m.isBlurred } : m))
            }
        } catch (error) {
            console.error('Error toggling blur:', error)
        }
    }

    const handleMove = async (index: number, direction: 'up' | 'down') => {
        const newIndex = direction === 'up' ? index - 1 : index + 1
        if (newIndex < 0 || newIndex >= media.length) return

        const newMedia = [...media]
        const temp = newMedia[index]
        newMedia[index] = newMedia[newIndex]
        newMedia[newIndex] = temp

        // Optimistically update UI
        setMedia(newMedia)

        // Save order for affected items
        try {
            await Promise.all([
                fetch('/api/media', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: newMedia[index].id, order: index })
                }),
                fetch('/api/media', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: newMedia[newIndex].id, order: newIndex })
                })
            ])
        } catch (error) {
            console.error('Error saving order:', error)
            fetchMedia() // Revert on error
        }
    }

    return (
        <div className="space-y-12 pb-20">
            {/* Header */}
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="space-y-4">
                    <Link href="/admin/models" className="inline-flex items-center gap-2 text-[10px] font-black text-zinc-500 hover:text-accent transition-colors uppercase tracking-widest">
                        <ArrowLeft size={12} />
                        Volver a Modelos
                    </Link>
                    <h1 className="text-4xl font-light text-white uppercase tracking-[0.2em] font-serif italic">
                        Portfolio <span className="text-accent not-italic font-sans font-bold">Manager</span>
                    </h1>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex flex-col items-end gap-2">
                        <label className="text-[8px] font-black text-zinc-500 uppercase tracking-[0.2em]">Telegram ID</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={telegramId}
                                onChange={(e) => setTelegramId(e.target.value)}
                                placeholder="Chat ID..."
                                className="bg-black border border-zinc-900 px-3 py-2 text-[10px] text-white focus:border-accent outline-none w-32"
                            />
                            <button
                                onClick={handleSaveTelegram}
                                disabled={savingTelegram}
                                className="h-9 w-9 border border-accent/20 bg-accent/5 text-accent flex items-center justify-center hover:bg-accent hover:text-black transition-all disabled:opacity-50"
                            >
                                {savingTelegram ? <div className="h-3 w-3 animate-spin border-2 border-accent border-t-transparent" /> : <Check size={14} />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Upload Section */}
                <div className="space-y-6">
                    <div className="p-8 border border-zinc-900 bg-zinc-950/50 space-y-6">
                        <div className="space-y-2">
                            <h3 className="text-xs font-black text-white uppercase tracking-widest">Añadir Contenido</h3>
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Sube nuevas fotografías de alta calidad</p>
                        </div>
                        <ImageUpload onSuccess={handleUploadSuccess} />
                    </div>
                </div>

                {/* Gallery Section */}
                <div className="lg:col-span-2">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {loading ? (
                            Array(3).fill(0).map((_, i) => (
                                <div key={i} className="aspect-[3/4] bg-zinc-900 animate-pulse" />
                            ))
                        ) : media.length === 0 ? (
                            <div className="col-span-full py-20 text-center border border-dashed border-zinc-900 bg-black">
                                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.5em]">No hay contenido en el portfolio</p>
                            </div>
                        ) : (
                            media.map((item, index) => (
                                <div key={item.id} className="group relative aspect-[3/4] border border-zinc-900 bg-black overflow-hidden">
                                    <img
                                        src={getOptimizedUrl(item.url, 'thumbnail')}
                                        alt={`Portfolio ${index}`}
                                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${item.isBlurred ? 'blur-md grayscale' : 'grayscale group-hover:grayscale-0'}`}
                                    />

                                    {/* Overlay Actions */}
                                    <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform bg-gradient-to-t from-black/90 to-transparent flex justify-between items-center z-10">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleToggleBlur(item)}
                                                className="h-8 w-8 border border-white/10 bg-black/50 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all"
                                                title={item.isBlurred ? "Mostrar" : "Ocultar (Blur)"}
                                            >
                                                {item.isBlurred ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                            <button
                                                onClick={() => handleMove(index, 'up')}
                                                disabled={index === 0}
                                                className="h-8 w-8 border border-white/10 bg-black/50 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all disabled:opacity-30"
                                            >
                                                <ArrowUp size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleMove(index, 'down')}
                                                disabled={index === media.length - 1}
                                                className="h-8 w-8 border border-white/10 bg-black/50 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all disabled:opacity-30"
                                            >
                                                <ArrowDown size={14} />
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="h-8 w-8 border border-red-900/50 bg-red-950/50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>

                                    {/* Badge */}
                                    <div className="absolute top-4 left-4 z-10">
                                        <span className="text-[8px] font-black bg-accent text-black px-2 py-1 uppercase tracking-tighter">#{index + 1}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
