# SolarCrew-Web

Proyectos de desarrollo de SolarCrew Web:

- `frontend`: React, Vite y TypeScript.
- `backend`: NestJS, Supabase y Prisma ORM 7.
- Cada proyecto administra sus dependencias y lockfile de forma independiente con pnpm.

## Requisitos

- Node.js 22.12 o posterior.
- pnpm 12.21.0 (`corepack enable` puede habilitar pnpm).
- Docker y Supabase CLI para ejecutar Supabase localmente.

---

## 1. Clonar e instalar dependencias

```bash
git clone https://github.com/MarcusRambal/SolarCrew-Web.git 
cd backend
pnpm install
```

Esto instala NestJS, Prisma, Supabase CLI y el resto de dependencias.

---

## 2. Crear el `.env.local`

```bash
cp .env.local.example .env.local
```

---

## 3. Arrancar Supabase local

```bash
pnpm supabase:start
```

La primera vez descarga imágenes Docker y tarda. Cuando termine, verás la tabla de servicios (Studio, Mailpit, APIs, Database, Keys).

---

## 4. Obtener credenciales y verificar

```bash
pnpm supabase:status
```

Copia de ahí:
- `Project URL` → `SUPABASE_URL`
- `Publishable` → `SUPABASE_ANON_KEY`
- `Secret` → `SUPABASE_SERVICE_ROLE_KEY`
- `Database URL` → `DATABASE_URL` y `DIRECT_URL`

Pégalas en `.env.local` 

---

## 5. Aplicar migraciones de Prisma

```bash
pnpm db:deploy:local
```


---

## 6. Generar el cliente de Prisma

```bash
pnpm db:generate:local
```

Genera el cliente tipado en `generated/prisma` (según tu `schema.prisma`). A veces `db:deploy:local` ya lo genera, pero conviene ejecutarlo explícitamente para asegurar.

---

## 7. Arrancar NestJS en modo desarrollo

```bash
pnpm dev:local
```

Esto genera el cliente Prisma con `.env.local` y arranca NestJS en modo watch. La API queda escuchando (normalmente en `http://localhost:3000`).

---

## 8. (Opcional) Verificar que todo funciona

```bash
# Ver tablas en Prisma Studio
pnpm db:studio

# Ver estado de migraciones
pnpm db:status:local

# Ver logs de Supabase (si algo falla)
pnpm supabase:status
```

---

## Notas importantes

**1. El orden importa.** `supabase:start` antes de `db:deploy:local`, porque Prisma necesita la base de datos local corriendo. `db:deploy:local` antes de `dev:local`, porque NestJS necesita las tablas.

**2. `db:deploy:local` vs `db:migrate:local`.** Al clonar, usa `deploy` (aplica migraciones existentes). `migrate` (con `dev`) es para cuando tú modificas `schema.prisma` y quieres crear una nueva migración. No uses `migrate` al clonar porque intentaría crear migraciones nuevas a partir de diferencias que no existen.

**3. Si algo falla con Docker.** `supabase:start` requiere Docker corriendo. Si no lo tienes, falla con un error de conexión. Verifica con `docker info`.

**4. Si `supabase:start` dice que ya hay un proyecto corriendo.** Puedes usar `pnpm supabase:stop` y luego `pnpm supabase:start`, o `pnpm supabase:status` para ver qué está corriendo.