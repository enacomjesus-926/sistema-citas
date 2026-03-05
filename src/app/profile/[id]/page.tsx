import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import ProfileView from '@/components/ProfileView'

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    const profile = await prisma.profile.findFirst({
        where: {
            OR: [
                { id: id },
                { slug: id }
            ]
        },
        include: {
            details: true,
            media: {
                orderBy: { order: 'asc' }
            }
        }
    })

    if (!profile) {
        notFound()
    }

    // Prepare gallery items
    const galleryItems = profile.media.map(m => ({
        type: m.type.toLowerCase(),
        url: m.url,
        order: m.order
    }))

    return <ProfileView profile={profile} galleryItems={galleryItems} />
}
