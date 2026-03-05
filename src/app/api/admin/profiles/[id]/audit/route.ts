import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params
    const body = await request.json()
    const { action, note } = body

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // RBAC Check
    const { data: dbUser } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

    if (dbUser?.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Access Denied' }, { status: 403 })
    }

    try {
        let updateData: any = {}
        let logAction = ''

        switch (action) {
            case 'APPROVE':
                updateData = { status: 'ACTIVE', verificationLevel: 'VERIFIED' }
                logAction = 'PROFILE_APPROVED'
                break
            case 'REJECT':
                updateData = { status: 'REJECTED' }
                logAction = 'PROFILE_REJECTED'
                break
            case 'ELITE':
                const profile = await prisma.profile.findUnique({ where: { id }, select: { isElite: true } })
                updateData = { isElite: !profile?.isElite }
                logAction = updateData.isElite ? 'MARK_ELITE' : 'UNMARK_ELITE'
                break
            default:
                return NextResponse.json({ error: 'Invalid Action' }, { status: 400 })
        }

        const result = await prisma.$transaction(async (tx) => {
            const updatedProfile = await tx.profile.update({
                where: { id },
                data: updateData
            })

            await tx.auditLog.create({
                data: {
                    profileId: id,
                    action: logAction,
                    metadata: { note, adminId: user.id }
                }
            })

            return updatedProfile
        })

        // Placeholder for Automated Email
        if (action === 'APPROVE') {
            console.log(`[EMAIL] To: ${id} - Su perfil ha sido aprobado. Bienvenido a la élite.`)
        } else if (action === 'REJECT') {
            console.log(`[EMAIL] To: ${id} - Su perfil requiere correcciones: ${note}`)
        }

        return NextResponse.json(result)
    } catch (error: any) {
        console.error('Audit action error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
