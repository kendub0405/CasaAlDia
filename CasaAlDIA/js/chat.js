
import { supabase } from './supabase.js';

// ==========================================
// CASAALDÍA
// MÓDULO: CHAT PRIVADO
// ==========================================

async function rpc(name, args = {}) {

    const { data, error } = await supabase.rpc(
        name,
        args
    );

    if (error) throw error;

    return data;
}

// ==========================================
// 1. INICIAR CONVERSACIÓN
// ==========================================

export async function startConversation(propertyId) {

    return rpc('start_conversation', {
        p_property_id: propertyId
    });
}

// ==========================================
// 2. CONSULTAR MIS CONVERSACIONES
// ==========================================

export async function getMyConversations() {

    return rpc('get_my_conversations');
}

// ==========================================
// 3. ENVIAR MENSAJE
// ==========================================

export async function sendMessage(
    conversationId,
    content
) {

    if (typeof content !== 'string') {

        throw new Error('Mensaje no válido');

    }

    const message = content.trim();

    if (!message || message.length > 2000) {

        throw new Error(
            'El mensaje debe contener entre 1 y 2000 caracteres'
        );

    }

    return rpc('send_message', {

        p_conversation_id: conversationId,

        p_content: message

    });
}

// ==========================================
// 4. CONSULTAR HISTORIAL
// ==========================================

export async function getMessages(
    conversationId,
    page = 1,
    limit = 50
) {

    const safePage = Math.min(
        10000,
        Math.max(1, Math.trunc(Number(page) || 1))
    );

    const safeLimit = Math.min(
        100,
        Math.max(1, Math.trunc(Number(limit) || 50))
    );

    const from = (safePage - 1) * safeLimit;

    const to = from + safeLimit - 1;

    const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', {
            ascending: false
        })
        .order('id', {
            ascending: false
        })
        .range(from, to);

    if (error) throw error;

    return data.reverse();
}

// ==========================================
// 5. MARCAR MENSAJES COMO LEÍDOS
// ==========================================

export async function markMessagesRead(
    conversationId
) {

    return rpc('mark_messages_read', {

        p_conversation_id: conversationId

    });
}

// ==========================================
// 6. CONTAR MENSAJES NO LEÍDOS
// ==========================================

export async function getUnreadCount() {

    return rpc('get_unread_count');
}

// ==========================================
// 7. ESCUCHAR MENSAJES EN TIEMPO REAL
// ==========================================

export function subscribeToMessages(
    conversationId,
    onMessage,
    onUpdate,
    onStatus
) {

    const channel = supabase
        .channel(
            `chat:${conversationId}:${crypto.randomUUID()}`
        )

        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter:
                    `conversation_id=eq.${conversationId}`
            },
            payload => {

                if (typeof onMessage === 'function') {

                    onMessage(payload.new);

                }

            }
        )

        .on(
            'postgres_changes',
            {
                event: 'UPDATE',
                schema: 'public',
                table: 'messages',
                filter:
                    `conversation_id=eq.${conversationId}`
            },
            payload => {

                if (typeof onUpdate === 'function') {

                    onUpdate(payload.new);

                }

            }
        )

        .subscribe(status => {

            if (typeof onStatus === 'function') {

                onStatus(status);

            }

        });

    return channel;
}

// ==========================================
// 8. ESCUCHAR CAMBIOS EN CONVERSACIONES
// ==========================================

export function subscribeToConversations(
    onChange,
    onStatus
) {

    return supabase

        .channel(
            `conversations:${crypto.randomUUID()}`
        )

        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'conversations'
            },
            payload => {

                if (typeof onChange === 'function') {

                    onChange(payload.new);

                }

            }
        )

        .on(
            'postgres_changes',
            {
                event: 'UPDATE',
                schema: 'public',
                table: 'conversations'
            },
            payload => {

                if (typeof onChange === 'function') {

                    onChange(payload.new);

                }

            }
        )

        .subscribe(status => {

            if (typeof onStatus === 'function') {

                onStatus(status);

            }

        });
}

// ==========================================
// 9. CERRAR SUSCRIPCIÓN REALTIME
// ==========================================

export async function unsubscribeFromChat(
    channel
) {

    if (channel) {

        return supabase.removeChannel(channel);

    }
}

// ==========================================
// 10. FORMATEAR HORA DE MENSAJE
// ==========================================

export function formatMessageTime(date) {

    return new Intl.DateTimeFormat('es-HN', {

        hour: 'numeric',

        minute: '2-digit',

        hour12: true,

        timeZone: 'America/Tegucigalpa'

    }).format(new Date(date));
}
