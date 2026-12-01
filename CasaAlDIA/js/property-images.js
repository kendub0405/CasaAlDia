
import { supabase } from './supabase.js';

// ==========================================
// CASAALDÍA
// MÓDULO: FOTOGRAFÍAS DE PROPIEDADES
// ==========================================

// 1. SUBIR ARCHIVOS AL ALMACENAMIENTO

export async function uploadPropertyFile(
    bucket,
    id,
    file,
    allowed,
    max
) {

    const {
        data: { user },
        error
    } = await supabase.auth.getUser();

    if (error || !user) {
        throw new Error('Inicia sesión');
    }

    const ext = allowed[file.type];

    if (!ext || !file.size || file.size > max) {
        throw new Error('Archivo no permitido');
    }

    // Generar una ruta única para el archivo

    const path =
        `${user.id}/${id}/${crypto.randomUUID()}.${ext}`;

    const result = await supabase.storage
        .from(bucket)
        .upload(path, file, {
            upsert: false
        });

    if (result.error) {
        throw result.error;
    }

    return path;
}

// ==========================================
// 2. SUBIR FOTOGRAFÍAS DE PROPIEDADES
// ==========================================

export async function uploadPropertyImage(
    id,
    file,
    position,
    cover = false
) {

    const path = await uploadPropertyFile(
        'property-images',
        id,
        file,
        {
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'image/webp': 'webp'
        },
        5242880
    );

    const { data, error } = await supabase.rpc(
        'attach_property_image',
        {
            p_id: id,
            p_path: path,
            p_position: position,
            p_cover: cover
        }
    );

    if (error) throw error;

    return data;
}

// ==========================================
// 3. CONSULTAR FOTOGRAFÍAS
// ==========================================

export async function getPropertyImages(id) {

    const { data, error } = await supabase
        .from('property_images')
        .select('*')
        .eq('property_id', id)
        .order('position');

    if (error) throw error;

    return data;
}

// ==========================================
// 4. GENERAR ENLACE TEMPORAL
// ==========================================

export async function imageLink(path) {

    const { data, error } = await supabase.storage
        .from('property-images')
        .createSignedUrl(path, 60);

    if (error) throw error;

    return data.signedUrl;
}

// ==========================================
// 5. ELIMINAR ASOCIACIÓN DE FOTOGRAFÍA
// ==========================================

export async function removePropertyImage(
    id,
    imageId
) {

    const { error } = await supabase.rpc(
        'remove_property_image',
        {
            p_id: id,
            p_image_id: imageId
        }
    );

    if (error) throw error;
}
