'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { brand } from '@/config/brand'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            setError('Credenciales no válidas. Por favor, verifica tus datos de acceso.')
        } else {
            // Acción obligatoria: Redirigir inmediatamente a /admin/dashboard si es el super admin
            if (email.toLowerCase() === 'alvarez926@gmail.com') {
                router.push('/admin/dashboard')
            } else {
                router.push('/')
            }
            router.refresh()
        }
        setLoading(false)
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-black p-4 selection:bg-accent selection:text-black">
            {/* Background Aesthetic */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px]" />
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
                            Acceso <span className="text-accent not-italic font-sans font-bold">Privado</span>
                        </h2>
                        <p className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.4em]">Bienvenido al Standard models 2.0</p>
                    </div>
                </div>

                <div className="border border-zinc-900 bg-zinc-950/50 backdrop-blur-xl p-10 space-y-8 shadow-2xl">
                    <form className="space-y-6" onSubmit={handleLogin}>
                        <div className="space-y-2">
                            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest pl-1">Email de Miembro</label>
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
                                {loading ? 'PROCESANDO...' : 'ENTRAR'}
                                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                            </span>
                        </button>
                    </form>

                    {/* Registration CTA - The missing link */}
                    <div className="pt-6 border-t border-zinc-900 text-center space-y-4">
                        <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-4">
                            ¿Deseas unirte a nuestra selección?
                        </p>
                        <Link
                            href="/register"
                            className="inline-flex items-center gap-2 text-[10px] font-black text-accent hover:text-white transition-all uppercase tracking-[0.3em] group"
                        >
                            <ShieldCheck size={14} className="text-accent group-hover:animate-pulse" />
                            REGISTRO DE MODELOS
                        </Link>
                    </div>
                </div>

            </div>
        </div>
    )
}
