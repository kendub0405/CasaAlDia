
import { supabase } from './supabase.js';

// ==========================================
// CASAALDÍA
// MÓDULO: GESTIÓN DE PROPIEDADES
// ==========================================

// 1. REGISTRAR PROPIEDAD

export async function createProperty(property) {

    const { data, error } = await supabase.rpc(
        'create_property',
        {
            p_title: property.title,
            p_description: property.description,
            p_type: property.type,

            p_monthly_rent:
                Number(property.monthlyRent),

            p_deposit:
                Number(property.deposit ?? 0),

            p_neighborhood: property.neighborhood,

            p_exact_address: property.exactAddress,

            p_department:
                property.department ?? 'Cortés',

            p_municipality:
                property.municipality ?? 'San Pedro Sula',

            p_bedrooms:
                Number(property.bedrooms ?? 1),

            p_bathrooms:
                Number(property.bathrooms ?? 1),

            p_max_occupants:
                Number(property.maxOccupants ?? 1),

            p_area_m2:
                property.areaM2 || null,

            p_furnished:
                property.furnished ?? false,

            p_pets_allowed:
                property.petsAllowed ?? false,

            p_parking:
                property.parking ?? false,

            p_additional_costs:
                Number(property.additionalCosts ?? 0),

            p_minimum_months:
                Number(property.minimumMonths ?? 1),

            p_rental_conditions:
                property.rentalConditions ?? null,

            p_latitude:
                property.latitude ?? null,

            p_longitude:
                property.longitude ?? null,

            p_amenity_ids:
                property.amenityIds ?? []
        }
    );

    if (error) throw error;

    return data;
}

// ==========================================
// 2. CONSULTAR MIS PROPIEDADES
// ==========================================

export async function getMyProperties() {

    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('Debes iniciar sesión.');
    }

    const { data, error } = await supabase
        .from('properties')
        .select(`
            *,
            property_amenities(
                included_in_rent,
                amenities(*)
            )
        `)
        .eq('owner_id', user.id)
        .order('created_at', {
            ascending: false
        });

    if (error) throw error;

    return data;
}

// ==========================================
// 3. CONSULTAR SERVICIOS DISPONIBLES
// ==========================================

export async function getAmenities() {

    const { data, error } = await supabase
        .from('amenities')
        .select('*')
        .eq('active', true)
        .order('category')
        .order('name');

    if (error) throw error;

    return data;
}

// ==========================================
// 4. CONSULTAR VIVIENDAS PUBLICADAS
// ==========================================

export async function getPublicProperties(
    page = 1,
    limit = 12
) {

    const pageSize = Math.min(
        50,
        Math.max(1, Math.trunc(Number(limit) || 12))
    );

    const currentPage = Math.max(
        1,
        Math.trunc(Number(page) || 1)
    );

    const from = (currentPage - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await supabase
        .from('properties')
        .select(`
            *,
            property_amenities(
                included_in_rent,
                amenities(*)
            )
        `, {
            count: 'exact'
        })
        .eq('status', 'disponible')
        .eq('verification_status', 'verificado')
        .gt('expires_at', new Date().toISOString())
        .lte('published_at', new Date().toISOString())
        .order('published_at', {
            ascending: false
        })
        .order('id')
        .range(from, to);

    if (error) throw error;

    return {
        properties: data,
        total: count,
        page: currentPage,
        totalPages: Math.ceil(count / pageSize)
    };
}

// ==========================================
// 5. CONSULTAR UNA PROPIEDAD
// ==========================================

export async function getPropertyById(id) {

    const { data, error } = await supabase
        .from('properties')
        .select(`
            *,
            property_amenities(
                included_in_rent,
                amenities(*)
            )
        `)
        .eq('id', id)
        .single();

    if (error) throw error;

    return data;
}

// ==========================================
// 6. CONSULTAR UBICACIÓN PRIVADA
// ==========================================

export async function getPrivateLocation(id) {

    const { data, error } = await supabase
        .from('property_locations')
        .select('*')
        .eq('property_id', id)
        .single();

    if (error) throw error;

    return data;
}
