
import { supabase } from './supabase.js';

import {
    uploadPropertyFile
} from './property-images.js';

// ==========================================
// CASAALDÍA
// MÓDULO: VERIFICACIÓN INMOBILIARIA
// ==========================================

// Ejecutar funciones SQL de Supabase

async function rpc(name, args) {

    const { data, error } = await supabase.rpc(
        name,
        args
    );

    if (error) throw error;

    return data;
}

// ==========================================
// 1. SUBIR DOCUMENTACIÓN LEGAL
// ==========================================

export async function uploadPropertyDocument(
    id,
    type,
    file
) {

    const allowedTypes = [
        'propiedad',
        'autorizacion',
        'evidencia_reciente'
    ];

    if (!allowedTypes.includes(type)) {
        throw new Error('Tipo inválido');
    }

    const path = await uploadPropertyFile(
        'property-documents',
        id,
        file,
        {
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'application/pdf': 'pdf'
        },
        10485760
    );

    return rpc('attach_property_document', {
        p_id: id,
        p_type: type,
        p_path: path
    });
}

// ==========================================
// 2. ENVIAR VIVIENDA A REVISIÓN
// ==========================================

export const submitProperty = (id) =>

    rpc('submit_property', {
        p_id: id
    });

// ==========================================
// 3. REVISIÓN ADMINISTRATIVA
// ==========================================

export const reviewProperty = (
    id,
    decision,
    notes = null
) =>

    rpc('review_property', {
        p_id: id,
        p_decision: decision,
        p_notes: notes
    });

// ==========================================
// 4. EDITAR INFORMACIÓN DE LA VIVIENDA
// ==========================================

export const editProperty = (id, p) =>

    rpc('edit_property', {

        p_id: id,

        p_title: p.title,

        p_description: p.description,

        p_rent: p.monthlyRent,

        p_deposit: p.deposit,

        p_extra: p.additionalCosts,

        p_neighborhood: p.neighborhood,

        p_address: p.exactAddress

    });

// ==========================================
// 5. GENERAR ENLACE PRIVADO TEMPORAL
// ==========================================

export async function propertyDocumentLink(path) {

    const { data, error } = await supabase.storage
        .from('property-documents')
        .createSignedUrl(path, 60);

    if (error) throw error;

    return data.signedUrl;
}

// ==========================================
// 6. CONSULTAR VIVIENDAS EN REVISIÓN
// ==========================================

export async function propertyReviewQueue() {

    const { data, error } = await supabase
        .from('property_verifications')
        .select('*,properties(*)')
        .eq('status', 'en_revision')
        .order('submitted_at');

    if (error) throw error;

    return data;
}

// ==========================================
// 7. CONSULTAR DOCUMENTOS DE UNA VIVIENDA
// ==========================================

export async function getPropertyDocuments(id) {

    const { data, error } = await supabase
        .from('property_documents')
        .select('*')
        .eq('property_id', id);

    if (error) throw error;

    return data;
}
