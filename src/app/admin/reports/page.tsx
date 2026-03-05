'use client'

import { useState, useEffect } from 'react'
import { Calendar, Users, CheckCircle } from 'lucide-react'

export default function ReportsPage() {
    const [stats, setStats] = useState({ totalTotal: 0, completed: 0, pending: 0 })

    useEffect(() => {
        const fetchStats = async () => {
            // Logic to fetch stats for the current week
            // For now, placeholder
            setStats({ totalTotal: 25, completed: 18, pending: 7 })
        }
        fetchStats()
    }, [])

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold">Reportes Semanales</h1>
            <p className="text-gray-600">Resumen de actividad de la última semana.</p>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="flex items-center gap-4 rounded-xl border border-gray-200 p-6 shadow-sm">
                    <div className="rounded-full bg-blue-100 p-3 text-blue-600">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Clientes Totales</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalTotal}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 rounded-xl border border-gray-200 p-6 shadow-sm">
                    <div className="rounded-full bg-green-100 p-3 text-green-600">
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Atendidos</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 rounded-xl border border-gray-200 p-6 shadow-sm">
                    <div className="rounded-full bg-yellow-100 p-3 text-yellow-600">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Pendientes</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
                    </div>
                </div>
            </div>

            <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900">Gráfico de actividad (Próximamente)</h3>
                <div className="mt-4 flex h-48 items-center justify-center rounded-lg bg-gray-50">
                    <p className="text-gray-400">El gráfico semanal se mostrará aquí.</p>
                </div>
            </div>
        </div>
    )
}
