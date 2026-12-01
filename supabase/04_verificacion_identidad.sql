
BEGIN;

-- ==========================================
-- CASAALDÍA
-- MÓDULO 04: VERIFICACIÓN DE IDENTIDAD
-- ==========================================

CREATE TABLE public.identity_verifications (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    legal_name TEXT NOT NULL
        CHECK (
            char_length(trim(legal_name))
            BETWEEN 3 AND 120
        ),

    document_type TEXT NOT NULL
        DEFAULT 'DNI'
        CHECK (
            document_type IN ('DNI', 'PASAPORTE')
        ),

    status public.verification_status
        NOT NULL DEFAULT 'pendiente',

    review_notes TEXT,

    reviewed_by UUID
        REFERENCES public.profiles(id)
        ON DELETE SET NULL,

    submitted_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    reviewed_at TIMESTAMPTZ

);

-- Solo una solicitud abierta por usuario.

CREATE UNIQUE INDEX idx_identity_open_request
ON public.identity_verifications(user_id)
WHERE status IN ('pendiente', 'en_revision');

-- Índices de búsqueda.

CREATE INDEX idx_identity_user
ON public.identity_verifications(user_id);

CREATE INDEX idx_identity_status
ON public.identity_verifications(status);

-- ==========================================
-- DOCUMENTOS DE VERIFICACIÓN
-- ==========================================

CREATE TABLE public.verification_documents (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    verification_id UUID NOT NULL
        REFERENCES public.identity_verifications(id)
        ON DELETE CASCADE,

    document_type TEXT NOT NULL
        CHECK (
            document_type IN (
                'dni_frontal',
                'dni_reverso',
                'selfie',
                'pasaporte',
                'carnet_universitario',
                'documento_adicional'
            )
        ),

    storage_path TEXT NOT NULL UNIQUE,

    uploaded_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    UNIQUE (verification_id, document_type)

);

-- ==========================================
-- ACTIVAR SEGURIDAD RLS
-- ==========================================

ALTER TABLE public.identity_verifications
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.verification_documents
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.identity_verifications
FROM anon, authenticated;

REVOKE ALL ON public.verification_documents
FROM anon, authenticated;

GRANT SELECT ON public.identity_verifications
TO authenticated;

GRANT SELECT ON public.verification_documents
TO authenticated;

-- Consultar solicitudes propias.

CREATE POLICY "Consultar verificacion propia"
ON public.identity_verifications
FOR SELECT
TO authenticated
USING (
    user_id = auth.uid()
    OR public.is_admin()
);

-- Consultar documentos propios.

CREATE POLICY "Consultar documentos propios"
ON public.verification_documents
FOR SELECT
TO authenticated
USING (
    public.is_admin()
    OR EXISTS (
        SELECT 1
        FROM public.identity_verifications v
        WHERE v.id = verification_id
        AND v.user_id = auth.uid()
    )
);

COMMIT;
