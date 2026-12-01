
import { supabase } from './supabase.js';

// CASAALDÍA - REPORTES Y MODERACIÓN

async function rpc(name, args = {}) {

    const { data, error } =
        await supabase.rpc(name, args);

    if (error) throw error;

    return data;
}

// Categorías disponibles

export const reportCategories = [

    { value: 'estafa',
      label: 'Posible estafa' },

    { value: 'anuncio_falso',
      label: 'Anuncio falso' },

    { value: 'suplantacion',
      label: 'Suplantación de identidad' },

    { value: 'acoso',
      label: 'Acoso o amenazas' },

    { value: 'pago_externo',
      label: 'Solicitud de pago externo' },

    { value: 'informacion_engañosa',
      label: 'Información engañosa' },

    { value: 'contenido_inapropiado',
      label: 'Contenido inapropiado' },

    { value: 'otro',
      label: 'Otro motivo' }

];

// Crear reporte

export async function createReport(report) {

    const description =
        report.description?.trim() || '';

    if (
        description.length < 10 ||
        description.length > 2000
    ) {
        throw new Error(
            'Describe el motivo del reporte'
        );
    }

    return rpc('create_report', {

        p_category: report.category,

        p_description: description,

        p_user_id: report.userId ?? null,

        p_property_id: report.propertyId ?? null,

        p_message_id: report.messageId ?? null

    });
}

// Reportar usuario

export const reportUser = (
    userId,
    category,
    description
) => createReport({
    userId,
    category,
    description
});

// Reportar vivienda

export const reportProperty = (
    propertyId,
    category,
    description
) => createReport({
    propertyId,
    category,
    description
});

// Reportar mensaje

export const reportMessage = (
    messageId,
    category,
    description
) => createReport({
    messageId,
    category,
    description
});

// Consultar reportes propios

export async function getMyReports() {

    return rpc('get_my_reports');
}

// Panel administrativo

export async function getReports(
    status = null,
    page = 1
) {

    const limit = 30;

    const safePage = Math.min(
        10000,
        Math.max(
            1,
            Math.trunc(Number(page) || 1)
        )
    );

    const from = (safePage - 1) * limit;

    let query = supabase
        .from('reports')
        .select('*', { count: 'exact' })
        .order('created_at', {
            ascending: false
        })
        .range(from, from + limit - 1);

    if (status) {

        query = query.eq('status', status);

    }

    const { data, count, error } =
        await query;

    if (error) throw error;

    return {
        reports: data,
        total: count ?? 0,
        page: safePage
    };
}

// Consultar evidencia denunciada

export async function getReportEvidence(id) {

    return rpc('get_report_evidence', {
        p_report_id: id
    });
}

// Revisar reporte

export async function reviewReport(
    id,
    status,
    resolution = null
) {

    return rpc('review_report', {

        p_report_id: id,

        p_status: status,

        p_resolution: resolution

    });
}
