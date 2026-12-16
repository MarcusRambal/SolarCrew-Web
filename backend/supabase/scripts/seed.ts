// supabase/scripts/seed.ts
import { createClient } from '@supabase/supabase-js';
import { PrismaClient } from '../../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const supabaseUrl = process.env.SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SECRET_KEY!;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el entorno');
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const ADMIN_EMAIL = 'hola@solarcrew.com';
const ADMIN_PASSWORD = 'AdminPassword123!';

async function seed() {
  console.log('1. Creando/buscando usuario Admin en auth.users...');

  const { data: existing, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    throw new Error(`Error listando usuarios: ${listError.message}`);
  }

  const existingUser = existing.users.find(
    (u) => u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
  );

  let userId: string;

  if (existingUser) {
    userId = existingUser.id;
    console.log(`   Usuario ya existe: ${userId}`);
  } else {
    const { data, error } = await supabase.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
    });

    if (error || !data.user) {
      throw new Error(`Error creando usuario: ${error?.message}`);
    }

    userId = data.user.id;
    console.log(`   Usuario creado: ${userId}`);
  }

  console.log('2. Creando tabla user_roles si no existe...');

  await prisma.$executeRaw`
    create table if not exists public.user_roles (
      user_id uuid not null references auth.users(id) on delete cascade,
      role text not null,
      primary key (user_id)
    )
  `;

  await prisma.$executeRaw`alter table public.user_roles enable row level security`;
  await prisma.$executeRaw`revoke all on public.user_roles from anon, authenticated`;

  console.log('3. Creando política RLS de user_roles...');

  await prisma.$executeRaw`
    do $$
    begin
      if not exists (
        select 1 from pg_policies
        where schemaname = 'public'
          and tablename = 'user_roles'
          and policyname = 'admin full access user_roles'
      ) then
        create policy "admin full access user_roles"
        on public.user_roles for all to authenticated
        using ((select auth.jwt() ->> 'user_role') = 'admin');
      end if;
    end
    $$;
  `;

  console.log('4. Insertando email del Admin en admin_emails...');

  await prisma.adminEmail.upsert({
    where: { email: ADMIN_EMAIL },
    update: {},
    create: { email: ADMIN_EMAIL },
  });

  console.log('5. Insertando rol admin en user_roles...');

  await prisma.$executeRaw`
    insert into public.user_roles (user_id, role)
    values (${userId}::uuid, 'admin')
    on conflict (user_id) do update set role = 'admin'
  `;

  console.log('6. Creando función custom_access_token_hook...');

  await prisma.$executeRaw`
    create or replace function public.custom_access_token_hook(event jsonb)
    returns jsonb
    language plpgsql
    security definer
    set search_path = ''
    as $$
    declare
      claims jsonb;
      user_role text;
    begin
      claims := event->'claims';

      select role into user_role
        from public.user_roles
        where user_id = (event->>'user_id')::uuid;

      if user_role is not null then
        claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
      end if;

      return jsonb_build_object('claims', claims);
    end;
    $$;
  `;

  console.log('7. Otorgando permisos al hook...');

  await prisma.$executeRaw`grant usage on schema public to supabase_auth_admin`;
  await prisma.$executeRaw`grant execute on function public.custom_access_token_hook to supabase_auth_admin`;
  await prisma.$executeRaw`grant select on table public.user_roles to supabase_auth_admin`;
  await prisma.$executeRaw`revoke execute on function public.custom_access_token_hook from authenticated, anon, public`;

  await prisma.$disconnect();
  console.log('Seed completado ✅');
  console.log(`   Admin: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
}

seed().catch((e) => {
  console.error('Error en seed:', e);
  prisma.$disconnect();
  process.exit(1);
});