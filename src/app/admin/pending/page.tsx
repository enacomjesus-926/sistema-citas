import prisma from '@/lib/prisma'
import PendingAuditList from '@/components/admin/PendingAuditList'

async function getPendingProfiles() {
    return await prisma.profile.findMany({
        where: {
            status: 'PENDING_REVIEW'
        },
        include: {
            details: true,
            media: true
        },
        orderBy: {
            createdAt: 'asc'
        }
    })
}

export default async function PendingPage() {
    const pendingProfiles = await getPendingProfiles()

    return (
        <div className="space-y-12">
            <div className="space-y-4">
                <h1 className="text-4xl font-light text-white uppercase tracking-[0.2em] font-serif italic">
                    The <span className="text-accent not-italic font-sans font-bold">Curator View</span>
                </h1>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.5em]">Perfiles en espera de auditoría técnica</p>
            </div>

            <PendingAuditList initialProfiles={pendingProfiles} />
        </div>
    )
}
