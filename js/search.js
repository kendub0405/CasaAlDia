
import { supabase } from './supabase.js';

// ==========================================
// CASAALDÍA
// MÓDULO: BUSCADOR AVANZADO
// ==========================================

function optionalNumber(value) {

    if (
        value === '' ||
        value === null ||
        value === undefined
    ) {
        return null;
    }

    const number = Number(value);

    if (!Number.isFinite(number) || number < 0) {
        throw new Error('Número no válido');
    }

    return number;
}

// Buscar propiedades con filtros

export async function searchProperties(
    filters = {}
) {

    const { data, error } = await supabase.rpc(
        'search_properties',
        {
            p_query:
                filters.query?.trim() || null,

            p_type:
                filters.type === 'todos'
                    ? null
                    : filters.type || null,

            p_min_price:
                optionalNumber(filters.minPrice),

            p_max_price:
                optionalNumber(filters.maxPrice),

            p_bedrooms:
                optionalNumber(filters.bedrooms),

            p_bathrooms:
                optionalNumber(filters.bathrooms),

            p_furnished:
                filters.furnished ?? null,

            p_pets_allowed:
                filters.petsAllowed ?? null,

            p_parking:
                filters.parking ?? null,

            p_amenities:
                filters.amenityIds ?? [],

            p_only_included:
                filters.onlyIncluded ?? false,

            p_sort:
                filters.sort ?? 'recientes',

            p_page:
                filters.page ?? 1,

            p_limit:
                filters.limit ?? 12
        }
    );

    if (error) throw error;

    return data;
}

// Calcular costos de una vivienda

export function calculatePropertyCosts(property) {

    const rent = Number(property.monthly_rent);
    const deposit = Number(property.deposit ?? 0);
    const extra = Number(property.additional_costs ?? 0);

    if (![rent, deposit, extra].every(
        n => Number.isFinite(n) && n >= 0
    )) {
        throw new Error('Costos no válidos');
    }

    return {

        monthlyRent: rent,

        deposit: deposit,

        additionalCosts: extra,

        monthlyTotal: rent + extra,

        initialTotal: rent + deposit + extra

    };
}

// Formatear moneda hondureña

export function formatCurrency(amount) {

    return new Intl.NumberFormat('es-HN', {
        style: 'currency',
        currency: 'HNL',
        minimumFractionDigits: 2
    }).format(amount);
}
