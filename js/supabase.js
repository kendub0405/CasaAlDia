
import { createClient } from
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL =
    'https://uhzyhdhzzykeofbrichr.supabase.co';

const SUPABASE_PUBLISHABLE_KEY =
    'sb_publishable_7yv7Zn6ppR2iMjcRGqBk-Q_jU9LkyFb';

// Inicializar cliente de Supabase
export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
        }
    }
);
