import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const { profileId, url, type, order } = body

        if (!profileId || !url) {
            return NextResponse.json({ error: 'Missing profileId or url' }, { status: 400 })
        }

        const media = await prisma.media.create({
            data: {
                profileId,
                url,
                type: type || 'IMAGE',
                order: order || 0
            }
        })

        return NextResponse.json(media)
    } catch (error) {
        console.error('[API_MEDIA_POST] Error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function PATCH(req: NextRequest) {
    try {
        const body = await req.json()
        const { id, isBlurred, order } = body

        if (!id) {
            return NextResponse.json({ error: 'Missing media id' }, { status: 400 })
        }

        const updateData: any = {}
        if (typeof isBlurred !== 'undefined') updateData.isBlurred = isBlurred
        if (typeof order !== 'undefined') updateData.order = order

        const media = await prisma.media.update({
            where: { id },
            data: updateData
        })

        return NextResponse.json(media)
    } catch (error) {
        console.error('[API_MEDIA_PATCH] Error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json({ error: 'Missing media id' }, { status: 400 })
        }

        await prisma.media.delete({
            where: { id }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('[API_MEDIA_DELETE] Error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
