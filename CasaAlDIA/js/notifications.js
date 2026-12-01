
import { supabase } from './supabase.js';

// CASAALDÍA - NOTIFICACIONES

async function rpc(name, args = {}) {

    const { data, error } =
        await supabase.rpc(name, args);

    if (error) throw error;

    return data;
}

// Consultar notificaciones

export async function getNotifications(
    page = 1,
    unreadOnly = false
) {

    const limit = 30;

    const safePage = Math.min(
        10000,
        Math.max(
            1,
            Math.trunc(Number(page) || 1)
        )
    );

    const from = (safePage - 1) * limit;

    let query = supabase
        .from('notifications')
        .select('*')
        .order('created_at', {
            ascending: false
        })
        .order('id', {
            ascending: false
        })
        .range(from, from + limit - 1);

    if (unreadOnly) {

        query = query.is('read_at', null);

    }

    const { data, error } = await query;

    if (error) throw error;

    return data;
}

// Contar notificaciones pendientes

export async function getUnreadNotifications() {

    const { count, error } = await supabase
        .from('notifications')
        .select('id', {
            count: 'exact',
            head: true
        })
        .is('read_at', null);

    if (error) throw error;

    return count ?? 0;
}

// Marcar una como leída

export async function readNotification(id) {

    return rpc('read_notification', {
        p_id: id
    });
}

// Marcar todas como leídas

export async function readAllNotifications() {

    return rpc('read_all_notifications');
}

// Escuchar notificaciones en tiempo real

export async function subscribeToNotifications(
    onNotification,
    onStatus
) {

    const {
        data: { user },
        error
    } = await supabase.auth.getUser();

    if (error || !user) {

        throw new Error(
            'Debes iniciar sesión'
        );

    }

    return supabase

        .channel(
            `notifications:${user.id}:${crypto.randomUUID()}`
        )

        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'notifications',
                filter: `user_id=eq.${user.id}`
            },
            payload => {

                if (
                    typeof onNotification
                    === 'function'
                ) {

                    onNotification(payload.new);

                }

            }
        )

        .subscribe(status => {

            if (typeof onStatus === 'function') {

                onStatus(status);

            }

        });
}

// Cerrar suscripción

export async function unsubscribeNotifications(
    channel
) {

    if (channel) {

        return supabase.removeChannel(channel);

    }
}

// Formatear fecha

export function formatNotificationDate(date) {

    return new Intl.DateTimeFormat('es-HN', {

        dateStyle: 'medium',

        timeStyle: 'short',

        timeZone: 'America/Tegucigalpa'

    }).format(new Date(date));
}
