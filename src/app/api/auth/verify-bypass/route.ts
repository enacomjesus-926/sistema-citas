import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
    try {
        const { email } = await req.json()

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 })
        }

        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        // Using admin API to update user's email_confirmed_at
        const { data: userData, error: getUserError } = await supabase.auth.admin.listUsers()

        if (getUserError) throw getUserError

        const user = userData.users.find(u => u.email === email)

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        const { error: updateError } = await supabase.auth.admin.updateUserById(
            user.id,
            { email_confirm: true }
        )

        if (updateError) throw updateError

        return NextResponse.json({ message: 'User verified successfully' })
    } catch (error: any) {
        console.error('Bypass error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
