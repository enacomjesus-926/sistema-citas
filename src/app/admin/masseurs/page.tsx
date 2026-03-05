import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { Plus, User, Trash2, ShieldCheck, Mail, Calendar, ChevronRight, Search, Filter } from 'lucide-react'

export default async function MasseursPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Obtener perfil y organización del usuario actual
    const { data: profile } = await supabase
        .from('profiles')
        .select('*, organizations(*)')
        .eq('id', user.id)
        .single()

    if (!profile || (profile.role !== 'admin' && profile.role !== 'superadmin')) {
        redirect('/')
    }

    // Cargar masajistas de la organización (el RLS se encargará de filtrar)
    const { data: masseurs } = await supabase
        .from('masseurs')
        .select('*, profiles(full_name, avatar_url)')
        .order('created_at', { ascending: false })

    return (
        <main className="min-h-screen bg-gray-50/50">
            <Navbar />

            <div className="bg-white border-b border-gray-100 pt-8 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-widest mb-2">
                                <ShieldCheck size={14} />
                                <span>Panel de Gestión - {profile.organizations?.name}</span>
                            </div>
                            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Equipo de Especialistas</h1>
                            <p className="mt-2 text-base text-gray-500 font-medium max-w-2xl">
                                Gestiona tu personal, actualiza su disponibilidad y supervisa su desempeño individual.
                            </p>
                        </div>
                        <button className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md">
                            <Plus size={18} />
                            Nuevo Masajista
                        </button>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                {/* Search and Filter Bar */}
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Buscar por nombre o especialidad..."
                            className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-100 bg-white shadow-sm focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all outline-none text-sm font-medium"
                        />
                    </div>
                    <button className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl border border-gray-100 bg-white shadow-sm text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all">
                        <Filter size={18} />
                        Filtros
                    </button>
                </div>

                <div className="overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white shadow-xl shadow-indigo-500/5">
                    <table className="min-w-full divide-y divide-gray-50">
                        <thead className="bg-gray-50/50">
                            <tr>
                                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Especialista</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Especialidades</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Estado</th>
                                <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Canal</th>
                                <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {masseurs?.map((m) => (
                                <tr key={m.id} className="group hover:bg-indigo-50/30 transition-colors">
                                    <td className="whitespace-nowrap px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 font-bold group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner overflow-hidden">
                                                {m.profiles?.avatar_url ? (
                                                    <img src={m.profiles.avatar_url} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    <User size={24} />
                                                )}
                                            </div>
                                            <div>
                                                <div className="text-sm font-black text-gray-900 leading-tight group-hover:text-indigo-600 transition-colors">
                                                    {m.profiles?.full_name}
                                                </div>
                                                <div className="flex items-center gap-1.5 mt-0.5 text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                                                    <Mail size={10} />
                                                    Especialista Verificado
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-wrap gap-1.5 max-w-xs">
                                            {m.specialty?.map((s: string) => (
                                                <span key={s} className="rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] font-black text-gray-600 uppercase tracking-tight group-hover:bg-white group-hover:shadow-sm transition-all border border-transparent group-hover:border-gray-100">
                                                    {s}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="whitespace-nowrap px-8 py-6">
                                        <div className="flex items-center gap-2">
                                            <div className={`h-2 w-2 rounded-full ${m.is_active ? 'bg-emerald-500' : 'bg-red-500'} animate-pulse`} />
                                            <span className={`text-[11px] font-black uppercase tracking-tighter ${m.is_active ? 'text-emerald-600' : 'text-red-600'}`}>
                                                {m.is_active ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="whitespace-nowrap px-8 py-6 text-right">
                                        <div className="inline-flex flex-col items-end">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Telegram</span>
                                            <span className="text-[11px] font-bold text-gray-900 bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100">
                                                {m.telegram_chat_id ? 'Vinculado' : 'Pendiente'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="whitespace-nowrap px-8 py-6 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button className="p-2.5 text-gray-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-gray-100 hover:shadow-sm">
                                                <Calendar size={18} />
                                            </button>
                                            <button className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-white rounded-xl transition-all border border-transparent hover:border-gray-100 hover:shadow-sm">
                                                <Trash2 size={18} />
                                            </button>
                                            <button className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-gray-50 text-gray-400 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner">
                                                <ChevronRight size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {masseurs?.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-8 py-12 text-center">
                                        <div className="flex flex-col items-center">
                                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-gray-300 mb-4">
                                                <User size={32} />
                                            </div>
                                            <h3 className="text-lg font-black text-gray-900">Aún no hay especialistas</h3>
                                            <p className="mt-1 text-sm text-gray-500 font-medium max-w-xs mx-auto">
                                                El equipo es el corazón de tu agencia. Comienza añadiendo a tu primer masajista.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
    )
}
