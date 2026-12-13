# SolarCrew-Web

Proyectos de desarrollo de SolarCrew Web:

- `frontend`: React, Vite y TypeScript.
- `backend`: NestJS, Supabase y Prisma ORM 7.
- Cada proyecto administra sus dependencias y lockfile de forma independiente con pnpm.

## Requisitos

- Node.js 22.12 o posterior.
- pnpm 12.21.0 (`corepack enable` puede habilitar pnpm).
- Proyecto de Supabase con acceso a su URL, clave pública y cadenas de conexión de PostgreSQL.

## Instalación

Desde la raíz del repositorio, instala cada proyecto por separado:

```sh
pnpm --dir frontend install
pnpm --dir backend install
cp backend/.env.example backend/.env
```

Completa `backend/.env` con los datos del proyecto Supabase. Mantén las claves privadas solo en el backend; no las pongas en variables `VITE_*`.

## Desarrollo

En dos terminales, inicia cada proyecto:

```sh
pnpm --dir frontend dev
pnpm --dir backend dev
```

El frontend estará disponible en `http://localhost:5173` y el endpoint de salud del backend en `http://localhost:3000/health`.

## Prisma

El backend usa el adaptador `pg` de Prisma 7. Configura `DATABASE_URL` para la conexión de runtime y `DIRECT_URL` para operaciones de Prisma CLI (migraciones y generación). En Supabase, utiliza el pooler para runtime si corresponde y la conexión directa para `DIRECT_URL`.

```sh
pnpm --dir backend db:generate
pnpm --dir backend db:migrate --name init
pnpm --dir backend db:studio
```

Para compilar cada proyecto:

```sh
pnpm --dir frontend build
pnpm --dir backend build
```
