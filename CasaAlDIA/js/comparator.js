
import { supabase } from './supabase.js';

// ==========================================
// CASAALDÍA
// MÓDULO: COMPARADOR DE VIVIENDAS
// ==========================================

const STORAGE_KEY = 'casaaldia_comparison';
const MAX_PROPERTIES = 3;

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 1. Obtener viviendas seleccionadas

export function getComparisonIds() {

    try {

        const stored = JSON.parse(
            sessionStorage.getItem(STORAGE_KEY) || '[]'
        );

        if (!Array.isArray(stored)) {
            return [];
        }

        return [...new Set(
            stored.filter(
                id => typeof id === 'string'
                    && UUID_PATTERN.test(id)
            )
        )].slice(0, MAX_PROPERTIES);

    } catch {

        return [];
    }
}

// Guardar selección

function saveComparison(ids) {

    sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(ids)
    );

    return ids;
}

// 2. Agregar vivienda al comparador

export function addToComparison(propertyId) {

    if (
        typeof propertyId !== 'string' ||
        !UUID_PATTERN.test(propertyId)
    ) {
        throw new Error('Identificador no válido');
    }

    const ids = getComparisonIds();

    if (ids.includes(propertyId)) {
        return ids;
    }

    if (ids.length >= MAX_PROPERTIES) {

        throw new Error(
            'Solo puedes comparar hasta 3 viviendas'
        );
    }

    ids.push(propertyId);

    return saveComparison(ids);
}

// 3. Eliminar vivienda del comparador

export function removeFromComparison(propertyId) {

    const ids = getComparisonIds().filter(
        id => id !== propertyId
    );

    return saveComparison(ids);
}

// 4. Limpiar comparador

export function clearComparison() {

    sessionStorage.removeItem(STORAGE_KEY);
}

// 5. Comprobar si está seleccionada

export function isInComparison(propertyId) {

    return getComparisonIds().includes(propertyId);
}

// 6. Consultar comparación desde Supabase

export async function compareProperties(
    ids = getComparisonIds()
) {

    if (
        !Array.isArray(ids) ||
        ids.length < 2 ||
        ids.length > MAX_PROPERTIES
    ) {

        throw new Error(
            'Selecciona entre 2 y 3 viviendas'
        );
    }

    const { data, error } = await supabase.rpc(
        'compare_properties',
        {
            p_ids: ids
        }
    );

    if (error) throw error;

    return data;
}

// 7. Identificar menor costo mensual

export function getLowestMonthlyCost(properties) {

    if (!Array.isArray(properties) ||
        !properties.length) {

        return [];
    }

    const valid = properties.filter(
        p => p.monthly_total != null
            && Number.isFinite(Number(p.monthly_total))
    );

    if (!valid.length) return [];

    const lowest = Math.min(
        ...valid.map(p => Number(p.monthly_total))
    );

    return valid
        .filter(p => Number(p.monthly_total) === lowest)
        .map(p => p.id);
}
