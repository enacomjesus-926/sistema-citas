import Link from 'next/link'
import prisma from '@/lib/prisma'
import {
    Users,
    Clock,
    CheckCircle2,
    MapPin,
    ArrowUpRight,
    TrendingUp
} from 'lucide-react'

async function getStats() {
    const total = await prisma.profile.count()
    const pending = await prisma.profile.count({ where: { status: 'PENDING_REVIEW' } })
    const active = await prisma.profile.count({ where: { status: 'ACTIVE' } })

    const rawCityStats = await prisma.profile.groupBy({
        by: ['city'],
        _count: {
            city: true
        }
    })

    return { total, pending, active, cityStats: rawCityStats }
}

export default async function AdminDashboardPage() {
    const stats = await getStats()

    const cards = [
        { name: 'Total Modelos', value: stats.total, icon: Users, color: 'text-white' },
        { name: 'Pendientes', value: stats.pending, icon: Clock, color: 'text-amber-500' },
        { name: 'Activas', value: stats.active, icon: CheckCircle2, color: 'text-green-500' },
    ]

    return (
        <div className="space-y-12">
            <div className="space-y-4">
                <h1 className="text-4xl font-light text-white uppercase tracking-[0.2em] font-serif italic">
                    Resumen <span className="text-accent not-italic font-sans font-bold">Ejecutivo</span>
                </h1>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.5em]">Standard de Excelencia - Monitoring</p>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {cards.map((card) => {
                    const Icon = card.icon
                    return (
                        <div key={card.name} className="group relative overflow-hidden border border-zinc-900 bg-zinc-950 p-8 transition-all hover:border-accent/30">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Icon size={64} />
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <div className="h-1 w-4 bg-accent" />
                                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">{card.name}</p>
                                </div>
                                <div className="flex items-end gap-3">
                                    <p className={`text-4xl font-bold ${card.color}`}>{card.value}</p>
                                    <div className="mb-1 flex items-center text-[10px] font-bold text-zinc-600">
                                        <ArrowUpRight size={12} className="text-accent" />
                                        <span>+0%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Distribution and Activity */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                {/* City Distribution */}
                <div className="border border-zinc-900 bg-black p-8 space-y-8">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <h3 className="text-xs font-black text-white uppercase tracking-widest">Distribución por Ciudad</h3>
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Presencia Geográfica</p>
                        </div>
                        <MapPin size={20} className="text-accent" />
                    </div>

                    <div className="space-y-6">
                        {stats.cityStats.map((city: any) => (
                            <div key={city.city} className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                                    <span className="text-zinc-400">{city.city}</span>
                                    <span className="text-white">{city._count.city}</span>
                                </div>
                                <div className="h-1 w-full bg-zinc-900 overflow-hidden">
                                    <div
                                        className="h-full bg-accent transition-all duration-1000"
                                        style={{ width: `${(city._count.city / stats.total) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Actions / Tips */}
                <div className="border border-zinc-900 bg-zinc-950/50 p-8 flex flex-col justify-center items-center text-center space-y-6 border-dashed">
                    <div className="h-16 w-16 bg-accent/5 rounded-full flex items-center justify-center border border-accent/20">
                        <TrendingUp size={32} className="text-accent" />
                    </div>
                    <div className="space-y-2 max-w-xs">
                        <h3 className="text-xs font-black text-white uppercase tracking-widest">Optimización del Catálogo</h3>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-relaxed">
                            Contamos con <span className="text-accent">{stats.pending}</span> perfiles en espera. La curación rápida mejora la tasa de conversión del sitio.
                        </p>
                    </div>
                    <Link
                        href="/admin/pending"
                        className="px-8 py-3 bg-accent text-black text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white transition-all transform hover:scale-105"
                    >
                        CURAR PERFILES
                    </Link>
                </div>
            </div>
        </div>
    )
}
