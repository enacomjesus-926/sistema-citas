import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const { profileId, clientName, clientEmail, clientPhone, scheduledAt, notes } = body

        if (!profileId || !clientName || !clientEmail || !scheduledAt) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const appointment = await prisma.appointment.create({
            data: {
                profileId,
                clientName,
                clientEmail,
                clientPhone,
                scheduledAt: new Date(scheduledAt),
                notes,
            },
            include: {
                profile: {
                    select: {
                        slug: true,
                        telegramId: true
                    }
                }
            }
        })

        // Notify via Telegram if configured
        if (appointment.profile.telegramId) {
            const { sendTelegramMessage } = await import('@/lib/telegram')
            const dateStr = new Date(scheduledAt).toLocaleDateString('es-ES', {
                weekday: 'long',
                day: 'numeric',
                month: 'long'
            })
            const timeStr = new Date(scheduledAt).toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit'
            })

            const message = `🔔 <b>Nueva Reserva</b>\n\n` +
                `👤 Cliente: ${clientName}\n` +
                `📅 Fecha: ${dateStr}\n` +
                `⏰ Hora: ${timeStr}\n` +
                `📱 Perfil: ${appointment.profile.slug}`

            await sendTelegramMessage(appointment.profile.telegramId, message)
        }

        return NextResponse.json(appointment, { status: 201 })
    } catch (error) {
        console.error('Error creating appointment:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
