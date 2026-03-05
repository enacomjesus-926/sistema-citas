'use client'
import { useState, useEffect } from 'react'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { CheckCircle2, ChevronRight, ChevronLeft, Sparkles, User, FileText, Camera, ShieldCheck, Loader2 } from 'lucide-react'
import { CHILE_LOCATIONS } from '@/config/locations'
import { bioTemplates, BioTemplateId } from '@/config/bioTemplates'
import GalleryUpload from '../media/GalleryUpload'
import Link from 'next/link'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

const verificationSchema = z.object({
    stageName: z.string().min(2, 'El nombre artístico es necesario'),
    age: z.number().min(18, 'Debes ser mayor de 18').max(60, 'Edad máxima 60'),
    city: z.string().min(1, 'Selecciona una ciudad'),
    height: z.string().min(1, 'Indica tu altura'),
    languages: z.array(z.string()).min(1, 'Selecciona al menos un idioma'),
    services: z.array(z.string()).min(1, 'Selecciona al menos un servicio'),
    rate: z.number().min(1, 'Indica tu tarifa base'),
    bio: z.string().min(50, 'La descripción debe ser detallada (mínimo 50 caracteres)'),
    profilePhoto: z.string().min(1, 'La foto de perfil es obligatoria'),
    gallery: z.array(z.object({
        url: z.string(),
        publicId: z.string(),
        type: z.enum(['image', 'video']),
        poster: z.string().optional(),
    })).optional(),
})

type VerificationData = z.infer<typeof verificationSchema>

const STAGES = [
    { id: 'identity', label: 'Identidad', icon: <User size={16} /> },
    { id: 'details', label: 'Servicios', icon: <ShieldCheck size={16} /> },
    { id: 'bio', label: 'Redacción', icon: <FileText size={16} /> },
    { id: 'media', label: 'Media', icon: <Camera size={16} /> },
]

