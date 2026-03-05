import { createClient } from './supabase/server'

export async function getTenant(slug: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('organizations')
        .select('*')
        .eq('slug', slug)
        .single()

    if (error) {
        console.error('Error fetching tenant:', error)
        return null
    }

    return data
}

export async function getCurrentUser() {
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) return null

    const { data: profile } = await supabase
        .from('profiles')
        .select('*, organizations(*)')
        .eq('id', user.id)
        .single()

    return { ...user, profile }
}
