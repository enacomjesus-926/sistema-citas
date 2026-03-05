import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

// Cargar variables de entorno manualmente desde .env.local
const envPath = path.resolve(process.cwd(), '.env.local')
if (fs.existsSync(envPath)) {
    const envFile = fs.readFileSync(envPath, 'utf-8')
    envFile.split('\n').forEach(line => {
        const [key, ...value] = line.split('=')
        if (key && value) {
            process.env[key.trim()] = value.join('=').trim()
        }
    })
}

const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!TELEGRAM_TOKEN || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('❌ Faltan variables de entorno en .env.local')
    process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

let lastUpdateId = 0

console.log('🚀 Puente de Telegram iniciado. Esperando respuestas...')

async function pollTelegram() {
    try {
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/getUpdates?offset=${lastUpdateId + 1}&timeout=30`)
        const data = await response.json()

        if (data.ok && data.result.length > 0) {
            for (const update of data.result) {
                lastUpdateId = update.update_id

                if (update.message && update.message.text) {
                    const chatId = update.message.chat.id.toString()
                    const text = update.message.text

                    // Buscamos si este mensaje es una respuesta a uno enviado por el bot
                    // O si simplemente viene de un chat_id registrado como masajista
                    const { data: masseur } = await supabase
                        .from('masseurs')
                        .select('id')
                        .eq('telegram_chat_id', chatId)
                        .single()

                    if (masseur) {
                        console.log(`📩 Respuesta recibida de masajista (${chatId}): ${text}`)

                        // Buscamos el último sesión que le escribió a este masajista
                        const { data: lastMsg } = await supabase
                            .from('chat_messages')
                            .select('session_id')
                            .eq('masseur_id', masseur.id)
                            .eq('is_from_masseur', false)
                            .order('created_at', { ascending: false })
                            .limit(1)
                            .single()

                        if (lastMsg) {
                            const { error } = await supabase
                                .from('chat_messages')
                                .insert({
                                    masseur_id: masseur.id,
                                    session_id: lastMsg.session_id,
                                    content: text,
                                    is_from_masseur: true
                                })

                            if (!error) {
                                console.log('✅ Mensaje enviado a la web con éxito.')
                            } else {
                                console.error('❌ Error al insertar en BD:', error)
                            }
                        } else {
                            console.log('⚠️ No se encontró una sesión activa para este masajista.')
                        }
                    }
                }
            }
        }
    } catch (error) {
        console.error('❌ Error en el polling:', error)
    }

    // Volver a ejecutar
    setTimeout(pollTelegram, 1000)
}

pollTelegram()
