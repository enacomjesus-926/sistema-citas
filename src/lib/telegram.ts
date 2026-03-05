/**
 * Utility to send messages via Telegram Bot API.
 */
export async function sendTelegramMessage(chatId: string, text: string) {
    const token = process.env.TELEGRAM_BOT_TOKEN

    if (!token) {
        console.warn('TELEGRAM_BOT_TOKEN not configured')
        return null
    }

    try {
        const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text,
                parse_mode: 'HTML'
            })
        })

        const data = await response.json()
        if (!data.ok) {
            console.error('Telegram API error:', data.description)
        }
        return data
    } catch (error) {
        console.error('Failed to send Telegram message:', error)
        return null
    }
}
