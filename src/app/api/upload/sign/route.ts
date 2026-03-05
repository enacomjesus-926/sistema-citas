import { NextResponse } from 'next/server'
import { getSignedUploadParams } from '@/lib/cloudinary-server'

export async function POST(_req: Request) {
    try {
        const { folder, resourceType = 'image' } = await _req.json()
        const params = await getSignedUploadParams(folder, resourceType)
        return NextResponse.json(params)
    } catch (error) {
        console.error('Upload signature error:', error)
        return NextResponse.json({ error: 'Failed to generate signature' }, { status: 500 })
    }
}
