import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { ProfileStatus } from '@prisma/client'

export async function POST(req: NextRequest) {
    console.log('[DEBUG] API /api/register/complete START')
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        const body = await req.json()
        console.log('[REGISTER_COMPLETE] Request received for user:', user?.id || 'TEST_USER')
        console.log('[REGISTER_COMPLETE] Payload keys:', Object.keys(body))

        const {
            stageName,
            age,
            city,
            height,
            languages,
            services,
            rate,
            bio,
            profilePhoto,
            gallery = []
        } = body

        if (!stageName || !profilePhoto) {
            console.warn('[REGISTER_COMPLETE] Missing critical fields:', { stageName: !!stageName, profilePhoto: !!profilePhoto })
        }

        // 1. Determine who is registering
        let userId: string

        if (user?.id) {
            userId = user.id
            const exists = await prisma.user.findUnique({ where: { id: userId } })
            if (!exists) {
                console.log('[REGISTER_COMPLETE] Creating missing Prisma user for:', userId)
                await prisma.user.create({
                    data: {
                        id: userId,
                        email: user.email!,
                        passwordHash: 'supabase-managed',
                        role: 'MODEL',
                    }
                })
            }
        } else {
            console.log('[REGISTER_COMPLETE] Mode: TEST_USER (No session)')
            const testEmail = `test-${Date.now()}@testmode.local`
            const testUser = await prisma.user.create({
                data: {
                    email: testEmail,
                    passwordHash: 'test-only',
                    role: 'MODEL',
                }
            })
            userId = testUser.id
        }

        const slug = (stageName || 'modelo')
            .toLowerCase()
            .replace(/\s+/g, '-')
            + '-' + Math.random().toString(36).substring(2, 6)

        console.log('[REGISTER_COMPLETE] Starting transaction for slug:', slug)

        const result = await prisma.$transaction(async (tx) => {
            const profile = await tx.profile.create({
                data: {
                    userId,
                    slug,
                    name: stageName || '',
                    city: city || '',
                    region: city || '',
                    status: ProfileStatus.PENDING_REVIEW,
                    pricePerHour: rate ? parseInt(rate) : null,
                    coordinates: { lat: 0, lng: 0 },
                }
            })

            console.log('[REGISTER_COMPLETE] Profile created, ID:', profile.id)

            await tx.profileDetails.create({
                data: {
                    profileId: profile.id,
                    age: parseInt(age) || 18,
                    ethnicity: 'No especificado',
                    height: parseFloat(height) || 0,
                    languages: languages || [],
                    services: (services || []).map((s: string) => ({
                        name: s,
                        price: rate ? parseInt(rate) : 0,
                        description: bio || ''
                    }))

                }
            })

            console.log('[REGISTER_COMPLETE] Details created')

            const allMedia = []
            if (profilePhoto) {
                allMedia.push({
                    profileId: profile.id,
                    url: profilePhoto,
                    type: 'IMAGE' as const,
                    order: 0
                })
            }

            for (let idx = 0; idx < gallery.length; idx++) {
                const item = gallery[idx]
                allMedia.push({
                    profileId: profile.id,
                    url: item.url || item.publicId || item,
                    type: (item.type === 'video' ? 'VIDEO' : 'IMAGE') as 'VIDEO' | 'IMAGE',
                    order: idx + 1
                })
            }

            if (allMedia.length > 0) {
                console.log('[REGISTER_COMPLETE] Creating media records:', allMedia.length)
                await tx.media.createMany({ data: allMedia })
            }

            return profile
        })

        // 3. Notify Admin via Telegram
        const adminChatId = process.env.ADMIN_CHAT_ID
        if (adminChatId && adminChatId !== 'YOUR_TELEGRAM_ADMIN_CHAT_ID_HERE') {
            try {
                const { sendTelegramMessage } = await import('@/lib/telegram')
                const adminMessage = `🆕 <b>Nuevo Registro de Modelo</b>\n\n` +
                    `👤 Nombre: ${stageName}\n` +
                    `📍 Ciudad: ${city}\n` +
                    `💰 Tarifa: $${rate}\n` +
                    `🔗 Slug: ${slug}\n\n` +
                    `<i>Por favor, revisa el panel de administración para auditar este perfil.</i>`

                await sendTelegramMessage(adminChatId, adminMessage)
                console.log('[REGISTER_COMPLETE] Admin notified via Telegram')
            } catch (notifyError) {
                console.error('[REGISTER_COMPLETE] Failed to notify admin:', notifyError)
            }
        }

        console.log('[REGISTER_COMPLETE] Success! Profile ID:', result.id)

        return NextResponse.json({ success: true, profileId: result.id })
    } catch (error: any) {
        console.error('[REGISTER_COMPLETE] Global Error Trace:', {
            message: error.message,
            stack: error.stack,
            code: error.code // Prisma error codes
        })

        // Ensure we return JSON even for a full crash
        const errorResponse = {
            error: error.message || 'Error interno del servidor',
            code: error.code,
            details: error.meta,
            type: error.name
        }

        console.error('[REGISTER_COMPLETE] Sending Error Response:', errorResponse)

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        })
    }
}

