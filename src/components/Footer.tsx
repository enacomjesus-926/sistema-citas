'use client'

import Link from 'next/link'
import { brand } from '@/config/brand'
import { ShieldCheck, Instagram, Twitter, Mail } from 'lucide-react'

export default function Footer() {
    return (
        <footer className="border-t border-zinc-900 bg-black pt-24 pb-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-20 lg:grid-cols-4">

                    {/* Brand Info */}
                    <div className="space-y-8 lg:col-span-1">
                        <Link href="/" className="flex items-center gap-3 group">
                            <div className="flex h-10 w-10 items-center justify-center bg-accent transition-transform group-hover:scale-105">
                                <span className="text-xl font-black text-black italic">{brand.logoConfig.initial}</span>
                            </div>
                            <span className="text-xl font-bold tracking-tight text-white uppercase font-sans">
                                Modelos<span className="text-accent font-extralight ml-1">{brand.nameAccent}</span>
                            </span>
                        </Link>
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-relaxed">
                            {brand.description}
                        </p>
                        <div className="flex gap-6">
                            <Instagram className="text-zinc-700 hover:text-accent cursor-pointer transition-colors" size={18} />
                            <Twitter className="text-zinc-700 hover:text-accent cursor-pointer transition-colors" size={18} />
                            <Mail className="text-zinc-700 hover:text-accent cursor-pointer transition-colors" size={18} />
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="grid grid-cols-2 gap-12 lg:col-span-2">
                        <div className="space-y-6">
                            <h3 className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Directorio</h3>
                            <ul className="space-y-4">
                                {['Heritage Premium', 'Executive Platinum', 'Gold Private', 'Ciudades'].map(item => (
                                    <li key={item}>
                                        <Link href="/" className="text-[10px] font-bold text-zinc-600 hover:text-white uppercase tracking-widest transition-colors">{item}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="space-y-6">
                            <h3 className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Compañía</h3>
                            <ul className="space-y-4">
                                {['Términos de Uso', 'Privacidad', 'Protocolo VIP', 'FAQ'].map(item => (
                                    <li key={item}>
                                        <Link href="/" className="text-[10px] font-bold text-zinc-600 hover:text-white uppercase tracking-widest transition-colors">{item}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Join Us CTA */}
                    <div className="space-y-8 border-l border-zinc-900/50 pl-0 lg:pl-12">
                        <h3 className="text-[10px] font-black text-accent uppercase tracking-[0.4em]">Colaboradores Elite</h3>
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-relaxed">
                            Buscamos excelencia. Si cumples con nuestros estándares de elegancia y profesionalismo, únete a la red más exclusiva.
                        </p>
                        <Link
                            href="/register"
                            className="flex items-center gap-3 text-[10px] font-black text-white uppercase tracking-[0.4em] group"
                        >
                            <div className="flex h-10 w-10 items-center justify-center border border-zinc-800 group-hover:border-accent group-hover:bg-accent group-hover:text-black transition-all">
                                <ShieldCheck size={16} />
                            </div>
                            ÚNETE A NUESTRA SELECCIÓN
                        </Link>
                    </div>
                </div>

                <div className="mt-24 pt-12 border-t border-zinc-900 flex flex-col items-center justify-between gap-6 md:flex-row">
                    <p className="text-[8px] font-black text-zinc-700 uppercase tracking-[0.4em]">
                        © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {brand.name}. {brand.slogan}.
                    </p>
                    <div className="flex items-center gap-1 opacity-20 hover:opacity-100 transition-opacity">
                        <div className="h-1 w-1 rounded-full bg-accent" />
                        <span className="text-[8px] font-black text-zinc-500 uppercase tracking-[0.4em]">Swiss Watch Standard</span>
                    </div>
                </div>
            </div>
        </footer>
    )
}
