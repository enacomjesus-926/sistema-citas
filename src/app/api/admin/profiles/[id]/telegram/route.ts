import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params
        const { telegramId } = await req.json()

        const profile = await prisma.profile.update({
            where: { id },
            data: { telegramId }
        })

        return NextResponse.json(profile)
    } catch (error) {
        console.error('[API_PROFILE_TELEGRAM_PATCH] Error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
