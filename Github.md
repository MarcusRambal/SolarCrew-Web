---
## Guía de trabajo con GitHub

### 1. Convención de commits

Cada commit debe llevar un prefijo que indique el tipo de cambio:

- **feat**: Nueva funcionalidad.
- **fix**: Corrección de un error/bug.
- **chore**: Tareas rutinarias, configuración o dependencias sin cambiar lógica de negocio.
- **refactor**: Cambio de código que no añade funciones ni corrige errores.
- **docs**: Cambios solo en documentación.
- **test**: Añadir o corregir pruebas.
- **style**: Formato, espacios, punto y coma (no afecta el comportamiento).
- **perf**: Mejoras de rendimiento.
- **ci / build**: Cambios en pipelines, scripts de compilación o herramientas de build.

Formato: `tipo: descripción corta en presente`  
Ejemplo: `feat: implementar login de administrador con AAL`

---

### 2. Flujo de trabajo por issue

Cada funcionalidad o tarea se trabaja en su propia rama, creada desde `main` actualizado.

**Paso 1: Actualizar tu `main` local**

```bash
git fetch origin
```

**Paso 2: Crear una rama nueva desde `main`**

El nombre de la rama sigue la convención `issue/NombreDelIssue`:

```bash
git switch -c issue/NombreDelIssue origin/main
```

**Paso 3: Trabajar y guardar cambios localmente**

```bash
git add .
git commit -m "tipo: descripción con convención"
```

Puedes hacer tantos commits como necesites mientras trabajas.

**Paso 4: Sincronizar con `main` antes de subir (si `main` cambió mientras trabajabas)**

```bash
git fetch origin
git rebase origin/main
```

Esto reaplica tus commits sobre la versión más reciente de `main`. Si hay conflictos, se resuelven y se continúa con `git rebase --continue`.

**Paso 5: Juntar tus commits en uno solo (squash) antes de pushear**

```bash
git rebase -i HEAD~N
```

Donde `N` es el número de commits que quieres agrupar. En el editor que se abre:
- Deja el primer commit como `pick`.
- Cambia los demás a `squash`.
- Guarda y cierra (`Ctrl + O`, `Enter`, `Ctrl + X` en nano; `:wq` en vim).
- Escribe el mensaje final del commit único y guarda.

**Paso 6: Subir la rama al repositorio remoto**

```bash
git push -u origin issue/NombreDelIssue
```

Si ya habías pusheado antes y reescribiste el historial con el rebase, usa:

```bash
git push --force-with-lease origin issue/NombreDelIssue
```

`--force-with-lease` es más seguro que `--force`: falla si alguien más cambió la rama remota desde tu último fetch.

**Paso 7: Abrir el Pull Request (PR)**

En GitHub, abre un PR de `issue/NombreDelIssue` hacia `main`. El PR debe incluir:
- Título claro (puede seguir la convención de commits).
- Descripción de qué se hizo y qué issue cierra.
- Revisores asignados.

**Paso 8: Revisión y merge**

- Otro miembro del equipo revisa el PR.
- Si hay comentarios, se corrigen en la misma rama (commit + push, o rebase + force-with-lease).
- Cuando está aprobado, se hace merge a `main`.
- Se borra la rama `issue/...` después del merge.

---

### 3. Comandos útiles de Git (resumen)

**Guardar cambios localmente**
```bash
git add .
git commit -m "tipo: descripción con convención"
```

**Subir la rama al remoto**
```bash
git push -u origin issue/NombreDelIssue
```

**Actualizar tu `main` local**
```bash
git fetch origin
```

**Crear una rama nueva desde `main` actualizado**
```bash
git switch -c issue/NombreDelIssue origin/main
```

**Reaplicar tus commits sobre `main` actualizado**
```bash
git rebase origin/main
```

**Juntar commits en uno solo**
```bash
git rebase -i HEAD~N
```
En el editor: primer commit `pick`, los demás `squash`. Guardar y cerrar. Luego escribir el mensaje final.

**Forzar push seguro tras reescribir historial**
```bash
git push --force-with-lease origin issue/NombreDelIssue
```

---

### 4. Reglas del equipo

- **Una rama por issue**, con nombre `issue/NombreDelIssue`.
- **Commits con convención** (`feat:`, `fix:`, etc.).
- **Squash antes de pushear**: cada rama sube un solo commit limpio con la funcionalidad completa.
- **Rebase sobre `origin/main`** antes de pushear, para evitar conflictos en el PR.
- **PR obligatorio** para integrar a `main`; no se hace push directo a `main`.
- **Revisión por al menos un miembro** antes de merge.
- **Borrar la rama** después del merge.
- **No usar `--force`**; usar `--force-with-lease` si es necesario reescribir historial.

---

### 5. Notas y advertencias

- Si trabajas en Windows con CMD, los comandos `git` funcionan igual; solo ten cuidado con el editor que abre `git rebase -i` (puede ser nano, vim o el que tengas configurado). Configura tu editor preferido con `git config --global core.editor "code --wait"` si quieres usar VS Code.
- Antes de hacer `git rebase -i HEAD~N`, verifica cuántos commits tienes con `git log --oneline` para elegir bien `N`.
- Si el rebase interactivo se complica, puedes abortar con `git rebase --abort` y volver al estado anterior.
- Si un PR ya fue mergeado, no sigas pusheando a esa rama; crea una nueva para el siguiente issue.
---
