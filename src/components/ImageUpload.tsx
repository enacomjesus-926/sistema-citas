'use client'

import { useState, useRef } from 'react'
import { Upload, X, CheckCircle2, AlertCircle } from 'lucide-react'

interface ImageUploadProps {
    onUploadSuccess: (url: string, publicId: string) => void
    folder?: string
}

export default function ImageUpload({ onUploadSuccess, folder = 'models' }: ImageUploadProps) {
    const [isUploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Security: Image only
        if (!file.type.startsWith('image/')) {
            setError('Solo se permiten archivos de imagen.')
            return
        }

        // Security: 10MB limit
        if (file.size > 10 * 1024 * 1024) {
            setError('El archivo supera el límite de 10MB.')
            return
        }

        setError(null)
        setPreview(URL.createObjectURL(file))
        await uploadFile(file)
    }

    const uploadFile = async (file: File) => {
        setUploading(true)
        try {
            // 1. Get Signed Params from our API
            const response = await fetch('/api/upload/sign', {
                method: 'POST',
                body: JSON.stringify({ folder })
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
                `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
                { method: 'POST', body: formData }
            )

            const data = await uploadRes.json()

            if (data.secure_url) {
                onUploadSuccess(data.secure_url, data.public_id)
            } else {
                throw new Error(data.error?.message || 'Error en el servidor de imágenes')
            }
        } catch (err: any) {
            setError(err.message || 'Error al subir la imagen')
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
                    accept="image/*"
                />

                {preview ? (
                    <img src={preview} alt="Preview" className="h-full w-full object-cover opacity-50" />
                ) : (
                    <Upload className="h-10 w-10 text-zinc-600" />
                )}

                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                    {isUploading ? (
                        <div className="flex flex-col items-center gap-2">
                            <div className="h-8 w-8 animate-spin border-4 border-accent border-t-transparent"></div>
                            <span className="text-[10px] font-black text-accent uppercase tracking-[0.3em]">Procesando Arte...</span>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center gap-2 text-red-500">
                            <AlertCircle size={32} />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">{error}</span>
                        </div>
                    ) : preview ? (
                        <div className="flex flex-col items-center gap-2 text-accent">
                            <CheckCircle2 size={32} />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Imagen Lista</span>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            <p className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Subir Nueva Pieza</p>
                            <p className="text-[8px] font-bold text-zinc-600 uppercase tracking-[0.2em]">WebP / AVIF (Max 10MB)</p>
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
