
import { supabase } from './supabase.js';

// ==========================================
// CASAALDÍA
// MÓDULO: AUTENTICACIÓN MULTIFACTOR (MFA)
// ==========================================

// Procesar respuestas de Supabase
async function unwrap(p) {

    const { data, error } = await p;

    if (error) throw error;

    return data;
}

// ==========================================
// 1. REGISTRAR AUTENTICACIÓN MULTIFACTOR
// ==========================================

export const enrollMFA = () =>

    unwrap(
        supabase.auth.mfa.enroll({
            factorType: 'totp'
        })
    );

// ==========================================
// 2. CONSULTAR FACTORES REGISTRADOS
// ==========================================

export const listFactors = () =>

    unwrap(
        supabase.auth.mfa.listFactors()
    );

// ==========================================
// 3. VERIFICAR CÓDIGO DE AUTENTICACIÓN
// ==========================================

export const verifyMFA = (factorId, code) =>

    unwrap(
        supabase.auth.mfa.challengeAndVerify({
            factorId,
            code
        })
    );

// ==========================================
// 4. CONSULTAR NIVEL DE AUTENTICACIÓN
// ==========================================

export const assuranceLevel = () =>

    unwrap(
        supabase.auth.mfa
            .getAuthenticatorAssuranceLevel()
    );
