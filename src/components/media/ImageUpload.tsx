'use client'

import { useState } from 'react'
import { Upload, X, Loader2 } from 'lucide-react'

interface ImageUploadProps {
    onSuccess: (result: any) => void
    folder?: string
}

export default function ImageUpload({ onSuccess, folder = 'models' }: ImageUploadProps) {
    const [uploading, setUploading] = useState(false)
    const [preview, setPreview] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    const handleUpload = async (file: File) => {
        setUploading(true)
        setError(null)

        // Show local preview
        const reader = new FileReader()
        reader.onloadend = () => setPreview(reader.result as string)
        reader.readAsDataURL(file)

        try {
            // 1. Get signed signature
            const signRes = await fetch('/api/upload/sign', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ folder })
            })
            const signParams = await signRes.json()

            // 2. Upload directly to Cloudinary
            const formData = new FormData()
            formData.append('file', file)
            formData.append('api_key', signParams.apiKey)
            formData.append('timestamp', signParams.timestamp.toString())
            formData.append('signature', signParams.signature)
            formData.append('folder', folder)
            formData.append('upload_preset', 'ml_default')

            const uploadRes = await fetch(
                `https://api.cloudinary.com/v1_1/${signParams.cloudName}/image/upload`,
                { method: 'POST', body: formData }
            )

            const result = await uploadRes.json()

            if (result.error) throw new Error(result.error.message)

            onSuccess(result)
            setPreview(null)
        } catch (err: any) {
            setError(err.message || 'Error al subir la imagen')
            setPreview(null)
        } finally {
            setUploading(false)
        }
    }

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) handleUpload(file)
    }

    return (
        <div className="space-y-4">
            <div className="relative group">
                <label className={`
                    flex flex-col items-center justify-center w-full min-h-[200px] 
                    border border-dashed border-zinc-800 bg-zinc-950/50 
                    transition-all cursor-pointer hover:border-accent/40
                    ${uploading ? 'pointer-events-none opacity-50' : ''}
                `}>
                    <input type="file" className="hidden" accept="image/*" onChange={onFileChange} />

                    {preview ? (
                        <div className="absolute inset-0 p-2">
                            <img src={preview} alt="Preview" className="w-full h-full object-cover grayscale opacity-50" />
                        </div>
                    ) : null}

                    <div className="relative z-10 flex flex-col items-center gap-4 p-8 text-center">
                        {uploading ? (
                            <>
                                <Loader2 size={32} className="text-accent animate-spin" />
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-white">Subiendo Imagen...</p>
                                    <p className="text-[8px] text-zinc-500 uppercase tracking-widest">Estándar de Calidad en Proceso</p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="h-12 w-12 border border-accent/20 flex items-center justify-center text-accent group-hover:bg-accent/5 transition-colors">
                                    <Upload size={20} />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-white">Subir Fotografía</p>
                                    <p className="text-[8px] text-zinc-500 uppercase tracking-widest">Máx 10MB • JPG, PNG, WEBP</p>
                                </div>
                            </>
                        )}
                    </div>
                </label>
            </div>

            {error && (
                <div className="flex items-center gap-2 p-4 bg-red-950/20 border border-red-900/50">
                    <X size={14} className="text-red-500" />
                    <span className="text-[9px] font-bold text-red-500 uppercase tracking-widest">{error}</span>
                </div>
            )}
        </div>
    )
}
