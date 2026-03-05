import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { Plus, Building2, ChevronRight, Globe, Shield } from 'lucide-react'

export default async function OrganizationsPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Verificar rol de superadmin
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'superadmin') {
        redirect('/')
    }

    const { data: organizations } = await supabase
        .from('organizations')
        .select(`
            *,
            profiles(count)
        `)
        .order('created_at', { ascending: false })

    return (
        <main className="min-h-screen bg-gray-50/50">
            <Navbar />

            {/* Header section with gradient background */}
            <div className="bg-white border-b border-gray-100 pt-8 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-widest mb-2">
                                <Shield size={14} />
                                <span>Panel de Control Global</span>
                            </div>
                            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Gestión de Agencias</h1>
                            <p className="mt-2 text-base text-gray-500 font-medium max-w-2xl">
                                Supervisa el rendimiento, los planes y el crecimiento de todas las organizaciones en la plataforma RelaxSpa.
                            </p>
                        </div>
                        <button className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md">
                            <Plus size={18} />
                            Nueva Agencia
                        </button>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                {/* Stats overview placeholder */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Total Organizaciones</p>
                        <p className="text-3xl font-black text-gray-900">{organizations?.length || 0}</p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm text-indigo-600">
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Crecimiento Mensual</p>
                        <p className="text-3xl font-black text-indigo-600">+0%</p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Ingresos Globales</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-sm font-bold">$</span>
                            <p className="text-3xl font-black text-gray-900">0</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {organizations?.map((org) => (
                        <div key={org.id} className="group relative flex flex-col rounded-[2.5rem] border border-gray-100 bg-white p-2 shadow-sm transition-all hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 overflow-hidden">
                            <div className="p-6 pb-2">
                                <div className="flex items-start justify-between">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-inner">
                                        <Building2 size={28} />
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-sm border ${org.plan_id === 'premium' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-gray-50 text-gray-600 border-gray-100'
                                        }`}>
                                        Plan {org.plan_id}
                                    </div>
                                </div>
                                <div className="mt-6">
                                    <h3 className="text-xl font-black text-gray-900 group-hover:text-indigo-600 transition-colors leading-tight">{org.name}</h3>
                                    <div className="flex items-center gap-1.5 mt-1.5 text-gray-400">
                                        <Globe size={12} />
                                        <p className="text-[11px] font-bold tracking-tight uppercase">relaxspa.com/{org.slug}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-auto px-6 pb-6 pt-6">
                                <div className="flex items-center justify-between text-gray-500 mb-6 bg-gray-50/50 p-4 rounded-2xl border border-gray-100/50">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Usuarios</span>
                                        <span className="text-lg font-black text-gray-900">{org.profiles?.[0]?.count || 0}</span>
                                    </div>
                                    <div className="h-8 w-[1px] bg-gray-200" />
                                    <div className="flex flex-col text-right">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Estado</span>
                                        <span className="text-[11px] font-black text-emerald-500 uppercase tracking-tighter">Activo</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between group/link text-indigo-600 font-bold text-xs uppercase tracking-wider">
                                    <span>Ver Dashboard</span>
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 group-hover/link:bg-indigo-600 group-hover/link:text-white transition-all">
                                        <ChevronRight size={16} className="transition-transform group-hover/link:translate-x-0.5" />
                                    </div>
                                </div>
                            </div>

                            <a href={`/superadmin/organizations/${org.id}`} className="absolute inset-0" title={`Gestionar ${org.name}`} />
                        </div>
                    ))}

                    {organizations?.length === 0 && (
                        <div className="col-span-full flex flex-col items-center justify-center rounded-[3rem] border-2 border-dashed border-gray-200 bg-white/50 py-24 text-center">
                            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gray-100 text-gray-400 mb-6">
                                <Building2 size={40} />
                            </div>
                            <h3 className="text-2xl font-black text-gray-900">No hay agencias todavía</h3>
                            <p className="mt-2 text-sm text-gray-500 font-medium max-w-xs mx-auto">
                                Estás listo para escalar. Comienza creando la primera organización en RelaxSpa.
                            </p>
                            <button className="mt-10 flex items-center gap-2 rounded-2xl bg-gray-900 px-8 py-4 text-sm font-bold text-white transition-all hover:bg-black active:scale-95 shadow-xl shadow-gray-200">
                                <Plus size={18} />
                                Registrar Primera Agencia
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}
