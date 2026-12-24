# CuceiVerse 

<p align="center">
  <img src="docs/screenshots/mapa.png" alt="Mapa interactivo del campus en CuceiVerse" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/NestJS-E0234E?style=flat&logo=nestjs&logoColor=white" alt="NestJS">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Prisma-2D3748?style=flat&logo=prisma&logoColor=white" alt="Prisma">
  <img src="https://img.shields.io/badge/PixiJS-E72264?style=flat&logo=pixiv&logoColor=white" alt="PixiJS">
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white" alt="Docker">
</p>

**CuceiVerse** es una plataforma estudiantil Full-Stack distribuida diseñada para modernizar, unificar y centralizar los servicios académicos, administrativos y de navegación física del centro universitario **CUCEI**. 

La plataforma integra navegación espacial en 2D interactiva acelerada por hardware, integración asíncrona con sistemas escolares heredados, y funcionalidades dinámicas gamificadas para mejorar la experiencia diaria de la comunidad universitaria.

---

##  Arquitectura del Proyecto

El repositorio está estructurado como un sistema distribuido y modular que consta de tres componentes principales:

1. **`CuceiVerse WEB` (Frontend & Backend Core):**
   * **Frontend:** Desarrollado con **React**, **TypeScript** y **PixiJS (WebGL)** para el mapa interactivo del campus 2D.
   * **Backend:** Construido sobre **NestJS** con **Prisma ORM** y **PostgreSQL**, gestionando las APIs modulares, inyección de dependencias y autenticación con proxy JWT.

2. **`Horarios API` (Web Scraping & Data Extraction):**
   * Microservicio en **Python** encargado de extraer de forma automática y estructurada la información de horarios, profesores y materias directamente desde los sistemas legacy de la universidad.

3. **`habbo-avatar-generator` (Servicio de Gamificación):**
   * Microservicio independiente alojado en contenedores **Docker** enfocado en generar dinámicamente avatares personalizables para los estudiantes de la plataforma.

---

##  Funcionalidades Clave

* **Navegación del Campus 2D interactiva:** Renderizado de mapa dinámico en tiempo real utilizando **PixiJS** con soporte de WebGL. Cuenta con un buscador de rutas optimizado mediante el algoritmo de búsqueda heurística **A* (Pathfinding)** para guiar a los alumnos entre edificios y aulas del centro universitario.
* **Integración Legacy y Caché Inteligente:** Proxy de autenticación segura vía **JWT** con un sistema de caching avanzado (*Session Snapshot Caching*) que reduce la carga repetitiva de datos en los servidores universitarios.
* **Extracción Automatizada de Horarios:** Consumo e importación automática de horarios académicos mediante scripts inteligentes de **Web Scraping** en Python.
* **Gamificación y Personalización:** Creación y almacenamiento de avatares interactivos para los perfiles estudiantiles.
* **Asistente virtual 100 % local:** Chat integrado que traza rutas, consulta horario, materias y promedio, explica trámites y responde preguntas abiertas sobre la plataforma con un modelo que corre en la propia computadora, sin proveedores externos de IA.
* **Oferta académica y trámites:** Buscador de materias, profesores y NRC, y guía de trámites escolares con costos, tiempos de respuesta y requisitos.
* **Perfil RPG:** Panel gamificado con el avance de carrera, créditos y desempeño académico del estudiante.

---

## Capturas de pantalla

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/login.png" alt="Inicio de sesión"><br><sub><b>Inicio de sesión</b> con código y NIP de SIIAU</sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/mapa.png" alt="Mapa del campus"><br><sub><b>Mapa isométrico</b> con ruta trazada por A*</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/perfil.png" alt="Perfil RPG y asistente"><br><sub><b>Perfil RPG</b> y asistente virtual</sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/avatar.png" alt="Editor de avatar"><br><sub><b>Editor de avatar</b> personalizable</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/oferta-academica.png" alt="Oferta académica"><br><sub><b>Oferta académica</b> con búsqueda de materias</sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/tramites.png" alt="Guía de trámites"><br><sub><b>Guía de trámites</b> escolares</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/tramite-detalle.png" alt="Detalle de trámite"><br><sub><b>Detalle de trámite</b> con requisitos y pasos</sub></td>
    <td width="50%"></td>
  </tr>
</table>

---

##  Tecnologías y Herramientas Utilizadas

* **Lenguajes:** TypeScript, JavaScript, Python, C++
* **Frontend:** React, Tailwind CSS, PixiJS (WebGL Rendering engine)
* **Backend:** NestJS, Node.js, Express
* **Asistente:** node-nlp, Ollama (Qwen3 y BGE-M3)
* **Base de Datos & ORM:** PostgreSQL, Prisma ORM
* **Infraestructura y DevOps:** Docker (contenedorización de servicios), Git
* **Herramientas de Desarrollo:** Postman, Visual Studio Code

