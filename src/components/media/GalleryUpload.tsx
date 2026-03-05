'use client'

import { useState } from 'react'
import { X, Loader2, Image as ImageIcon, Film, Plus } from 'lucide-react'

interface MediaItem {
    url: string
    publicId: string
    type: 'image' | 'video'
    poster?: string
}

interface GalleryUploadProps {
    value: MediaItem[]
    onChange: (items: MediaItem[]) => void
    maxImages?: number
    maxVideos?: number
}

export default function GalleryUpload({
    value = [],
    onChange,
    maxImages = 15,
    maxVideos = 5
}: GalleryUploadProps) {
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const images = value.filter(item => item.type === 'image')
    const videos = value.filter(item => item.type === 'video')

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        if (files.length === 0) return

        setUploading(true)
        setError(null)

        try {
            const newItems: MediaItem[] = [...value]

            for (const file of files) {
                const isImage = file.type.startsWith('image/')
                const isVideo = file.type.startsWith('video/')
                const type = isVideo ? 'video' : 'image'

                // Check limits
                if (isImage && newItems.filter(i => i.type === 'image').length >= maxImages) {
                    setError(`Límite de ${maxImages} imágenes alcanzado.`)
                    continue
                }
                if (isVideo && newItems.filter(i => i.type === 'video').length >= maxVideos) {
                    setError(`Límite de ${maxVideos} videos alcanzado.`)
                    continue
                }

                // Get signature
                const signRes = await fetch('/api/upload/sign', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ folder: 'gallery', resourceType: type })
                })
                const signParams = await signRes.json()

                if (signParams.error) throw new Error(signParams.error)

                // Upload to Cloudinary
                const formData = new FormData()
                formData.append('file', file)
                formData.append('api_key', signParams.apiKey)
                formData.append('timestamp', signParams.timestamp.toString())
                formData.append('signature', signParams.signature)
                formData.append('folder', 'gallery')
                formData.append('upload_preset', 'ml_default')

                const uploadRes = await fetch(
                    `https://api.cloudinary.com/v1_1/${signParams.cloudName}/${type}/upload`,
                    { method: 'POST', body: formData }
                )

                const result = await uploadRes.json()
                if (result.error) throw new Error(result.error.message)

                newItems.push({
                    url: result.secure_url,
                    publicId: result.public_id,
                    type,
                    poster: type === 'video' ? result.secure_url.replace(/\.[^/.]+$/, ".jpg") : undefined
                })
            }

            onChange(newItems)
        } catch (err: any) {
            setError(err.message || 'Error al subir archivos')
        } finally {
            setUploading(false)
            if (e.target) e.target.value = ''
        }
    }

    const removeMedia = (publicId: string) => {
        onChange(value.filter(item => item.publicId !== publicId))
    }

    return (
        <div className="space-y-6">
            {/* Stats Area */}
            <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                <div className="flex gap-6">
                    <div className="flex items-center gap-2">
                        <ImageIcon size={14} className={images.length >= maxImages ? 'text-red-500' : 'text-accent'} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                            Imágenes: <span className="text-white">{images.length}/{maxImages}</span>
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Film size={14} className={videos.length >= maxVideos ? 'text-red-500' : 'text-accent'} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                            Videos: <span className="text-white">{videos.length}/{maxVideos}</span>
                        </span>
                    </div>
                </div>
                {uploading && (
                    <div className="flex items-center gap-2 text-accent">
                        <Loader2 size={12} className="animate-spin" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Subiendo...</span>
                    </div>
                )}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {value.map((item) => (
                    <div key={item.publicId} className="group relative aspect-[3/4] bg-zinc-950 border border-zinc-900 overflow-hidden hover:border-accent/40 transition-all">
                        {item.type === 'image' ? (
                            <img src={item.url} alt="Gallery" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                        ) : (
                            <div className="relative w-full h-full">
                                <img src={item.poster} alt="Video Poster" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                    <Film size={24} className="text-white opacity-50" />
                                </div>
                            </div>
                        )}
                        <button
                            onClick={() => removeMedia(item.publicId)}
                            className="absolute top-2 right-2 p-2 bg-black/80 text-white hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                        >
                            <X size={14} />
                        </button>
                    </div>
                ))}

                {/* Upload Button */}
                {(images.length < maxImages || videos.length < maxVideos) && (
                    <label className="relative aspect-[3/4] flex flex-col items-center justify-center border-2 border-dashed border-zinc-900 bg-zinc-950/30 cursor-pointer hover:border-accent/40 hover:bg-zinc-950/50 transition-all group">
                        <input
                            type="file"
                            multiple
                            className="hidden"
                            accept="image/*,video/*"
                            onChange={handleUpload}
                            disabled={uploading}
                        />
                        <div className="flex flex-col items-center gap-3">
                            <div className="h-10 w-10 border border-zinc-800 flex items-center justify-center text-zinc-600 group-hover:border-accent/20 group-hover:text-accent transition-all">
                                <Plus size={20} />
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500 group-hover:text-white transition-colors">Añadir Media</span>
                        </div>
                    </label>
                )}
            </div>

            {error && (
                <div className="p-4 bg-red-950/20 border border-red-900/50 text-[10px] font-bold text-red-500 uppercase tracking-widest flex items-center gap-3">
                    <X size={14} />
                    {error}
                </div>
            )}
        </div>
    )
}
