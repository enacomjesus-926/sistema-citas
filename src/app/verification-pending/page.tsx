'use client'

import Link from 'next/link'
import { ShieldCheck, Clock, Mail, ArrowRight } from 'lucide-react'
import { brand } from '@/config/brand'

export default function VerificationPendingPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-black p-4">
            {/* Geometric Background */}
            <div className="fixed inset-0 pointer-events-none opacity-20">
                <div className="absolute top-0 left-0 w-full h-full border-[100px] border-zinc-900/10 rotate-45 scale-150" />
            </div>

            <div className="w-full max-w-lg space-y-12 relative z-10 text-center">
                <div className="space-y-6">
                    <div className="inline-flex h-20 w-20 items-center justify-center bg-accent/20 rounded-full border border-accent/30 shadow-[0_0_50px_var(--accent-glow)]">
                        <ShieldCheck size={40} className="text-accent animate-pulse" />
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-4xl font-light text-white uppercase tracking-[0.2em] font-serif italic">
                            Auditoría en <span className="text-accent not-italic font-sans font-bold">Proceso</span>
                        </h1>
                        <p className="text-[10px] font-black text-accent uppercase tracking-[0.5em]">Standard de Excelencia {brand.name}</p>
                    </div>
                </div>

                <div className="border border-zinc-900 bg-zinc-950/40 backdrop-blur-xl p-12 space-y-10 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-accent" />

                    <div className="space-y-8">
                        <div className="flex items-start gap-6 text-left">
                            <Clock className="text-zinc-600 shrink-0 mt-1" size={20} />
                            <p className="text-sm font-light text-zinc-300 leading-relaxed font-sans">
                                Tu solicitud ha sido recibida correctamente. Nuestro equipo de curación revisará tu material gráfico y perfil profesional en las próximas <span className="text-white font-bold">24 horas</span>.
                            </p>
                        </div>

                        <div className="flex items-start gap-6 text-left">
                            <Mail className="text-zinc-600 shrink-0 mt-1" size={20} />
                            <p className="text-sm font-light text-zinc-300 leading-relaxed font-sans">
                                Una vez completada la auditoría, recibirás una notificación de alta en tu correo electrónico con los detalles para activar tu visibilidad pública.
                            </p>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-zinc-900">
                        <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest italic">
                            "La elegancia es la única belleza que nunca desaparece"
                        </p>
                    </div>
                </div>

                <div className="flex flex-col items-center gap-8">
                    <Link
                        href="/"
                        className="group flex items-center gap-4 border border-accent/30 px-10 py-5 text-[10px] font-black text-accent uppercase tracking-[0.4em] transition-all hover:bg-accent hover:text-black"
                    >
                        VOLVER AL DIRECTORIO
                        <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </Link>

                    <p className="max-w-xs text-[9px] font-bold text-zinc-700 uppercase tracking-widest leading-relaxed">
                        Si tienes alguna duda durante este proceso, puedes contactar con nuestro soporte VIP.
                    </p>
                </div>
            </div>
        </div>
    )
}
