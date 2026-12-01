
import { supabase } from './supabase.js';

// ==========================================
// CASAALDÍA
// MÓDULO: FAVORITOS
// ==========================================

async function getUserId() {

    const {
        data: { user },
        error
    } = await supabase.auth.getUser();

    if (error || !user) {
        throw new Error('Debes iniciar sesión');
    }

    return user.id;
}

// 1. Agregar vivienda a favoritos

export async function addFavorite(propertyId) {

    const userId = await getUserId();

    const { error } = await supabase
        .from('favorites')
        .insert({
            user_id: userId,
            property_id: propertyId
        });

    // Si ya existe, no duplicar

    if (error && error.code !== '23505') {
        throw error;
    }

    return true;
}

// 2. Eliminar vivienda de favoritos

export async function removeFavorite(propertyId) {

    const userId = await getUserId();

    const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', userId)
        .eq('property_id', propertyId);

    if (error) throw error;

    return true;
}

// 3. Comprobar si una vivienda es favorita

export async function isFavorite(propertyId) {

    const userId = await getUserId();

    const { data, error } = await supabase
        .from('favorites')
        .select('property_id')
        .eq('user_id', userId)
        .eq('property_id', propertyId)
        .maybeSingle();

    if (error) throw error;

    return Boolean(data);
}

// 4. Agregar o eliminar favorito

export async function toggleFavorite(propertyId) {

    const exists = await isFavorite(propertyId);

    if (exists) {

        await removeFavorite(propertyId);

        return false;
    }

    await addFavorite(propertyId);

    return true;
}

// 5. Consultar mis favoritos

export async function getMyFavorites() {

    const userId = await getUserId();

    const { data, error } = await supabase
        .from('favorites')
        .select(`
            property_id,
            created_at,
            properties(
                id,
                title,
                property_type,
                monthly_rent,
                deposit,
                additional_costs,
                neighborhood,
                municipality,
                verification_status,
                expires_at
            )
        `)
        .eq('user_id', userId)
        .order('created_at', {
            ascending: false
        });

    if (error) throw error;

    return data.map(item => ({

        ...item,

        available: Boolean(item.properties)

    }));
}

// 6. Contar favoritos

export async function countFavorites() {

    const userId = await getUserId();

    const { count, error } = await supabase
        .from('favorites')
        .select('property_id', {
            count: 'exact',
            head: true
        })
        .eq('user_id', userId);

    if (error) throw error;

    return count ?? 0;
}
