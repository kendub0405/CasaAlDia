
BEGIN;

CREATE FUNCTION public.is_verified()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = auth.uid()
        AND verification_status = 'verificado'
        AND account_status = 'activa'
    );
$$;

CREATE FUNCTION public.has_role(
    p_role public.user_role
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = auth.uid()
        AND role = p_role
        AND account_status = 'activa'
    )
    AND (
        p_role <> 'admin'
        OR public.is_admin()
    );
$$;

REVOKE ALL ON FUNCTION public.is_verified()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
public.has_role(public.user_role)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.is_verified()
TO authenticated;

GRANT EXECUTE ON FUNCTION
public.has_role(public.user_role)
TO authenticated;

COMMIT;
