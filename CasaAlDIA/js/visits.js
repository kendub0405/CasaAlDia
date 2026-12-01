
import { supabase } from './supabase.js';

// ==========================================
// CASAALDÍA
// MÓDULO: AGENDAMIENTO DE VISITAS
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
// 1. CONVERTIR FECHA A FORMATO ISO
// ==========================================

export function buildVisitDate(date, time) {

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !/^\d{2}:\d{2}$/.test(time)
    ) {
        throw new Error('Fecha u hora no válida');
    }

    // Honduras utiliza UTC-6

    const value = new Date(
        `${date}T${time}:00-06:00`
    );

    if (!Number.isFinite(value.getTime())) {
        throw new Error('Fecha no válida');
    }

    return value.toISOString();
}

// ==========================================
// 2. SOLICITAR VISITA
// ==========================================

export async function requestVisit(
    conversationId,
    scheduledAt,
    notes = null
) {

    return rpc('request_visit', {

        p_conversation_id: conversationId,

        p_scheduled_at: scheduledAt,

        p_notes: notes

    });
}

// ==========================================
// 3. GESTIONAR VISITA
// ==========================================

async function manageVisit(
    id,
    action,
    scheduledAt = null,
    reason = null
) {

    return rpc('manage_visit', {

        p_id: id,

        p_action: action,

        p_scheduled_at: scheduledAt,

        p_reason: reason

    });
}

// ==========================================
// 4. CONFIRMAR VISITA
// ==========================================

export const confirmVisit = (id) =>

    manageVisit(id, 'confirmar');

// ==========================================
// 5. REPROGRAMAR VISITA
// ==========================================

export const rescheduleVisit = (
    id,
    scheduledAt
) =>

    manageVisit(
        id,
        'reprogramar',
        scheduledAt
    );

// ==========================================
// 6. RECHAZAR VISITA
// ==========================================

export const rejectVisit = (
    id,
    reason = null
) =>

    manageVisit(
        id,
        'rechazar',
        null,
        reason
    );

// ==========================================
// 7. CANCELAR VISITA
// ==========================================

export const cancelVisit = (
    id,
    reason
) =>

    manageVisit(
        id,
        'cancelar',
        null,
        reason
    );

// ==========================================
// 8. FINALIZAR VISITA
// ==========================================

export const completeVisit = (id) =>

    manageVisit(id, 'finalizar');

// ==========================================
// 9. CONSULTAR MIS VISITAS
// ==========================================

export async function getMyVisits(
    status = null
) {

    let query = supabase
        .from('visits')
        .select('*')
        .order('scheduled_at', {
            ascending: true
        });

    if (status) {

        query = query.eq('status', status);

    }

    const { data, error } = await query;

    if (error) throw error;

    return data;
}

// ==========================================
// 10. CONSULTAR VISITA ESPECÍFICA
// ==========================================

export async function getVisit(id) {

    const { data, error } = await supabase
        .from('visits')
        .select('*')
        .eq('id', id)
        .single();

    if (error) throw error;

    return data;
}

// ==========================================
// 11. CONSULTAR PRÓXIMAS VISITAS
// ==========================================

export async function getUpcomingVisits() {

    const { data, error } = await supabase
        .from('visits')
        .select('*')
        .eq('status', 'confirmada')
        .gt(
            'scheduled_at',
            new Date().toISOString()
        )
        .order('scheduled_at');

    if (error) throw error;

    return data;
}

// ==========================================
// 12. CONSULTAR UBICACIÓN PRIVADA
// ==========================================

export async function getVisitLocation(id) {

    return rpc('get_visit_location', {

        p_visit_id: id

    });
}

// ==========================================
// 13. GENERAR HORARIOS PROPUESTOS
// ==========================================

export function getVisitTimeSlots() {

    const slots = [];

    for (let hour = 8; hour < 18; hour++) {

        for (const minute of [0, 30]) {

            const h = String(hour)
                .padStart(2, '0');

            const m = String(minute)
                .padStart(2, '0');

            slots.push(`${h}:${m}`);

        }
    }

    return slots;
}

// ==========================================
// 14. FORMATEAR FECHA DE VISITA
// ==========================================

export function formatVisitDate(date) {

    return new Intl.DateTimeFormat('es-HN', {

        dateStyle: 'full',

        timeStyle: 'short',

        timeZone: 'America/Tegucigalpa'

    }).format(new Date(date));
}

// ==========================================
// 15. FORMATEAR ESTADOS
// ==========================================

export function getVisitStatusLabel(status) {

    const labels = {

        pendiente: 'Pendiente de confirmación',

        reprogramada: 'Nuevo horario propuesto',

        confirmada: 'Visita confirmada',

        rechazada: 'Visita rechazada',

        cancelada: 'Visita cancelada',

        realizada: 'Visita realizada',

        vencida: 'Visita vencida'

    };

    return labels[status] || 'Estado desconocido';
}
