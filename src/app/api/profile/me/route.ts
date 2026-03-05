import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        let profile = await prisma.profile.findUnique({
            where: { userId: user.id },
            include: {
                details: true
            }
        })

        // Auto-create a basic profile if user doesn't have one yet
        if (!profile) {
            // First try to find/create the Prisma User record
            let prismaUser = await prisma.user.findUnique({ where: { id: user.id } })

            // If prisma user doesn't exist (created via Admin API), create it now
            if (!prismaUser) {
                try {
                    prismaUser = await prisma.user.create({
                        data: {
                            id: user.id,
                            email: user.email!,
                            passwordHash: 'supabase-managed',
                            role: 'MODEL',
                        }
                    })
                } catch {
                    // User might already exist with different ID mapping, try to find by email
                    prismaUser = await prisma.user.findUnique({ where: { email: user.email! } })
                }
            }

            if (prismaUser) {
                const slug = (user.email?.split('@')[0] || 'model').toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now()
                profile = await prisma.profile.create({
                    data: {
                        userId: prismaUser.id,
                        slug,
                        status: 'DRAFT',
                        city: '',
                        region: '',
                        coordinates: { lat: 0, lng: 0 },
                    },
                    include: {
                        details: true
                    }
                })
            } else {
                return NextResponse.json({ error: 'No se pudo vincular la sesión con tu perfil. Contacta soporte.' }, { status: 500 })
            }
        }

        return NextResponse.json(profile)
    } catch (error) {
        console.error('Error fetching own profile:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function PATCH(req: NextRequest) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()
        const { city, region, pricePerHour, details } = body

        // update Profile and Details in a transaction
        const updatedProfile = await prisma.$transaction(async (tx) => {
            const profile = await tx.profile.update({
                where: { userId: user.id },
                data: {
                    city,
                    region,
                    pricePerHour: pricePerHour ? parseInt(pricePerHour) : undefined,
                }
            })

            if (details) {
                await tx.profileDetails.upsert({
                    where: { profileId: profile.id },
                    create: {
                        profileId: profile.id,
                        age: details.age ? parseInt(details.age) : 0,
                        ethnicity: details.ethnicity,
                        height: details.height ? parseFloat(details.height) : undefined,
                        eyes: details.eyes,
                        languages: details.languages || [],
                        services: details.services || {}
                    },
                    update: {
                        age: details.age ? parseInt(details.age) : undefined,
                        ethnicity: details.ethnicity,
                        height: details.height ? parseFloat(details.height) : undefined,
                        eyes: details.eyes,
                        languages: details.languages || [],
                        services: details.services || {}
                    }
                })
            }

            return tx.profile.findUnique({
                where: { id: profile.id },
                include: { details: true }
            })
        })

        return NextResponse.json(updatedProfile)
    } catch (error) {
        console.error('Error updating own profile:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
