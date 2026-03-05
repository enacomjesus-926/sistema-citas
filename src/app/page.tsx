import { getCurrentUser } from '@/lib/tenant'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import MasseurGallery from '@/components/MasseurGallery'
import { ArrowRight, Sparkles, Shield, MessageSquare, Crown, Star } from 'lucide-react'

export default async function HomePage() {
  const user = await getCurrentUser()

  // Solo redirigir si es administrativo
  if (user?.profile?.role === 'superadmin') {
    redirect('/superadmin')
  } else if (user?.profile?.role === 'admin') {
    redirect('/admin')
  }

  return (
    <main className="min-h-screen bg-black">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-black pt-32 pb-24 lg:pt-48 border-b border-zinc-900 luxury-gradient-bg">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 border border-accent/20 px-8 py-2 text-[10px] font-black uppercase tracking-[0.5em] text-accent">
              <Sparkles size={12} />
              <span>The Swiss Watch Standard</span>
            </div>

            <h1 className="mt-12 text-7xl font-light tracking-tight text-white sm:text-8xl lg:text-9xl uppercase leading-none">
              <span className="font-serif italic lowercase first-letter:uppercase">Modelos</span><span className="text-accent ml-4">2.0</span>
            </h1>

            <p className="mx-auto mt-12 max-w-2xl text-[10px] text-zinc-500 font-black uppercase tracking-[0.8em]">
              El Estándar de Excelencia. <span className="text-white">Perfiles Verificados</span>
            </p>

            <div className="mt-16 flex flex-col items-center justify-center gap-8 sm:flex-row">
              <a href="#especialistas" className="group flex items-center gap-6 rounded-none bg-accent px-16 py-6 text-[10px] font-black text-black transition-all hover:bg-white active:scale-95 uppercase tracking-[0.4em]">
                EXPLORAR ELITE
                <ArrowRight size={18} strokeWidth={3} className="transition-transform group-hover:translate-x-2" />
              </a>
              <a href="/verify" className="group flex items-center gap-3 rounded-none bg-transparent px-14 py-6 text-[10px] font-black text-accent border border-accent/40 hover:border-accent transition-all uppercase tracking-[0.4em]">
                SOLICITAR ACCESO
                <Shield size={16} strokeWidth={3} />
              </a>
            </div>

            <div className="mt-24 flex flex-wrap items-center justify-center gap-16 text-zinc-700">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center border border-zinc-900 text-accent">
                  <Crown size={20} strokeWidth={1.5} />
                </div>
                <span className="text-[9px] font-black uppercase tracking-[0.4em]">Heritage Service</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center border border-zinc-900 text-accent">
                  <Star size={20} strokeWidth={1.5} />
                </div>
                <span className="text-[9px] font-black uppercase tracking-[0.4em]">Absolute Quality</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center border border-zinc-900 text-accent">
                  <MessageSquare size={20} strokeWidth={1.5} />
                </div>
                <span className="text-[9px] font-black uppercase tracking-[0.4em]">Discrete Elite</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <div id="especialistas" className="bg-black py-20">
        <MasseurGallery />
      </div>

      {/* Footer */}
      <footer className="bg-black border-t border-zinc-900 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neon shadow-[0_0_15px_rgba(0,255,0,0.5)]">
                <span className="text-xl font-black text-black italic">M</span>
              </div>
              <span className="text-xl font-black tracking-tighter text-white uppercase italic">
                Modelos<span className="text-neon">2.0</span>
              </span>
            </Link>

            <p className="text-sm text-zinc-500">
              © 2026 Models 2.0. El estándar de la industria.
            </p>

            <div className="flex gap-6">
              <a href="#" className="text-sm font-medium text-zinc-500 hover:text-neon">Términos</a>
              <a href="#" className="text-sm font-medium text-zinc-500 hover:text-neon">Privacidad</a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}
