-- Enable RLS
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consents ENABLE ROW LEVEL SECURITY;

-- Revoke anonymous write access
DO $migration$
BEGIN
    IF to_regrole('anon') IS NOT NULL THEN
        EXECUTE 'REVOKE INSERT, UPDATE, DELETE ON public.news FROM anon';
        EXECUTE 'REVOKE INSERT, UPDATE, DELETE ON public.projects FROM anon';
        EXECUTE 'REVOKE INSERT, UPDATE, DELETE ON public.data_requests FROM anon';
        EXECUTE 'REVOKE INSERT, UPDATE, DELETE ON public.consents FROM anon';

        EXECUTE $policy$
            CREATE POLICY "anon read published news"
            ON public.news
            FOR SELECT
            TO anon
            USING (status = 'published')
        $policy$;

        EXECUTE $policy$
            CREATE POLICY "anon read published projects"
            ON public.projects
            FOR SELECT
            TO anon
            USING (status = 'published')
        $policy$;
    END IF;

    IF to_regrole('authenticated') IS NOT NULL AND to_regprocedure('auth.jwt()') IS NOT NULL THEN
        EXECUTE $policy$
            CREATE POLICY "admin full access news"
            ON public.news
            FOR ALL
            TO authenticated
            USING ((SELECT auth.jwt() ->> 'user_role') = 'admin')
            WITH CHECK ((SELECT auth.jwt() ->> 'user_role') = 'admin')
        $policy$;

        EXECUTE $policy$
            CREATE POLICY "admin full access projects"
            ON public.projects
            FOR ALL
            TO authenticated
            USING ((SELECT auth.jwt() ->> 'user_role') = 'admin')
            WITH CHECK ((SELECT auth.jwt() ->> 'user_role') = 'admin')
        $policy$;

        EXECUTE $policy$
            CREATE POLICY "admin only data_requests"
            ON public.data_requests
            FOR ALL
            TO authenticated
            USING ((SELECT auth.jwt() ->> 'user_role') = 'admin')
            WITH CHECK ((SELECT auth.jwt() ->> 'user_role') = 'admin')
        $policy$;

        EXECUTE $policy$
            CREATE POLICY "admin only consents"
            ON public.consents
            FOR ALL
            TO authenticated
            USING ((SELECT auth.jwt() ->> 'user_role') = 'admin')
            WITH CHECK ((SELECT auth.jwt() ->> 'user_role') = 'admin')
        $policy$;
    END IF;

    IF to_regclass('public._prisma_migrations') IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public._prisma_migrations ENABLE ROW LEVEL SECURITY';

        IF to_regrole('anon') IS NOT NULL THEN
            EXECUTE 'REVOKE INSERT, UPDATE, DELETE ON public._prisma_migrations FROM anon';
        END IF;

        IF to_regrole('authenticated') IS NOT NULL AND to_regprocedure('auth.jwt()') IS NOT NULL THEN
            EXECUTE $policy$
                CREATE POLICY "admin only prisma_migrations"
                ON public._prisma_migrations
                FOR ALL
                TO authenticated
                USING ((SELECT auth.jwt() ->> 'user_role') = 'admin')
                WITH CHECK ((SELECT auth.jwt() ->> 'user_role') = 'admin')
            $policy$;
        END IF;
    END IF;
END
$migration$;