export default function VerificationForm() {
    const [step, setStep] = useState(1)
    const [selectedTemplate, setSelectedTemplate] = useState<BioTemplateId | null>(null)
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
    const [errorMessage, setErrorMessage] = useState('')

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        trigger,
        formState: { errors }
    } = useForm<VerificationData>({
        resolver: zodResolver(verificationSchema),
        defaultValues: {
            languages: [],
            services: [],
            bio: '',
            gallery: [],
        }
    })

    const formData = watch()

    // Sync profilePhoto with first gallery image
    useEffect(() => {
        const firstPhoto = formData.gallery?.[0]?.url || ''
        if (firstPhoto !== watch('profilePhoto')) {
            setValue('profilePhoto', firstPhoto, { shouldValidate: true })
        }
    }, [formData.gallery, setValue, watch])

    const nextStep = async () => {
        const fieldsToValidate = getFieldsForStep(step)
        const isStepValid = await trigger(fieldsToValidate as any)
        console.log(`[VerifyFlow] Step ${step} validation:`, isStepValid, isStepValid ? '' : errors)
        if (isStepValid) setStep(s => s + 1)
    }

    const prevStep = () => setStep(s => s - 1)

    const getFieldsForStep = (currentStep: number) => {
        switch (currentStep) {
            case 1: return ['stageName', 'age', 'city']
            case 2: return ['height', 'languages', 'services', 'rate']
            case 3: return ['bio']
            case 4: return ['profilePhoto']
            default: return []
        }
    }

    const applyTemplate = (id: BioTemplateId) => {
        setSelectedTemplate(id)
        const template = bioTemplates[id].template(formData.stageName || '[Tu Nombre]', formData.city || '[Tu Ciudad]')
        setValue('bio', template)
    }

    const onSubmit = async (data: VerificationData) => {
        console.log('[VerifyFlow] Submitting data:', data)
        setStatus('submitting')
        try {
            console.log('[VerificationFlow] Submitting to:', '/api/register/complete', 'with data keys:', Object.keys(data))
            const res = await fetch('/api/register/complete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            if (res.ok) {
                console.log('[VerifyFlow] Success')
                setStatus('success')
                setTimeout(() => {
                    window.location.href = '/verification-pending'
                }, 2000)
            } else {
                const err = await res.json()
                console.error('[VerifyFlow] API Error:', err)
                throw new Error(err.error || 'Error al completar el registro')
            }
        } catch (err: any) {
            console.error('[VerifyFlow] Catch Error:', err)
            setStatus('error')
            setErrorMessage(err.message)
        }
    }


    if (status === 'success') {
        return (
            <div className="flex min-h-[500px] flex-col items-center justify-center p-8 text-center bg-black border border-accent">
                <CheckCircle2 className="h-20 w-20 text-accent animate-pulse mb-6" />
                <h2 className="text-3xl font-light text-white uppercase tracking-widest font-serif italic mb-4">Registro en Proceso</h2>
                <p className="max-w-md text-sm text-zinc-400 font-sans tracking-tight leading-relaxed uppercase">
                    Tu perfil está siendo auditado por nuestro equipo de excelencia.
                    <span className="block mt-2 text-accent font-black">Recibirás una notificación en breve.</span>
                </p>
                <Link href="/" className="mt-10 border border-accent/30 text-accent px-10 py-4 text-[10px] font-black uppercase tracking-[0.4em] hover:bg-accent hover:text-black transition-all">
                    Volver al Inicio
                </Link>
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-3xl bg-black border border-zinc-900 shadow-2xl">
            {/* Progress Bar */}
            <div className="h-1 w-full bg-zinc-900">
                <div
                    className="h-full bg-accent transition-all duration-700 ease-out"
                    style={{ width: `${(step / STAGES.length) * 100}%` }}
                />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-8 md:p-12">
                {/* Header */}
                <div className="mb-12 flex items-center justify-between border-b border-zinc-900 pb-8">
                    <div>
                        <span className="text-[10px] font-black text-accent uppercase tracking-[0.5em]">Etapa {step}/4</span>
                        <h1 className="mt-2 text-3xl font-light text-white uppercase tracking-widest font-serif italic">
                            Verificación de <span className="text-accent underline decoration-1 underline-offset-8">Excelencia</span>
                        </h1>
                    </div>
                </div>

                {/* Step Content */}
                <div className="min-h-[400px]">
                    {step === 1 && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="grid gap-8 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Nombre Artístico</label>
                                    <input
                                        {...register('stageName')}
                                        placeholder="Ej: Isabella"
                                        className="w-full rounded-none bg-zinc-900/50 border border-zinc-800 p-4 text-white focus:border-accent outline-none transition-all placeholder:text-zinc-700"
                                    />
                                    {errors.stageName && <p className="text-[10px] text-red-500 uppercase font-bold">{errors.stageName.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Edad (18-60)</label>
                                    <input
                                        type="number"
                                        {...register('age', { valueAsNumber: true })}
                                        placeholder="21"
                                        className="w-full rounded-none bg-zinc-900/50 border border-zinc-800 p-4 text-white focus:border-accent outline-none transition-all placeholder:text-zinc-700"
                                    />
                                    {errors.age && <p className="text-[10px] text-red-500 uppercase font-bold">{errors.age.message}</p>}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Ciudad Principal</label>
                                <select
                                    {...register('city')}
                                    className="w-full rounded-none bg-zinc-900/50 border border-zinc-800 p-4 text-white focus:border-accent outline-none transition-all appearance-none"
                                >
                                    <option value="">Selecciona Ubicación</option>
                                    {CHILE_LOCATIONS.map(c => (
                                        <option key={c.id} value={c.name}>{c.name}</option>
                                    ))}
                                </select>
                                {errors.city && <p className="text-[10px] text-red-500 uppercase font-bold">{errors.city.message}</p>}
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="grid gap-8 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Altura (cm)</label>
                                    <input
                                        {...register('height')}
                                        placeholder="168cm"
                                        className="w-full rounded-none bg-zinc-900/50 border border-zinc-800 p-4 text-white focus:border-accent outline-none transition-all"
                                    />
                                    {errors.height && <p className="text-[10px] text-red-500 uppercase font-bold">{errors.height.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Tarifa por Hora ($)</label>
                                    <input
                                        type="number"
                                        {...register('rate', { valueAsNumber: true })}
                                        placeholder="50000"
                                        className="w-full rounded-none bg-zinc-900/50 border border-zinc-800 p-4 text-white focus:border-accent outline-none transition-all"
                                    />
                                    {errors.rate && <p className="text-[10px] text-red-500 uppercase font-bold">{errors.rate.message}</p>}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Idiomas</label>
                                <div className="flex flex-wrap gap-2 text-white">
                                    {['Español', 'Inglés', 'Portugués', 'Francés', 'Italiano'].map(lang => (
                                        <label key={lang} className={cn(
                                            "flex items-center gap-2 border px-4 py-2 text-[10px] font-bold uppercase tracking-widest cursor-pointer transition-all",
                                            formData.languages.includes(lang) ? "border-accent bg-accent/10 text-accent" : "border-zinc-800 hover:border-zinc-700"
                                        )}>
                                            <input
                                                type="checkbox"
                                                className="hidden"
                                                value={lang}
                                                onChange={(e) => {
                                                    const val = e.target.value
                                                    const current = formData.languages
                                                    setValue('languages', e.target.checked ? [...current, val] : current.filter(x => x !== val))
                                                }}
                                            />
                                            {lang}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Servicios de Élite</label>
                                <div className="flex flex-wrap gap-2 text-white">
                                    {['Relajación', 'Descontracturante', 'Tailandés', 'Piedras Calientes', 'Aromaterapia'].map(s => (
                                        <label key={s} className={cn(
                                            "flex items-center gap-2 border px-4 py-2 text-[10px] font-bold uppercase tracking-widest cursor-pointer transition-all",
                                            formData.services.includes(s) ? "border-accent bg-accent/10 text-accent" : "border-zinc-800 hover:border-zinc-700"
                                        )}>
                                            <input
                                                type="checkbox"
                                                className="hidden"
                                                value={s}
                                                onChange={(e) => {
                                                    const val = e.target.value
                                                    const current = formData.services
                                                    setValue('services', e.target.checked ? [...current, val] : current.filter(x => x !== val))
                                                }}
                                            />
                                            {s}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div>
                                <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-6">Luxury Bio Architect</h3>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    {(Object.keys(bioTemplates) as BioTemplateId[]).map(id => (
                                        <button
                                            key={id}
                                            type="button"
                                            onClick={() => applyTemplate(id)}
                                            className={cn(
                                                "flex flex-col items-center gap-4 border p-6 text-center transition-all",
                                                selectedTemplate === id ? "border-accent bg-accent/5" : "border-zinc-900 hover:border-zinc-800"
                                            )}
                                        >
                                            <Sparkles className={selectedTemplate === id ? "text-accent" : "text-zinc-700"} size={20} />
                                            <span className={cn(
                                                "text-[9px] font-black uppercase tracking-[0.3em]",
                                                selectedTemplate === id ? "text-accent" : "text-zinc-400"
                                            )}>{bioTemplates[id].name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Tu Biografía de Lujo</label>
                                <textarea
                                    {...register('bio')}
                                    rows={8}
                                    placeholder="Selecciona una plantilla o escribe tu propia descripción..."
                                    className="w-full rounded-none bg-zinc-900/50 border border-zinc-800 p-6 text-sm text-zinc-300 focus:border-accent outline-none transition-all leading-relaxed"
                                />
                                {errors.bio && <p className="text-[10px] text-red-500 uppercase font-bold">{errors.bio.message}</p>}
                            </div>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Galería de Media (Fotos y Videos)</label>
                                <GalleryUpload
                                    value={formData.gallery || []}
                                    onChange={(items) => setValue('gallery', items)}
                                    maxImages={15}
                                    maxVideos={5}
                                />
                                <p className="text-[8px] font-bold text-zinc-600 uppercase tracking-widest">
                                    La primera imagen subida será tu foto de perfil principal.
                                </p>
                                {/* Photo Profile hidden validation hack */}
                                <input type="hidden" {...register('profilePhoto')} value={formData.gallery?.[0]?.url || ''} />
                                {errors.profilePhoto && <p className="text-[10px] text-red-500 uppercase font-bold text-center mt-4">Sube al menos una imagen para tu perfil.</p>}
                            </div>
                        </div>
                    )}
                </div>

                {/* Error Display */}
                {status === 'error' && (
                    <div className="mt-8 p-4 bg-red-950/20 border border-red-900/50 text-[10px] font-bold text-red-500 uppercase tracking-widest text-center">
                        {errorMessage}
                    </div>
                )}

                {/* Navigation */}
                <div className="mt-12 flex items-center justify-between border-t border-zinc-900 pt-8">
                    {step > 1 ? (
                        <button
                            type="button"
                            onClick={prevStep}
                            disabled={status === 'submitting'}
                            className="flex items-center gap-2 text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] hover:text-white transition-colors disabled:opacity-50"
                        >
                            <ChevronLeft size={16} /> Atrás
                        </button>
                    ) : <div />}

                    {step < 4 ? (
                        <button
                            type="button"
                            onClick={nextStep}
                            className="flex items-center gap-3 bg-accent px-10 py-4 text-[10px] font-black text-black uppercase tracking-[0.4em] hover:bg-white transition-all shadow-xl"
                        >
                            Continuar <ChevronRight size={16} />
                        </button>
                    ) : (
                        <button
                            type="submit"
                            disabled={status === 'submitting'}
                            className="flex items-center gap-3 bg-accent px-12 py-5 text-[10px] font-black text-black uppercase tracking-[0.5em] hover:bg-white transition-all shadow-xl disabled:opacity-50"
                        >
                            {status === 'submitting' ? <Loader2 className="animate-spin" size={16} /> : null}
                            Finalizar Registro
                        </button>
                    )}
                </div>
            </form>
        </div>
    )
}
