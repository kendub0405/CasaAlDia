
import { supabase } from './supabase.js';

// ==========================================
// REGISTRAR USUARIO
// ==========================================

export async function registerUser({
    fullName,
    email,
    password,
    role
}) {
    const allowedRoles = [
        'arrendador',
        'arrendatario'
    ];

    if (!allowedRoles.includes(role)) {
        throw new Error('Tipo de usuario no válido.');
    }

    if (fullName.trim().length < 3 ||
        fullName.trim().length > 120) {
        throw new Error('Ingresa un nombre válido.');
    }

    if (password.length < 12) {
        throw new Error(
            'La contraseña debe tener al menos 12 caracteres.'
        );
    }

    const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
            data: {
                full_name: fullName.trim(),
                role
            }
        }
    });

    if (error) throw error;

    return data;
}

// ==========================================
// INICIAR SESIÓN
// ==========================================

export async function loginUser(email, password) {

    const { data, error } =
        await supabase.auth.signInWithPassword({
            email: email.trim(),
            password
        });

    if (error) throw error;

    try {
        const profile = await getCurrentUser();

        if (profile.account_status !== 'activa') {
            throw new Error(
                'Tu cuenta se encuentra restringida.'
            );
        }

        return {
            session: data.session,
            profile
        };

    } catch (error) {
        await supabase.auth.signOut();
        throw error;
    }
}

// ==========================================
// CONSULTAR USUARIO ACTUAL
// ==========================================

export async function getCurrentUser() {

    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('No hay una sesión activa.');
    }

    const { data: profile, error: profileError } =
        await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

    if (profileError) throw profileError;

    const { data: permissions, error: roleError } =
        await supabase
            .from('user_roles')
            .select('*')
            .eq('user_id', user.id)
            .single();

    if (roleError) throw roleError;

    return {
        ...profile,
        ...permissions,
        email: user.email
    };
}

// ==========================================
// CERRAR SESIÓN
// ==========================================

export async function logoutUser() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
}

// ==========================================
// RECUPERAR CONTRASEÑA
// ==========================================

export async function resetPassword(email) {

    const redirectTo = new URL(
        '../reset-password.html',
        import.meta.url
    ).href;

    const { error } =
        await supabase.auth.resetPasswordForEmail(
            email.trim(),
            { redirectTo }
        );

    if (error) throw error;
}

// ==========================================
// ACTUALIZAR CONTRASEÑA
// ==========================================

export async function updatePassword(password) {

    if (password.length < 12) {
        throw new Error(
            'Utiliza al menos 12 caracteres.'
        );
    }

    const { error } =
        await supabase.auth.updateUser({
            password
        });

    if (error) throw error;
}
