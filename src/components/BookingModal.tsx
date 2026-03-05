'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, X, Check, Shield, Loader2 } from 'lucide-react'

interface BookingModalProps {
    isOpen: boolean
    onClose: () => void
    profile: {
        id: string
        name: string
        price_per_hour: number
    }
}

export default function BookingModal({ isOpen, onClose, profile }: BookingModalProps) {
    const [step, setStep] = useState(1)
    const [selectedDate, setSelectedDate] = useState<string | null>(null)
    const [selectedTime, setSelectedTime] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const [success, setSuccess] = useState(false)

    const handleConfirm = async () => {
        if (!selectedDate || !selectedTime) return

        setSubmitting(true)
        try {
            const scheduledAt = new Date(`${selectedDate}T${selectedTime}`)
            const response = await fetch('/api/appointments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    profileId: profile.id,
                    clientName: 'Invitado', // Initial placeholder
                    clientEmail: 'invitado@example.com',
                    scheduledAt: scheduledAt.toISOString(),
                })
            })

            if (response.ok) {
                setSuccess(true)
            } else {
                const err = await response.json()
                alert(err.error || 'Error al crear la reserva')
            }
        } catch (error) {
            alert('Error de conexión')
        } finally {
            setSubmitting(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <AnimatePresence mode="wait">
                {!success ? (
                    <motion.div
                        key="booking-form"
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-lg border border-zinc-900 bg-zinc-950 p-8 shadow-2xl"
                    >
                        <button onClick={onClose} className="absolute top-6 right-6 text-zinc-500 hover:text-white">
                            <X size={20} />
                        </button>

                        <div className="mb-8 flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center border border-accent/20 bg-accent/5 text-accent">
                                <Calendar size={24} strokeWidth={1.5} />
                            </div>
                            <div>
                                <h3 className="text-xl font-light text-white uppercase tracking-widest font-serif italic">Reserva <span className="text-accent not-italic font-sans font-bold">Elite</span></h3>
                                <p className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.4em]">Sesión con {profile.name}</p>
                            </div>
                        </div>

                        {/* Step Display */}
                        <div className="mb-10 flex items-center justify-between text-[8px] font-black uppercase tracking-widest border-b border-zinc-900 pb-4">
                            <span className={step >= 1 ? 'text-accent' : 'text-zinc-600'}>01 Fecha</span>
                            <span className={step >= 2 ? 'text-accent' : 'text-zinc-600'}>02 Hora</span>
                            <span className={step >= 3 ? 'text-accent' : 'text-zinc-600'}>03 Confirmar</span>
                        </div>

                        <div className="min-h-[300px]">
                            {step === 1 && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                    <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Selecciona Día</h4>
                                    <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                                        {[0, 1, 2, 3, 4, 5, 6].map(i => {
                                            const d = new Date(); d.setDate(d.getDate() + i)
                                            const ds = d.toISOString().split('T')[0]
                                            return (
                                                <button
                                                    key={ds}
                                                    onClick={() => { setSelectedDate(ds); setStep(2); }}
                                                    className={`flex min-w-[90px] flex-col items-center border p-5 transition-all ${selectedDate === ds ? 'border-accent bg-accent text-black' : 'border-zinc-900 bg-black text-white hover:border-accent'}`}
                                                >
                                                    <span className="text-[8px] font-bold uppercase tracking-widest opacity-60 mb-1">{d.toLocaleDateString('es-ES', { weekday: 'short' })}</span>
                                                    <span className="text-xl font-black">{d.getDate()}</span>
                                                </button>
                                            )
                                        })}
                                    </div>
                                </motion.div>
                            )}

                            {step === 2 && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                    <div className="flex justify-between items-center">
                                        <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Horarios Disponibles</h4>
                                        <button onClick={() => setStep(1)} className="text-[8px] font-bold text-zinc-600 uppercase tracking-widest hover:text-white">← Regresar</button>
                                    </div>
                                    <div className="grid grid-cols-3 gap-3">
                                        {['09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '21:00', '23:00'].map(t => (
                                            <button
                                                key={t}
                                                onClick={() => { setSelectedTime(t); setStep(3); }}
                                                className={`border py-4 text-[10px] font-black uppercase tracking-widest transition-all ${selectedTime === t ? 'bg-accent text-black border-accent' : 'border-zinc-900 bg-black text-white hover:border-accent'}`}
                                            >
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {step === 3 && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 text-center pt-4">
                                    <div className="mx-auto h-16 w-16 flex items-center justify-center bg-accent/10 border border-accent/20 text-accent">
                                        <Shield size={32} strokeWidth={1} />
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Confirmación de Reserva</p>
                                        <p className="text-sm font-bold text-white uppercase tracking-tight">
                                            {new Date(selectedDate!).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })} a las {selectedTime}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-3 pt-4">
                                        <button
                                            onClick={handleConfirm}
                                            disabled={submitting}
                                            className="w-full bg-accent py-5 text-[10px] font-black uppercase tracking-[0.4em] text-black hover:bg-white transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                            {submitting ? <Loader2 size={16} className="animate-spin" /> : 'CONFIRMAR RESERVA'}
                                        </button>
                                        <button onClick={() => setStep(2)} className="text-[8px] font-bold text-zinc-600 uppercase tracking-widest hover:text-white">Modificar Detalles</button>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="booking-success"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative w-full max-w-sm border border-accent/30 bg-zinc-950 p-12 text-center"
                    >
                        <div className="mx-auto mb-8 h-20 w-20 flex items-center justify-center bg-accent/10 border border-accent text-accent">
                            <Check size={40} />
                        </div>
                        <h3 className="text-3xl font-light text-white uppercase tracking-widest font-serif italic mb-4">Misión <span className="text-accent not-italic font-sans font-bold">Confirmada</span></h3>
                        <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] mb-10">Recibirás la confirmación inmediata</p>
                        <button
                            onClick={onClose}
                            className="w-full border border-accent text-accent py-4 text-[10px] font-black uppercase tracking-widest hover:bg-accent hover:text-black transition-all"
                        >
                            Cerrar
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