---

##  Instalación local

| Servicio | Carpeta | Puerto |
|---|---|---|
| Frontend (React) | `CuceiVerse WEB/cuceiverse-web` | 5173 |
| Backend (NestJS) | `CuceiVerse WEB/cuceiverse-backend` | 3001 |
| Avatares, web (Next.js) | `habbo-avatar-generator/web` | 3000 |
| Avatares, imager | `habbo-avatar-generator/imager` | 3030 |
| Horarios API (FastAPI) | `CuceiVerse WEB/cuceiverse-backend/horarios-api` | 8020 |
| Ollama (opcional) | se instala aparte | 11434 |

### Requisitos

* **Node.js 20.19 o superior** y **PostgreSQL 15 o superior**
* **Docker** para el generador de avatares (también se puede correr sin Docker)
* **Python 3.9+ y Google Chrome**, solo para volver a descargar la oferta académica desde SIIAU
* **Ollama**, solo para que el asistente responda preguntas abiertas

```bash
git clone https://github.com/KevinShalom/CuceiVerse.git
cd CuceiVerse
```

### 1. Backend

1. Crea una base de datos vacía en PostgreSQL, por ejemplo `cuceiverse`.
2. Copia `.env.example` como `.env` y edita al menos estas dos variables:
   ```bash
   cd "CuceiVerse WEB/cuceiverse-backend"
   cp .env.example .env
   ```
   ```env
   DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/cuceiverse?schema=public"
   JWT_SECRET="un-texto-largo-y-aleatorio"
   ```
3. Instala, crea las tablas y carga el mapa del campus:
   ```bash
   npm install
   npx prisma generate
   npm run db:migrate:deploy
   npm run db:seed
   ```
4. Inicia el servidor:
   ```bash
   npm run start:dev
   ```
5. Comprueba que responde en `http://localhost:3001/health`. Debe decir `"db":"connected"`.

**Horarios API:** el backend la inicia solo si encuentra Python. Instala sus dependencias una vez:
```bash
pip install -r horarios-api/requirements.txt
```

### 2. Generador de avatares

Con Docker:
```bash
cd habbo-avatar-generator
docker compose up --build
```
La primera vez descarga cerca de 1 GB de recursos y puede tardar varios minutos.

<details>
<summary>Sin Docker (Windows)</summary>

En PowerShell, dentro de `habbo-avatar-generator`:
```powershell
powershell -ExecutionPolicy Bypass -File .\init_native.ps1
Copy-Item imager\.env.example imager\.env
Copy-Item web\.env.example web\.env.local
```
Después inicia cada parte en su propia terminal:
```powershell
cd imager
npm start
```
```powershell
cd web
npm install
npm run dev
```
</details>

### 3. Frontend

```bash
cd "CuceiVerse WEB/cuceiverse-web"
cp .env.example .env
npm install
npm run dev
```
Abre `http://localhost:5173`. Se entra con el código y NIP de SIIAU. En desarrollo también existe el usuario de prueba `admin` / `admin123`.

### 4. Asistente local (opcional)

