import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json()

        if (!email || !password) {
            return NextResponse.json({ error: 'Email y contraseña son requeridos' }, { status: 400 })
        }

        if (password.length < 6) {
            return NextResponse.json({ error: 'La contraseña debe tener al menos 6 caracteres' }, { status: 400 })
        }

        // Use Supabase Admin API - creates user WITHOUT sending any email
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        const { data, error } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true, // Confirmed immediately, no email sent
        })

        if (error) {
            if (error.message.includes('already been registered') || error.message.includes('already registered')) {
                return NextResponse.json({ error: 'Este email ya está registrado. Ve al login.' }, { status: 409 })
            }
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        const supabaseUserId = data.user?.id
        if (!supabaseUserId) {
            return NextResponse.json({ error: 'No se pudo obtener el ID del usuario' }, { status: 500 })
        }

        // Also create Prisma User + Profile so the dashboard works
        try {
            const slug = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now()

            await prisma.user.create({
                data: {
                    id: supabaseUserId,
                    email,
                    passwordHash: 'supabase-managed',
                    role: 'MODEL',
                    profile: {
                        create: {
                            slug,
                            status: 'DRAFT',
                            city: '',
                            region: '',
                            coordinates: { lat: 0, lng: 0 },
                        }
                    }
                }
            })
        } catch (prismaError: unknown) {
            const msg = prismaError instanceof Error ? prismaError.message : 'DB error'
            // If user already exists in Prisma, that's fine
            if (!msg.includes('Unique constraint')) {
                console.error('[REGISTER_DIRECT] Prisma error:', msg)
            }
        }

        return NextResponse.json({
            message: 'Cuenta creada exitosamente',
            userId: supabaseUserId
        })

    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Error desconocido'
        console.error('[REGISTER_DIRECT_ERROR]:', message)
        return NextResponse.json({ error: message }, { status: 500 })
    }
}
