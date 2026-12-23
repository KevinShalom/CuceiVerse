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
* **Base de Datos & ORM:** PostgreSQL, Prisma ORM
* **Infraestructura y DevOps:** Docker (contenedorización de servicios), Git
* **Herramientas de Desarrollo:** Postman, Visual Studio Code

---

##  Instalación y Ejecución

Al ser una arquitectura modular, cada servicio se instala y se ejecuta de manera independiente desde su respectivo directorio. Asegúrate de tener instalado **Node.js (v18+)**, **Python 3.9+**, **Docker** y una instancia de **PostgreSQL** activa.

---

### 1. CuceiVerse WEB (Core & Frontend)

Este módulo contiene tanto el frontend (React) como el backend principal (NestJS).

#### **Backend (NestJS)**
1. Navega al directorio:
   ```bash
   cd "CuceiVerse WEB/cuceiverse-backend"
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Configura tus variables de entorno creando un archivo `.env` en la raíz de la carpeta basándote en la base de datos que estés utilizando:
   ```env
   DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/cuceiverse?schema=public"
   JWT_SECRET="tu_jwt_secret"
   ```
4. Genera el cliente de Prisma y ejecuta las migraciones de la base de datos:
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```
5. Inicia el servidor en modo desarrollo:
   ```bash
   npm run start:dev
   ```

#### **Asistente local (opcional)**
Para que el asistente responda preguntas abiertas, instala [Ollama](https://ollama.com/download) y descarga los modelos (unos 6.5 GB):
```bash
ollama pull qwen3:8b
ollama pull bge-m3
```
Se recomienda una tarjeta gráfica con 8 GB de VRAM o más. Con menos, usa `ASSISTANT_CHAT_MODEL="qwen3:1.7b"`. Si Ollama no está activo, el asistente sigue funcionando con sus respuestas fijas y las guías. Las opciones están en `.env.example`.

#### **Frontend (React)**
1. Navega al directorio:
   ```bash
   cd "CuceiVerse WEB/cuceiverse-web"
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Ejecuta el servidor de desarrollo local:
   ```bash
   npm run dev
   ```

---

### 2. Horarios API (Microservicio de Scraping)

Este microservicio se encarga de la extracción automatizada de horarios mediante Python.

1. Navega al directorio:
   ```bash
   cd "Horarios API"
   ```
2. Se recomienda crear e inicializar un entorno virtual:
   ```bash
   python -m venv venv
   # En Windows:
   .\venv\Scripts\activate
   # En macOS/Linux:
   source venv/bin/activate
   ```
3. Instala los requerimientos:
   ```bash
   pip install -r requirements.txt
   ```
4. Ejecuta el servicio:
   ```bash
   python main.py
   ```

---

### 3. habbo-avatar-generator (Servicio de Gamificación)

Este servicio está preparado para ser levantado rápidamente mediante contenedores Docker.

1. Navega al directorio:
   ```bash
   cd "habbo-avatar-generator"
   ```
2. Levanta el contenedor de Docker:
   ```bash
   docker compose up --build
   ```
   *Nota: Esto iniciará el generador de avatares en el puerto configurado dentro de Docker.*