Instala [Ollama](https://ollama.com/download) y descarga los modelos (unos 6.5 GB):
```bash
ollama pull qwen3:8b
ollama pull bge-m3
```
Se recomienda una tarjeta gráfica con 8 GB de VRAM o más. Con menos, descarga `qwen3:1.7b` y pon `ASSISTANT_CHAT_MODEL="qwen3:1.7b"` en el `.env` del backend. No uses `qwen3:4b`: contesta con su razonamiento en lugar de la respuesta.

Sin Ollama el asistente sigue funcionando: rutas, horario, promedio, materias, trámites y las guías de la plataforma no dependen del modelo.

---

##  Despliegue en producción

Son tres servicios y una base de datos. Despliégalos en este orden, porque el frontend necesita las direcciones de los otros dos.

### 1. Base de datos

Cualquier PostgreSQL administrado que acepte **conexiones SSL**, porque el backend las exige cuando `NODE_ENV=production`. Si la dirección principal usa un *pooler*, pon la conexión directa en `DIRECT_URL` para las migraciones.

### 2. Backend

**Con Docker**, usando `CuceiVerse WEB/cuceiverse-backend` como carpeta raíz. El `Dockerfile` aplica las migraciones y carga los datos del campus cada vez que arranca, sin sobrescribir un mapa ya editado.

**Sin Docker:**
```bash
npm ci
npm run build
npm run db:migrate:deploy
npm run db:seed
npm run start:prod
```
`DATABASE_URL` debe existir también al compilar.

| Variable | Valor en producción |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Conexión a PostgreSQL |
| `DIRECT_URL` | Conexión directa, solo si usas *pooler* |
| `JWT_SECRET` | Texto largo y aleatorio, distinto al de desarrollo |
| `AUTH_TEST_ADMIN_ENABLED` | `false` |
| `SIIAU_MODE` | `real` |
| `SIIAU_DEBUG_FLOW` | `false` |
| `PORT` | El que asigne el proveedor |
| `ASSISTANT_LLM_ENABLED` | `false` si el servidor no tiene Ollama |
| `OLLAMA_URL` | Dirección de Ollama, si corre en otra máquina |
| `HORARIOS_API_URL` | Dirección de Horarios API, si corre aparte |
| `TRUST_PROXY` | Solo si los límites por IP no distinguen a los usuarios. Por defecto confía en proxies de red privada |

Para generar `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

La imagen de Docker no incluye Python ni Chrome, así que el botón que vuelve a descargar la oferta desde SIIAU necesita Horarios API en otro servidor. Lo demás funciona sin ella: la página de Oferta, el Horario y las búsquedas del asistente usan la última oferta guardada en `horarios-api/horarios_cache.json`.

Al empezar cada calendario, descarga la oferta nueva con ese botón. La página avisa cuando la que muestra ya no es la actual.

#### Seguridad de acceso

* Las cuentas solo se crean al entrar con un código y NIP válidos de SIIAU.
* Tras 10 NIP incorrectos, ese código queda bloqueado 15 minutos en esa red. Las entradas correctas no cuentan.
* El asistente acepta 20 mensajes por minuto por alumno.
* Los contadores viven en memoria: se reinician con el servidor y no se comparten entre varias instancias.
* Si tu servidor estuvo en línea con una versión anterior, cambia `JWT_SECRET` al actualizar. Así se cierran las sesiones creadas con el registro abierto que tenía antes.

### 3. Generador de avatares

Usa `habbo-avatar-generator` como carpeta raíz y `Dockerfile.monolith` como Dockerfile. Junta los recursos, el imager y la web en un solo contenedor que escucha en el puerto 3000. No necesita variables.

### 4. Frontend

Preparado para **Vercel**, con `CuceiVerse WEB/cuceiverse-web` como carpeta raíz:

1. Define `VITE_API_BASE_URL` con la dirección pública del backend, sin `/` al final. Se fija al compilar: si cambia, hay que volver a desplegar.
2. En `vercel.json`, cambia el destino de `/habbo-api/(.*)` por la dirección de tu generador de avatares, conservando `/api/$1`.

En otro proveedor: compila con `npm run build`, publica la carpeta `dist`, redirige `/habbo-api/*` a `/api/*` del generador y manda las demás rutas a `index.html`.

### Antes de publicar

- [ ] `AUTH_TEST_ADMIN_ENABLED` está en `false` y `admin` / `admin123` no permite entrar
- [ ] `JWT_SECRET` no es el valor de ejemplo
- [ ] `POST https://tu-backend/auth/register` responde 404
- [ ] `https://tu-backend/health` responde `"db":"connected"`
- [ ] `https://tu-frontend/habbo-api/settypes` responde con las categorías de ropa
- [ ] El mapa carga los edificios y el avatar camina en las cuatro direcciones
- [ ] El asistente contesta "¿cómo cierro sesión?"

---

##  Pruebas

```bash
cd "CuceiVerse WEB/cuceiverse-backend"
npm test
```

##  Problemas comunes

| Síntoma | Solución |
|---|---|
| `Missing DATABASE_URL` | Falta el `.env` del backend o la variable en el proveedor |
| El mapa sale vacío | Falta ejecutar `npm run db:seed` |
| `The server does not support SSL connections` | La base no acepta SSL. En local usa `NODE_ENV=development` |
| El avatar no aparece | Revisa que el generador esté activo en el puerto 3000 |
| El avatar conserva ropa incompleta de antes | Recompila el imager (`npm run build`) y reinícialo |
| El asistente solo da respuestas fijas | Ollama está apagado o falta descargar `qwen3:8b` y `bge-m3` |
| La oferta académica no se actualiza | Horarios API necesita Python, sus dependencias y Google Chrome |

---

##  Créditos

El generador de avatares se basa en [nitro-imager](https://github.com/billsonnn/nitro-imager) y usa los recursos de [nitro-assets](https://github.com/sphynxkitten/nitro-assets). Los recursos gráficos de Habbo pertenecen a sus dueños. CuceiVerse es un proyecto académico sin fines de lucro.
