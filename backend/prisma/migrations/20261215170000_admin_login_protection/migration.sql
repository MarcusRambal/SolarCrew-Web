CREATE TABLE "public"."admin_emails" (
    "email" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_emails_pkey" PRIMARY KEY ("email")
);

CREATE TABLE "public"."password_failed_verification_attempts" (
    "email" TEXT NOT NULL,
    "failed_attempts" INTEGER NOT NULL DEFAULT 0,
    "last_failed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_failed_verification_attempts_pkey" PRIMARY KEY ("email")
);

ALTER TABLE "public"."admin_emails" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."password_failed_verification_attempts" ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE "public"."admin_emails" FROM PUBLIC;
REVOKE ALL PRIVILEGES ON TABLE "public"."password_failed_verification_attempts" FROM PUBLIC;

DO $migration$
BEGIN
    IF to_regrole('anon') IS NOT NULL THEN
        EXECUTE 'REVOKE ALL PRIVILEGES ON TABLE public.admin_emails FROM anon';
        EXECUTE 'REVOKE ALL PRIVILEGES ON TABLE public.password_failed_verification_attempts FROM anon';
    END IF;

    IF to_regrole('authenticated') IS NOT NULL THEN
        EXECUTE 'REVOKE ALL PRIVILEGES ON TABLE public.admin_emails FROM authenticated';
        EXECUTE 'REVOKE ALL PRIVILEGES ON TABLE public.password_failed_verification_attempts FROM authenticated';
    END IF;

    IF to_regrole('service_role') IS NOT NULL THEN
        EXECUTE 'REVOKE ALL PRIVILEGES ON TABLE public.admin_emails FROM service_role';
        EXECUTE 'REVOKE ALL PRIVILEGES ON TABLE public.password_failed_verification_attempts FROM service_role';
    END IF;
END
$migration$;
