'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams } from 'next/navigation'
import { Check, Star, Sparkles, Shield, User } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function BookingPage() {
    const { tenant } = useParams()
    const [organization, setOrganization] = useState<any>(null)
    const [masseurs, setMasseurs] = useState<any[]>([])
    const [step, setStep] = useState(1)
    const [selectedMasseur, setSelectedMasseur] = useState<any>(null)
    const [selectedDate, setSelectedDate] = useState<string | null>(null)
    const [selectedTime, setSelectedTime] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [success, setSuccess] = useState(false)

    const supabase = createClient()

    useEffect(() => {
        if (tenant) {
            fetchTenantData()
        }
    }, [tenant])

    const fetchTenantData = async () => {
        setLoading(true)
        const { data: org } = await supabase
            .from('organizations')
            .select('*')
            .eq('slug', tenant)
            .single()

        if (org) {
            setOrganization(org)
            const { data: mass } = await supabase
                .from('masseurs')
                .select('*, profiles(full_name)')
                .eq('organization_id', org.id)
                .eq('is_active', true)
            setMasseurs(mass || [])
        }
        setLoading(false)
    }

    const handleConfirm = async () => {
        if (!selectedMasseur || !selectedDate || !selectedTime) return

        setSubmitting(true)
        try {
            const scheduledAt = new Date(`${selectedDate}T${selectedTime}`)

            const response = await fetch('/api/appointments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    profileId: selectedMasseur.profile_id,
                    clientName: 'Invitado', // Placeholder for now
                    clientEmail: 'invitado@example.com', // Placeholder for now
                    scheduledAt: scheduledAt.toISOString(),
                })
            })

            if (response.ok) {
                setSuccess(true)
            } else {
                alert('Error al crear la reserva')
            }
        } catch (error) {
            alert('Error de conexión')
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-black">
            <div className="h-12 w-12 animate-spin border-2 border-accent border-t-transparent" />
        </div>
    )

    if (!organization) return (
        <div className="flex h-screen items-center justify-center bg-black text-xl font-black uppercase tracking-widest text-zinc-500">
            Agencia no encontrada
        </div>
    )

    if (success) return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full border border-accent/20 bg-zinc-950 p-12 text-center space-y-8"
            >
                <div className="mx-auto h-20 w-20 flex items-center justify-center border border-accent bg-accent/10 text-accent">
                    <Check size={40} />
                </div>
                <div className="space-y-4">
                    <h2 className="text-3xl font-light text-white uppercase tracking-widest font-serif italic">Reserva <span className="text-accent not-italic font-sans font-bold">Exitosa</span></h2>
                    <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.4em]">Pronto recibirás una confirmación</p>
                </div>
                <button
                    onClick={() => window.location.reload()}
                    className="w-full bg-accent py-5 text-[10px] font-black uppercase tracking-widest text-black hover:bg-white transition-all shadow-[0_0_20px_rgba(197,160,89,0.3)]"
                >
                    Volver al Inicio
                </button>
            </motion.div>
        </div>
    )

    return (
        <div className="min-h-screen bg-black text-white selection:bg-accent selection:text-black">
            <div className="mx-auto max-w-5xl px-4 py-20">
                <header className="mb-20 text-center space-y-6">
                    <div className="inline-flex items-center gap-2 border border-accent/20 px-6 py-2 text-[9px] font-black uppercase tracking-[0.4em] text-accent">
                        <Sparkles size={12} />
                        <span>Reserva de Elite</span>
                    </div>
                    <h1 className="text-5xl font-light tracking-tight text-white sm:text-7xl uppercase leading-none font-serif italic">
                        {organization.name}
                    </h1>
                    <p className="mx-auto max-w-xl text-[10px] text-zinc-500 font-black uppercase tracking-[0.6em]">
                        El Estándar de Excelencia. <span className="text-white">Sessions de Lujo</span>
                    </p>
                </header>

                {/* Vertical Stepper Concept */}
                <div className="flex justify-center mb-16">
                    <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest">
                        <div className={`transition-colors ${step >= 1 ? 'text-accent' : 'text-zinc-700'}`}>01 Especialista</div>
                        <div className="h-px w-8 bg-zinc-900" />
                        <div className={`transition-colors ${step >= 2 ? 'text-accent' : 'text-zinc-700'}`}>02 Agenda</div>
                        <div className="h-px w-8 bg-zinc-900" />
                        <div className={`transition-colors ${step >= 3 ? 'text-accent' : 'text-zinc-700'}`}>03 Confirmar</div>
                    </div>
                </div>

                <div className="relative">
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-10"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="h-px flex-1 bg-zinc-900" />
                                    <h2 className="text-xs font-black text-white uppercase tracking-[0.3em]">Selecciona tu Especialista</h2>
                                    <div className="h-px flex-1 bg-zinc-900" />
                                </div>
                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                    {masseurs.map((m) => (
                                        <div
                                            key={m.id}
                                            onClick={() => {
                                                setSelectedMasseur(m)
                                                setStep(2)
                                            }}
                                            className={`group relative cursor-pointer overflow-hidden border border-zinc-900 bg-zinc-950 p-8 transition-all hover:border-accent/40 ${selectedMasseur?.id === m.id ? 'border-accent ring-1 ring-accent' : ''}`}
                                        >
                                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                                <Star size={40} className="text-accent" />
                                            </div>
                                            <div className="flex items-center gap-6">
                                                <div className="h-20 w-20 overflow-hidden border border-zinc-900 bg-black flex items-center justify-center grayscale group-hover:grayscale-0 transition-all">
                                                    <User size={32} className="text-zinc-800 group-hover:text-accent transition-colors" />
                                                </div>
                                                <div className="space-y-2">
                                                    <h3 className="text-sm font-black text-white uppercase tracking-widest">{m.profiles?.full_name}</h3>
                                                    <div className="flex flex-wrap gap-2">
                                                        {m.specialty?.slice(0, 2).map((s: string) => (
                                                            <span key={s} className="text-[9px] font-bold text-zinc-500 uppercase tracking-tighter border border-zinc-900 px-2 py-0.5">{s}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-12"
                            >
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xs font-black text-white uppercase tracking-[0.3em]">Agenda Disponible</h2>
                                    <button onClick={() => setStep(1)} className="text-[10px] font-black text-zinc-500 hover:text-white transition-colors uppercase tracking-widest">← Regresar</button>
                                </div>

                                <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                                    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                                        const date = new Date()
                                        date.setDate(date.getDate() + i)
                                        const dateStr = date.toISOString().split('T')[0]
                                        const isSelected = selectedDate === dateStr
                                        return (
                                            <button
                                                key={dateStr}
                                                onClick={() => setSelectedDate(dateStr)}
                                                className={`flex min-w-[120px] flex-col items-center border p-6 transition-all ${isSelected ? 'border-accent bg-accent text-black' : 'border-zinc-900 bg-zinc-950 text-white hover:border-accent/40'}`}
                                            >
                                                <span className={`text-[9px] font-black uppercase tracking-widest mb-2 ${isSelected ? 'text-black/60' : 'text-zinc-500'}`}>{date.toLocaleDateString('es-ES', { weekday: 'short' })}</span>
                                                <span className="text-2xl font-black">{date.getDate()}</span>
                                            </button>
                                        )
                                    })}
                                </div>

                                {selectedDate && (
                                    <div className="space-y-6 pt-8 border-t border-zinc-900">
                                        <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em]">Horarios Elite</h3>
                                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-6">
                                            {['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'].map((time) => (
                                                <button
                                                    key={time}
                                                    onClick={() => {
                                                        setSelectedTime(time)
                                                        setStep(3)
                                                    }}
                                                    className={`border py-4 text-[10px] font-black uppercase tracking-widest transition-all ${selectedTime === time ? 'bg-accent text-black border-accent' : 'border-zinc-900 bg-zinc-950 text-white hover:border-accent'}`}
                                                >
                                                    {time}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {step === 3 && (
                            <motion.div
                                key="step3"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="mx-auto max-w-2xl border border-zinc-900 bg-zinc-950 p-12 text-center space-y-10"
                            >
                                <div className="inline-flex h-20 w-20 items-center justify-center border border-accent/20 bg-accent/5 text-accent">
                                    <Shield size={40} strokeWidth={1} />
                                </div>
                                <div className="space-y-4">
                                    <h2 className="text-3xl font-light text-white uppercase tracking-widest font-serif italic">Confirmación <span className="text-accent not-italic font-sans font-bold">Final</span></h2>
                                    <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.4em]">Revisa los detalles de tu reserva de lujo</p>
                                </div>

                                <div className="grid grid-cols-1 gap-px bg-zinc-900 border border-zinc-900 text-left">
                                    <div className="bg-black p-6 flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                                        <span className="text-zinc-600">Especialista</span>
                                        <span className="text-accent">{selectedMasseur?.profiles?.full_name}</span>
                                    </div>
                                    <div className="bg-black p-6 flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                                        <span className="text-zinc-600">Fecha</span>
                                        <span className="text-white">{selectedDate}</span>
                                    </div>
                                    <div className="bg-black p-6 flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                                        <span className="text-zinc-600">Hora</span>
                                        <span className="text-white">{selectedTime}</span>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-4 sm:flex-row pt-8">
                                    <button
                                        onClick={() => setStep(2)}
                                        disabled={submitting}
                                        className="flex-1 border border-zinc-800 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-white transition-colors disabled:opacity-50"
                                    >
                                        Modificar
                                    </button>
                                    <button
                                        onClick={handleConfirm}
                                        disabled={submitting}
                                        className="flex-1 bg-accent py-5 text-[10px] font-black uppercase tracking-widest text-black hover:bg-white transition-all transform active:scale-95 shadow-[0_0_20px_rgba(197,160,89,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {submitting ? (
                                            <div className="h-4 w-4 animate-spin border-2 border-black border-t-transparent" />
                                        ) : 'Finalizar Reserva'}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}
