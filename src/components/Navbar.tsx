'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User, LogIn, Menu, X, ShieldCheck } from 'lucide-react'
import { brand } from '@/config/brand'

export default function Navbar() {
    const [user, setUser] = useState<any>(null)
    const [scrolled, setScrolled] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
        }
        getUser()

        const handleScroll = () => {
            setScrolled(window.scrollY > 20)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [supabase])

    return (
        <nav className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${scrolled ? 'bg-black/95 py-3 border-b border-zinc-900 shadow-2xl' : 'bg-transparent py-6'}`}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <Link href="/" className="flex items-center gap-3 group">
                            <div className="flex h-11 w-11 items-center justify-center rounded-none bg-accent shadow-sm transition-transform group-hover:scale-105 active:scale-95">
                                <span className="text-xl font-black text-black italic">{brand.logoConfig.initial}</span>
                            </div>
                            <span className="text-xl font-bold tracking-tight text-white uppercase font-sans">
                                Modelos<span className="text-accent font-extralight ml-1">{brand.nameAccent}</span>
                            </span>
                        </Link>
                    </div>

                    <div className="hidden md:block">
                        <div className="flex items-center gap-10">
                            <Link href="#especialistas" className="text-[10px] font-bold text-zinc-500 hover:text-accent transition-all uppercase tracking-[0.3em]">Directorio</Link>

                            {user && (
                                <Link href="/verify" className="text-[10px] font-black text-zinc-400 hover:text-accent transition-all flex items-center gap-1 uppercase tracking-[0.3em]">
                                    <ShieldCheck size={12} strokeWidth={3} />
                                    Verificar
                                </Link>
                            )}

                            {user ? (
                                <div className="flex items-center gap-4">
                                    <Link
                                        href="/dashboard/settings"
                                        className="text-[10px] font-black text-zinc-400 hover:text-accent transition-all uppercase tracking-[0.3em]"
                                    >
                                        Mi Perfil
                                    </Link>
                                    <Link
                                        href="/admin"
                                        className="flex items-center gap-2 rounded-none bg-transparent border border-accent/30 px-6 py-3 text-[10px] font-black text-accent transition-all hover:bg-accent hover:text-black uppercase tracking-[0.3em] min-h-[44px]"
                                    >
                                        <User size={14} />
                                        Panel
                                    </Link>
                                </div>
                            ) : (
                                <Link
                                    href="/login"
                                    className="flex items-center gap-2 rounded-none border border-accent text-accent px-8 py-3 text-[10px] font-black transition-all hover:bg-accent hover:text-black uppercase tracking-[0.3em] min-h-[44px]"
                                >
                                    <LogIn size={14} />
                                    Acceso
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="md:hidden">
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="p-2 text-zinc-400 hover:text-accent transition-colors"
                        >
                            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="absolute inset-x-0 top-full bg-[#050505] p-10 shadow-3xl border-b border-zinc-900 md:hidden animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex flex-col gap-8">
                        <Link
                            href="#especialistas"
                            className="text-xs font-bold text-zinc-400 hover:text-accent uppercase tracking-[0.4em]"
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            Directorio
                        </Link>
                        <hr className="border-zinc-900" />
                        <Link
                            href={user ? "/admin" : "/login"}
                            className="flex items-center justify-center gap-3 rounded-none border border-accent px-4 py-6 text-xs font-black text-accent uppercase tracking-[0.4em] hover:bg-accent hover:text-black transition-all"
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            {user ? <User size={18} /> : <LogIn size={18} />}
                            {user ? "Mi Panel" : "Iniciar Sesión"}
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    )
}
