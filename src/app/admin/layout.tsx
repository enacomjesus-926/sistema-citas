'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
    LayoutDashboard,
    Clock,
    Users,
    Settings,
    LogOut,
    Menu,
    X
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { brand } from '@/config/brand'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const [isSidebarOpen, setSidebarOpen] = useState(true)
    const [loading, setLoading] = useState(true)
    const pathname = usePathname()
    const router = useRouter()
    const supabase = createClient()

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { user: supabaseUser } } = await supabase.auth.getUser()
            if (!supabaseUser) {
                router.push('/login')
                return
            }

            // Check admin role
            const { data: profile } = await supabase
                .from('users')
                .select('role')
                .eq('id', supabaseUser.id)
                .single()

            if (profile?.role !== 'ADMIN') {
                router.push('/')
                return
            }

            setLoading(false)
        }

        checkAuth()
    }, [router, supabase])

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a]">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
            </div>
        )
    }

    const menuItems = [
        { name: 'Resumen', href: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Pendientes', href: '/admin/pending', icon: Clock },
        { name: 'Modelos Activas', href: '/admin/models', icon: Users },
        { name: 'Configuración', href: '/admin/settings', icon: Settings },
    ]

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-zinc-400 selection:bg-accent selection:text-black">
            {/* Sidebar */}
            <aside
                className={`fixed left-0 top-0 z-40 h-full w-64 border-r border-zinc-900 bg-black transition-transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    } lg:translate-x-0`}
            >
                <div className="flex h-full flex-col p-6">
                    <div className="mb-12 flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center bg-accent">
                            <span className="text-sm font-black text-black italic">{brand.logoConfig.initial}</span>
                        </div>
                        <div>
                            <h2 className="text-[10px] font-black tracking-[0.3em] text-white uppercase">{brand.name}</h2>
                            <p className="text-[9px] font-bold text-accent uppercase tracking-widest">CURATOR PANEL</p>
                        </div>
                    </div>

                    <nav className="flex-1 space-y-2">
                        {menuItems.map((item) => {
                            const Icon = item.icon
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${isActive
                                        ? 'bg-zinc-900 text-accent border-r-2 border-accent'
                                        : 'hover:bg-zinc-900/50 hover:text-white'
                                        }`}
                                >
                                    <Icon size={16} />
                                    {item.name}
                                </Link>
                            )
                        })}
                    </nav>

                    <div className="mt-auto pt-6 border-t border-zinc-900">
                        <button
                            onClick={async () => {
                                await supabase.auth.signOut()
                                router.push('/login')
                            }}
                            className="flex w-full items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-600 hover:text-red-500 transition-all"
                        >
                            <LogOut size={16} />
                            Cerrar Sesión
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className={`transition-all ${isSidebarOpen ? 'lg:pl-64' : ''}`}>
                <div className="min-h-screen p-8 lg:p-12">
                    {children}
                </div>
            </main>

            {/* Mobile Toggle */}
            <button
                onClick={() => setSidebarOpen(!isSidebarOpen)}
                className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center bg-accent text-black lg:hidden"
            >
                {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
        </div>
    )
}
