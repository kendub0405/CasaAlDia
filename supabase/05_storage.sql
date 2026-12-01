
BEGIN;

-- ==========================================
-- CASAALDÍA
-- MÓDULO 05: ALMACENAMIENTO
-- ==========================================

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES
(
    'identity-documents',
    'identity-documents',
    false,
    5242880,
    ARRAY[
        'image/jpeg',
        'image/png',
        'application/pdf'
    ]
),
(
    'property-documents',
    'property-documents',
    false,
    10485760,
    ARRAY[
        'image/jpeg',
        'image/png',
        'application/pdf'
    ]
),
(
    'property-images',
    'property-images',
    false,
    5242880,
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp'
    ]
);

-- ==========================================
-- POLÍTICAS DE DOCUMENTOS DE IDENTIDAD
-- ==========================================

CREATE POLICY "Subir documentos personales"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'identity-documents'
    AND (storage.foldername(name))[1]
        = auth.uid()::TEXT
    AND public.is_active()
);

CREATE POLICY "Consultar documentos personales"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'identity-documents'
    AND (
        (
            (storage.foldername(name))[1]
                = auth.uid()::TEXT
            AND public.is_active()
        )
        OR public.is_admin()
    )
);

COMMIT;
