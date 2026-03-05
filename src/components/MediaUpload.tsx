'use client'

import { useState, useRef } from 'react'
import { Upload, X, CheckCircle2, AlertCircle, Film } from 'lucide-react'

interface MediaUploadProps {
    onUploadSuccess: (url: string, publicId: string, resourceType: 'image' | 'video', posterUrl?: string) => void
    folder?: string
    allowedTypes?: ('image' | 'video')[]
}

export default function MediaUpload({
    onUploadSuccess,
    folder = 'models',
    allowedTypes = ['image', 'video']
}: MediaUploadProps) {
    const [isUploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [resourceType, setResourceType] = useState<'image' | 'video'>('image')
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const isImage = file.type.startsWith('image/')
        const isVideo = file.type.startsWith('video/')

        if (isImage && !allowedTypes.includes('image')) {
            setError('Las imágenes no están permitidas en este campo.')
            return
        }
        if (isVideo && !allowedTypes.includes('video')) {
            setError('Los videos no están permitidos en este campo.')
            return
        }
        if (!isImage && !isVideo) {
            setError('Tipo de archivo no soportado (solo Imagen o Video).')
            return
        }

        // Constraints
        if (isImage && file.size > 10 * 1024 * 1024) {
            setError('La imagen supera el límite de 10MB.')
            return
        }
        if (isVideo && file.size > 15 * 1024 * 1024) {
            setError('El video supera el límite de 15MB.')
            return
        }

        const type = isVideo ? 'video' : 'image'
        setResourceType(type)
        setError(null)
        setPreview(URL.createObjectURL(file))
        await uploadFile(file, type)
    }

    const uploadFile = async (file: File, type: 'image' | 'video') => {
        setUploading(true)
        try {
            // 1. Get Signed Params
            const response = await fetch('/api/upload/sign', {
                method: 'POST',
                body: JSON.stringify({ folder, resourceType: type })
            })

            const { timestamp, signature, apiKey, cloudName } = await response.json()

            // 2. Upload directly to Cloudinary
            const formData = new FormData()
            formData.append('file', file)
            formData.append('api_key', apiKey)
            formData.append('timestamp', timestamp)
            formData.append('signature', signature)
            formData.append('folder', folder)
            formData.append('upload_preset', 'ml_default')

            const uploadRes = await fetch(
                `https://api.cloudinary.com/v1_1/${cloudName}/${type}/upload`,
                { method: 'POST', body: formData }
            )

            const data = await uploadRes.json()

            if (data.secure_url) {
                // If video, generate poster URL (Cloudinary convention: change extension to .jpg)
                let poster = undefined
                if (type === 'video') {
                    poster = data.secure_url.replace(/\.[^/.]+$/, ".jpg")
                }
                onUploadSuccess(data.secure_url, data.public_id, type, poster)
            } else {
                throw new Error(data.error?.message || 'Error en el servidor de media')
            }
        } catch (err: any) {
            setError(err.message || 'Error al subir el archivo')
        } finally {
            setUploading(false)
        }
    }

    return (
        <div className="space-y-4">
            <div
                onClick={() => fileInputRef.current?.click()}
                className={`relative h-64 w-full cursor-pointer overflow-hidden border-2 border-dashed transition-all flex flex-col items-center justify-center gap-4 ${error ? 'border-red-500 bg-red-500/5' :
                    preview ? 'border-accent bg-zinc-900/50' :
                        'border-zinc-800 hover:border-accent hover:bg-zinc-900'
                    }`}
            >
                <input
                    type="file"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept={allowedTypes.map(t => t === 'image' ? 'image/*' : 'video/*').join(',')}
                />

                {preview ? (
                    resourceType === 'image' ? (
                        <img src={preview} alt="Preview" className="h-full w-full object-cover opacity-50" />
                    ) : (
                        <video src={preview} className="h-full w-full object-cover opacity-50" muted />
                    )
                ) : (
                    <Upload className="h-10 w-10 text-zinc-600" />
                )}

                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                    {isUploading ? (
                        <div className="flex flex-col items-center gap-2">
                            <div className="h-8 w-8 animate-spin border-4 border-accent border-t-transparent"></div>
                            <span className="text-[10px] font-black text-accent uppercase tracking-[0.3em]">Procesando Media...</span>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center gap-2 text-red-500">
                            <AlertCircle size={32} />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">{error}</span>
                        </div>
                    ) : preview ? (
                        <div className="flex flex-col items-center gap-2 text-accent">
                            <CheckCircle2 size={32} />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">{resourceType === 'image' ? 'Imagen Lista' : 'Video Listo'}</span>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            <p className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Subir Nueva Pieza</p>
                            <div className="flex items-center justify-center gap-4 text-[8px] font-bold text-zinc-600 uppercase tracking-[0.2em]">
                                <span>WebP / AVIF (10MB)</span>
                                <div className="h-2 w-px bg-zinc-800" />
                                <span className="flex items-center gap-1"><Film size={8} /> MP4 / MOV (15MB / 10s)</span>
                            </div>
                        </div>
                    )}
                </div>

                {preview && !isUploading && (
                    <button
                        onClick={(e) => { e.stopPropagation(); setPreview(null); }}
                        className="absolute top-4 right-4 h-8 w-8 bg-black/80 flex items-center justify-center text-white"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>
        </div>
    )
}
