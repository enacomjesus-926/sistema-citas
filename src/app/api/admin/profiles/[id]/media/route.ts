import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params
        const profile = await prisma.profile.findUnique({
            where: { id },
            select: {
                telegramId: true,
                media: {
                    orderBy: { order: 'asc' }
                }
            }
        })
        return NextResponse.json(profile)
    } catch (error) {
        console.error('Error fetching admin media:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
