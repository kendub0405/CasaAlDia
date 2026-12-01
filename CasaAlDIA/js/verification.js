
import { supabase } from './supabase.js';

// ==========================================
// SOLICITAR VERIFICACIÓN
// ==========================================

export async function requestVerification({
    legalName,
    documentType = 'DNI'
}) {

    const { data, error } = await supabase.rpc(
        'request_identity_verification',
        {
            p_legal_name: legalName.trim(),
            p_document_type: documentType
        }
    );

    if (error) throw error;

    return data;
}

// ==========================================
// CONSULTAR MIS VERIFICACIONES
// ==========================================

export async function getMyVerifications() {

    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('Debes iniciar sesión.');
    }

    const { data, error } = await supabase
        .from('identity_verifications')
        .select('*')
        .eq('user_id', user.id)
        .order('submitted_at', {
            ascending: false
        });

    if (error) throw error;

    return data;
}

// ==========================================
// VALIDAR FORMATO DEL DNI HONDUREÑO
// ==========================================

export function validateDNI(dni) {

    const cleanDNI = String(dni)
        .replace(/[\s-]/g, '');

    return /^\d{13}$/.test(cleanDNI);
}

// ==========================================
// COMPROBAR ESTADO DE VERIFICACIÓN
// ==========================================

export async function isVerified() {

    const { data, error } = await supabase.rpc(
        'is_verified'
    );

    if (error) throw error;

    return data === true;
}

// ==========================================
// COMPROBAR ROL
// ==========================================

export async function hasRole(role) {

    const { data, error } = await supabase.rpc(
        'has_role',
        { p_role: role }
    );

    if (error) throw error;

    return data === true;
}


async function rpc(name, args) {

    const { data, error } = await supabase.rpc(
        name,
        args
    );

    if (error) throw error;

    return data;
}

// ==========================================
// 1. SUBIR DOCUMENTOS PRIVADOS
// ==========================================

export async function uploadDocument(id, type, file) {

    // Obtener usuario autenticado
    const {
        data: { user },
        error
    } = await supabase.auth.getUser();

    if (error || !user) {
        throw new Error('Inicia sesión');
    }

    // Tipos de documentos permitidos
    const allowedTypes = [
        'dni_frontal',
        'dni_reverso',
        'selfie',
        'pasaporte'
    ];

    if (!allowedTypes.includes(type)) {
        throw new Error('Tipo inválido');
    }

    // Extensiones permitidas
    const ext = {
        'image/jpeg': 'jpg',
        'image/png': 'png'
    }[file.type];

    // Validar formato y tamaño máximo de 5 MB
    if (!ext || file.size > 5242880 || !file.size) {
        throw new Error(
            'Usa JPG o PNG de hasta 5 MB'
        );
    }

    // Construir ruta privada del documento
    const path = `${user.id}/${id}/${type}.${ext}`;

    // Subir documento a Supabase Storage
    const result = await supabase.storage
        .from('identity-documents')
        .upload(path, file, {
            upsert: false
        });

    if (result.error) {
        throw result.error;
    }

    // Asociar documento al expediente
    return attachDocument(id, type, path);
}

// ==========================================
// 2. ASOCIAR DOCUMENTO AL EXPEDIENTE
// ==========================================

export const attachDocument = (id, type, path) =>

    rpc('attach_identity_document', {
        p_id: id,
        p_type: type,
        p_path: path
    });

// ==========================================
// 3. ENVIAR EXPEDIENTE PARA REVISIÓN
// ==========================================

export const submitIdentity = (id, dni = null) =>

    rpc('submit_identity', {
        p_id: id,

        p_dni: dni === null
            ? null
            : String(dni).replace(/[\s-]/g, '')
    });

// ==========================================
// 4. DETECTAR POSIBLES DNI DUPLICADOS
// ==========================================

export const checkDuplicate = (id) =>

    rpc('identity_duplicate', {
        p_id: id
    });

// ==========================================
// 5. REVISIÓN ADMINISTRATIVA
// ==========================================

export const reviewIdentity = (
    id,
    decision,
    notes = null
) =>

    rpc('review_identity', {
        p_id: id,
        p_decision: decision,
        p_notes: notes
    });

// ==========================================
// 6. GENERAR ENLACE TEMPORAL DE DOCUMENTO
// ==========================================

export async function documentLink(path) {

    const { data, error } = await supabase.storage
        .from('identity-documents')
        .createSignedUrl(path, 60);

    if (error) throw error;

    return data.signedUrl;
}

// ==========================================
// 7. CONSULTAR EXPEDIENTES EN REVISIÓN
// ==========================================

export async function reviewQueue() {

    const { data, error } = await supabase
        .from('identity_verifications')
        .select('*,verification_documents(*)')
        .eq('status', 'en_revision')
        .order('submitted_at');

    if (error) throw error;

    return data;
}
