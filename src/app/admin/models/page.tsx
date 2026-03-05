import Link from 'next/link'
import prisma from '@/lib/prisma'

export default async function ActiveModelsPage() {
    const models = await prisma.profile.findMany({
        where: { status: 'ACTIVE' },
        include: { details: true }
    })

    return (
        <div className="space-y-8">
            <h1 className="text-4xl font-light text-white uppercase tracking-[0.2em] font-serif italic">
                Modelos <span className="text-accent not-italic font-sans font-bold">Activas</span>
            </h1>

            <div className="border border-zinc-900 bg-black overflow-hidden">
                <table className="w-full text-left text-[10px] font-bold uppercase tracking-widest">
                    <thead>
                        <tr className="border-b border-zinc-900 bg-zinc-950">
                            <th className="px-6 py-4 text-accent">Perfil</th>
                            <th className="px-6 py-4">Ciudad</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Elite</th>
                            <th className="px-6 py-4 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900">
                        {models.map((model) => (
                            <tr key={model.id} className="hover:bg-zinc-900/30 transition-colors">
                                <td className="px-6 py-4 text-white font-black">{model.slug}</td>
                                <td className="px-6 py-4 text-zinc-500">{model.city}</td>
                                <td className="px-6 py-4">
                                    <span className="bg-green-950/30 text-green-500 px-2 py-1 border border-green-900/50">ACTIVE</span>
                                </td>
                                <td className="px-6 py-4">
                                    {model.isElite ? <span className="text-accent">★ ELITE</span> : <span className="text-zinc-700">-</span>}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-3">
                                        <Link
                                            href={`/admin/models/${model.id}/media`}
                                            className="px-4 py-2 border border-zinc-800 text-[9px] font-black text-zinc-500 hover:border-accent hover:text-accent transition-all uppercase tracking-widest"
                                        >
                                            Portfolio
                                        </Link>
                                        <button className="px-4 py-2 border border-accent/20 bg-accent/5 text-[9px] font-black text-accent hover:bg-accent hover:text-black transition-all uppercase tracking-widest">
                                            Audit
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
