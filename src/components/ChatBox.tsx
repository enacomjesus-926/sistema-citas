'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Send, Loader2, MessageSquare, Trash2, User, RefreshCcw } from 'lucide-react'

interface ChatBoxProps {
    masseurId: string
    masseurName: string
}

export default function ChatBox({ masseurId, masseurName }: ChatBoxProps) {
    const [messages, setMessages] = useState<any[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)
    const [hasNewMessage, setHasNewMessage] = useState(false)
    const [sessionId, setSessionId] = useState('')
    const [customerName, setCustomerName] = useState('')
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const supabase = createClient()

    const fetchMessages = useCallback(async (sid: string) => {
        if (!sid) return
        const { data } = await supabase
            .from('chat_messages')
            .select('*')
            .eq('masseur_id', masseurId)
            .eq('session_id', sid)
            .order('created_at', { ascending: true })

        if (data) {
            setMessages(data)
            setHasNewMessage(false)
        }
    }, [masseurId, supabase])

    const resetSession = () => {
        const newSid = Math.random().toString(36).substring(7)
        localStorage.setItem('chat_session_id', newSid)
        setSessionId(newSid)
        setMessages([])
        // Opcional: ¿Resetear nombre? El usuario dice que no pide el nombre. 
        // Vamos a obligar a pedirlo si se limpia el chat.
        localStorage.removeItem('chat_customer_name')
        setCustomerName('')
        setIsLoggedIn(false)
        setHasNewMessage(false)
    }

    const refreshManual = async () => {
        setRefreshing(true)
        await fetchMessages(sessionId)
        setHasNewMessage(false)
        setTimeout(() => setRefreshing(false), 500)
    }

    useEffect(() => {
        const currentSid = localStorage.getItem('chat_session_id') || Math.random().toString(36).substring(7)
        if (!localStorage.getItem('chat_session_id')) {
            localStorage.setItem('chat_session_id', currentSid)
        }

        const name = localStorage.getItem('chat_customer_name') || ''
        setSessionId(currentSid)

        if (name) {
            setCustomerName(name)
            setIsLoggedIn(true)
        }

        // Cargar mensajes iniciales
        fetchMessages(currentSid)

        // Suscribirse a cambios en tiempo real
        // Usamos un canal global para todos los mensajes y filtramos en el cliente para mayor fiabilidad
        const channel = supabase
            .channel(`chat_room_${masseurId}_${currentSid}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'chat_messages',
                filter: `session_id=eq.${currentSid}`
            }, (payload) => {
                console.log("Realtime update received:", payload)
                const msg = payload.new as any
                if (msg.masseur_id === masseurId) {
                    if (msg.is_from_masseur) {
                        setHasNewMessage(true)
                    }
                    setMessages((current) => {
                        if (current.find(m => m.id === msg.id)) return current
                        return [...current, msg]
                    })
                }
            })
            .subscribe((status) => {
                console.log("Realtime status:", status)
            })

        // Auto-limpieza cada 15 minutos
        const clearTimer = setInterval(() => {
            resetSession()
        }, 900000)

        return () => {
            supabase.removeChannel(channel)
            clearInterval(clearTimer)
        }
    }, [masseurId, sessionId, fetchMessages])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault()
        if (customerName.trim()) {
            localStorage.setItem('chat_customer_name', customerName.trim())
            setIsLoggedIn(true)
        }
    }

    const clearChat = () => {
        resetSession()
    }

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newMessage.trim() || loading) return

        setLoading(true)
        const content = newMessage
        setNewMessage('')

        // Si es el primer mensaje, incluimos el nombre para que Telegram lo sepa
        const displayContent = messages.length === 0
            ? `👤 [${customerName}]: ${content}`
            : content

        const { data, error } = await supabase
            .from('chat_messages')
            .insert({
                masseur_id: masseurId,
                session_id: sessionId,
                content: displayContent,
                is_from_masseur: false,
                customer_name: customerName // Usamos la nueva columna
            })
            .select()
            .single()

        if (error) {
            console.error('Error sending message:', error)
            setNewMessage(content)
        } else if (data) {
            // Añadir localmente para feedback instantáneo si el realtime tarda
            setMessages((current) => {
                if (current.find(m => m.id === data.id)) return current
                return [...current, data]
            })
        }
        setLoading(false)
    }

    if (!isLoggedIn) {
        return (
            <div className="flex h-80 flex-col bg-white rounded-xl overflow-hidden border border-gray-100 shadow-xl p-6 justify-center items-center text-center">
                <div className="bg-indigo-50 p-4 rounded-full mb-4">
                    <User size={32} className="text-indigo-600" />
                </div>
                <h3 className="font-black text-gray-900 mb-1">Tu nombre</h3>
                <p className="text-[10px] text-gray-500 mb-4 px-4 font-medium uppercase tracking-wider">Por favor, identifícate para iniciar el chat con {masseurName}</p>
                <form onSubmit={handleLogin} className="w-full space-y-3">
                    <input
                        autoFocus
                        type="text"
                        placeholder="Escribe tu nombre..."
                        className="w-full rounded-2xl bg-gray-50 border-gray-100 px-4 py-3 text-xs focus:ring-2 focus:ring-indigo-600 transition-all font-bold"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        required
                    />
                    <button
                        type="submit"
                        className="w-full rounded-2xl bg-indigo-600 px-4 py-3 text-xs font-black text-white hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                    >
                        COMENZAR CHAT
                    </button>
                </form>
            </div>
        )
    }

    return (
        <div className="flex h-80 flex-col bg-gray-50 rounded-xl overflow-hidden border border-gray-100 shadow-inner">
            <div className="bg-white px-4 py-2.5 border-b border-gray-100 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-black text-gray-700 uppercase tracking-tighter">Chat con {masseurName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={refreshManual}
                            disabled={refreshing}
                            className={`p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all ${refreshing ? 'animate-spin text-indigo-600' : ''}`}
                            title="Refrescar mensajes"
                        >
                            <RefreshCcw size={12} />
                        </button>
                        <button
                            onClick={clearChat}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                            title="Limpiar chat"
                        >
                            <Trash2 size={12} />
                        </button>
                    </div>
                </div>
                <p className="text-[8px] text-gray-400 font-bold uppercase tracking-tight">actualiza el chat para visualizar los mensajes que llegan</p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 relative">
                {hasNewMessage && (
                    <div className="sticky top-0 z-10 flex justify-center pb-2">
                        <button
                            onClick={refreshManual}
                            className="bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-full text-[9px] font-black shadow-lg border border-indigo-200 animate-bounce flex items-center gap-1.5 hover:bg-indigo-200 transition-all"
                        >
                            <RefreshCcw size={10} />
                            ¡NUEVO MENSAJE! CLIC PARA ACTUALIZAR
                        </button>
                    </div>
                )}
                {messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-center px-4">
                        <div className="space-y-2">
                            <MessageSquare size={16} className="text-gray-200 mx-auto" />
                            <p className="text-[10px] text-gray-400 font-bold italic">
                                Hola {customerName.split(' ')[0]}, escribe tu duda aquí.
                            </p>
                        </div>
                    </div>
                ) : (
                    messages.map((m) => (
                        <div
                            key={m.id}
                            className={`flex ${m.is_from_masseur ? 'justify-start' : 'justify-end'}`}
                        >
                            <div
                                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm font-medium flex flex-col gap-2 ${m.is_from_masseur
                                    ? 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                                    : 'bg-indigo-600 text-white rounded-tr-none'
                                    }`}
                            >
                                {m.media_url && (
                                    <div className="rounded-lg overflow-hidden border border-gray-100/20 shadow-sm mb-1">
                                        {m.media_type === 'image' ? (
                                            <img src={m.media_url} alt="Media content" className="w-full h-auto max-h-40 object-cover" />
                                        ) : (
                                            <video src={m.media_url} controls className="w-full h-auto max-h-40" />
                                        )}
                                    </div>
                                )}
                                <span className="whitespace-pre-wrap">{m.content}</span>
                            </div>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={sendMessage} className="p-2.5 bg-white border-t border-gray-100">
                <div className="relative flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="Escribe un mensaje..."
                        className="w-full rounded-2xl bg-gray-50 border-gray-100 px-4 py-2.5 text-xs focus:ring-2 focus:ring-indigo-600 transition-all pr-12 font-medium"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={loading || !newMessage.trim()}
                        className="absolute right-1.5 p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-xl disabled:opacity-50 transition-all active:scale-90"
                    >
                        {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                    </button>
                </div>
            </form>
        </div>
    )
}
