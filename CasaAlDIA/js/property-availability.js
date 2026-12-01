
import { supabase } from './supabase.js';

// ==========================================
// CASAALDÍA
// MÓDULO: DISPONIBILIDAD DE PROPIEDADES
// ==========================================

async function rpc(name, args) {

    const { data, error } = await supabase.rpc(
        name,
        args
    );

    if (error) throw error;

    return data;
}

// ==========================================
// 1. CAMBIAR DISPONIBILIDAD
// ==========================================

async function changeAvailability(id, action) {

    return rpc(
        'change_property_availability',
        {
            p_id: id,
            p_action: action
        }
    );
}

// ==========================================
// 2. PUBLICAR VIVIENDA
// ==========================================

export const publishProperty = (id) =>

    changeAvailability(id, 'publicar');

// ==========================================
// 3. RENOVAR DISPONIBILIDAD
// ==========================================

export const renewProperty = (id) =>

    changeAvailability(id, 'renovar');

// ==========================================
// 4. MARCAR COMO RESERVADA
// ==========================================

export const reserveProperty = (id) =>

    changeAvailability(id, 'reservar');

// ==========================================
// 5. MARCAR COMO ALQUILADA
// ==========================================

export const markPropertyAsRented = (id) =>

    changeAvailability(id, 'alquilar');

// ==========================================
// 6. SUSPENDER VIVIENDA
// ==========================================

export const suspendProperty = (id, reason) =>

    rpc('suspend_property', {
        p_id: id,
        p_reason: reason
    });

// ==========================================
// 7. HABILITAR VIVIENDA PARA CORRECCIÓN
// ==========================================

export const reopenProperty = (id, reason) =>

    rpc('reopen_property', {
        p_id: id,
        p_reason: reason
    });

// ==========================================
// 8. CALCULAR DÍAS RESTANTES
// ==========================================

export function getDaysRemaining(expiresAt) {

    if (!expiresAt) return 0;

    const expiration = new Date(expiresAt).getTime();

    if (!Number.isFinite(expiration)) return 0;

    const difference = expiration - Date.now();

    return Math.max(
        0,
        Math.ceil(difference / 86400000)
    );
}

// ==========================================
// 9. CONSULTAR PROPIEDADES PRÓXIMAS A VENCER
// ==========================================

export async function getExpiringProperties(
    days = 3
) {

    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('Debes iniciar sesión');
    }

    const limit = Math.min(
        15,
        Math.max(1, Number(days) || 3)
    );

    const now = new Date();

    const deadline = new Date(
        now.getTime() + limit * 86400000
    );

    const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('owner_id', user.id)
        .eq('status', 'disponible')
        .gt('expires_at', now.toISOString())
        .lte('expires_at', deadline.toISOString())
        .order('expires_at');

    if (error) throw error;

    return data;
}

// ==========================================
// 10. CONSULTAR PROPIEDADES VENCIDAS
// ==========================================

export async function getExpiredProperties() {

    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('Debes iniciar sesión');
    }

    const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('owner_id', user.id)
        .or(
            'status.eq.vencida,' +
            'and(status.eq.disponible,' +
            `expires_at.lte.${new Date().toISOString()})`
        )
        .order('expires_at');

    if (error) throw error;

    return data;
}
