
import { supabase } from './supabase.js';

// CASAALDÍA - SEGURIDAD

async function rpc(name, args = {}) {

    const { data, error } =
        await supabase.rpc(name, args);

    if (error) throw error;

    return data;
}

// Bloquear usuario

export async function blockUser(userId) {

    return rpc('block_user', {
        p_user_id: userId
    });
}

// Desbloquear usuario

export async function unblockUser(userId) {

    return rpc('unblock_user', {
        p_user_id: userId
    });
}

// Consultar usuarios bloqueados

export async function getBlockedUsers() {

    const { data, error } = await supabase
        .from('user_blocks')
        .select('*')
        .order('created_at', {
            ascending: false
        });

    if (error) throw error;

    return data;
}

// Comprobar bloqueo realizado por el usuario

export async function isUserBlocked(userId) {

    const { data, error } = await supabase
        .from('user_blocks')
        .select('blocked_id')
        .eq('blocked_id', userId)
        .maybeSingle();

    if (error) throw error;

    return Boolean(data);
}

// Recomendaciones de seguridad

export const safetyTips = [

    'No compartas contraseñas ni códigos de seguridad.',

    'Evita realizar pagos fuera de la plataforma.',

    'No entregues dinero antes de verificar la vivienda.',

    'Reporta solicitudes de pago sospechosas.',

    'No compartas documentos personales por el chat.',

    'Verifica las condiciones del contrato antes de aceptar.'

];
