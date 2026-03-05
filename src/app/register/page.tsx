'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react'
import { brand } from '@/config/brand'

export default function RegisterPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            const response = await fetch('/api/auth/register-direct', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            })

            const data = await response.json()

            if (data.error) {
                setError(data.error)
            } else {
                window.location.href = '/login'
            }
        } catch {
            setError('Error al conectar con el servidor. Intenta de nuevo.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-black p-4 selection:bg-accent selection:text-black">
            {/* Background Aesthetic */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[150px]" />
                <div className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[150px]" />
            </div>

            <div className="w-full max-w-sm space-y-12 relative z-10">
                <div className="text-center space-y-4">
                    <Link href="/" className="inline-block transform transition-transform hover:scale-110">
                        <div className="h-14 w-14 bg-accent flex items-center justify-center mx-auto shadow-2xl">
                            <span className="text-2xl font-black text-black italic">{brand.logoConfig.initial}</span>
                        </div>
                    </Link>
                    <div className="space-y-2">
                        <h2 className="text-3xl font-light text-white uppercase tracking-[0.2em] font-serif italic">
                            UNIRSE A LA <span className="text-accent not-italic font-sans font-bold">ÉLITE</span>
                        </h2>
                        <p className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.4em]">REGISTRO EXCLUSIVO PARA MODELOS</p>
                    </div>
                </div>

                <div className="border border-zinc-900 bg-zinc-950/50 backdrop-blur-xl p-10 space-y-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 h-12 w-12 border-t border-r border-accent/20" />

                    <div className="space-y-6 text-center">
                        <Sparkles className="mx-auto text-accent/40" size={24} />
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-relaxed px-4">
                            Crea tu cuenta para comenzar el registro.
                        </p>
                    </div>

                    <form className="space-y-6" onSubmit={handleRegister}>
                        <div className="space-y-2">
                            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest pl-1">Email</label>
                            <input
                                type="email"
                                required
                                placeholder="tu@email.com"
                                className="w-full rounded-none bg-black border border-zinc-800 px-4 py-4 text-[10px] font-bold text-white placeholder-zinc-700 focus:border-accent focus:ring-0 focus:outline-none transition-all"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest pl-1">Contraseña</label>
                            <input
                                type="password"
                                required
                                minLength={6}
                                placeholder="••••••••"
                                className="w-full rounded-none bg-black border border-zinc-800 px-4 py-4 text-[10px] font-bold text-white placeholder-zinc-700 focus:border-accent focus:ring-0 focus:outline-none transition-all"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        {error && (
                            <div className="bg-red-950/20 border border-red-900/50 p-4">
                                <p className="text-[9px] font-bold text-red-500 uppercase tracking-wider leading-relaxed">{error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative w-full overflow-hidden bg-accent py-5 text-[10px] font-black text-black uppercase tracking-[0.4em] transition-all hover:bg-white disabled:opacity-50"
                        >
                            <span className="relative z-10 flex items-center justify-center gap-3">
                                {loading ? 'CREANDO CUENTA...' : 'CREAR CUENTA'}
                                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                            </span>
                        </button>
                    </form>

                    <div className="pt-6 border-t border-zinc-900 text-center">
                        <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-4">
                            ¿Ya tienes cuenta?
                        </p>
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-2 text-[10px] font-black text-accent hover:text-white transition-all uppercase tracking-[0.3em]"
                        >
                            INICIAR SESIÓN
                        </Link>
                    </div>
                </div>

                <div className="text-center pt-8">
                    <div className="flex items-center justify-center gap-6 opacity-30">
                        <ShieldCheck size={16} className="text-white" />
                        <span className="text-[8px] font-black text-white uppercase tracking-[0.5em]">PRIVACIDAD TOTAL GARANTIZADA</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
