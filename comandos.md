## Inicio diario

Desde la raíz del proyecto:

```bash
cd /home/azusa/Projects/SolarCrew-Web
docker info
```

### Backend y Supabase

```bash
cd backend
pnpm install
pnpm supabase:start
pnpm supabase:status
pnpm db:deploy:local
pnpm db:generate:local
pnpm dev:local
```

Detener o reiniciar Supabase:

```bash
pnpm supabase:stop
pnpm supabase:start
```

### Frontend

En otra terminal:

```bash
cd /home/azusa/Projects/SolarCrew-Web/frontend
pnpm install
pnpm dev
```

## Comandos frecuentes

### Backend

```bash
cd backend

pnpm dev                 # modo desarrollo local
pnpm build               # compilar local
pnpm start:local         # ejecutar compilación local
pnpm db:studio           # abrir Prisma Studio
pnpm db:status:local     # estado de migraciones
pnpm db:migrate:local    # crear una nueva migración
pnpm db:deploy:local     # aplicar migraciones existentes
pnpm db:reset:local      # borrar y reconstruir la base local
```

### Frontend

```bash
cd frontend

pnpm dev
pnpm build
pnpm preview
```

### Docker

```bash
docker compose up -d
docker compose ps
docker compose logs -f
docker compose down
docker compose restart
```

## Puertos

| Servicio | Puerto | URL |
|---|---:|---|
| Frontend Vite | `5173` | http://localhost:5173 |
| Backend NestJS | `3000` | http://localhost:3000 |
| Health del backend | `3000` | http://localhost:3000/health |
| Supabase API/Kong | `54321` | http://127.0.0.1:54321 |
| Base de datos PostgreSQL | `54322` | `127.0.0.1:54322` |
| Supabase Studio | `54323` | http://127.0.0.1:54323 |
| Prisma Studio | `5555` | http://localhost:5555 |
| Portainer HTTPS | `9443` | https://127.0.0.1:9443 |

Para obtener los puertos efectivos de Supabase, usa:

```bash
cd backend
pnpm supabase:status
```

La instancia de Portainer se inicia con:

```bash
docker compose up -d portainer
```