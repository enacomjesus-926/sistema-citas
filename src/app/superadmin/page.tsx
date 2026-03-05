import { getCurrentUser } from '@/lib/tenant'
import { redirect } from 'next/navigation'

export default async function SuperAdminPage() {
    const user = await getCurrentUser()

    if (!user || user.profile?.role !== 'superadmin') {
        redirect('/login')
    }

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold">Panel de Superadmin</h1>
            <p className="text-gray-600">Administra clientes, planes y accesos globales.</p>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="rounded-xl border p-6 shadow-sm">
                    <h3 className="font-semibold">Total Clientes (Agencias)</h3>
                    <p className="text-4xl font-bold">0</p>
                </div>
                <div className="rounded-xl border p-6 shadow-sm">
                    <h3 className="font-semibold">Planes Activos</h3>
                    <p className="text-4xl font-bold">0</p>
                </div>
                <div className="rounded-xl border p-6 shadow-sm">
                    <h3 className="font-semibold">Usuarios Globales</h3>
                    <p className="text-4xl font-bold">0</p>
                </div>
            </div>
        </div>
    )
}
