# MiExpediente

PWA de Expediente Clinico orientada a tabletas Android/iOS, alineada al flujo de la NOM-004-SSA3-2012 para captura clinica rapida, uso tactil y soporte offline inicial.

## Estado del producto

Producto funcional para arranque de pilotos internos y pruebas de proceso clinico.

Incluye:

- Login con roles (medico, enfermeria, administrativo)
- Dashboard tactil por turno
- Vista de expediente con pestanas deslizables
- Registro de notas (evolucion, urgencias, postoperatoria)
- Validaciones de campos obligatorios por tipo de nota
- Modo offline con cola local en IndexedDB
- Sincronizacion automatica al recuperar conectividad
- Consentimiento con firma tactil y generacion de PDF
- Modulo de autoevaluacion de calidad (Apendice A)
- PWA instalable con manifest y service worker

## Arquitectura

### Frontend

- React + TypeScript + Vite
- React Router para navegacion
- Zustand para sesion global
- Dexie/IndexedDB para almacenamiento offline
- Signature Pad para firma tactil
- jsPDF para documentos de consentimiento

### Backend

- Node.js + Express + TypeScript
- JWT para autenticacion
- Middleware de roles por endpoint
- Validacion con Zod
- Seguridad base con Helmet y CORS
- Auditoria de eventos en memoria

## Estructura del repositorio

- apps/web: cliente PWA
- apps/api: API REST
- package.json: scripts de conveniencia en raiz

## Requisitos

- Node.js 20+
- npm 10+

## Ejecucion local

### 1) Instalar dependencias

```bash
cd apps/api
npm install

cd ../web
npm install
```

### 2) Levantar API

```bash
cd apps/api
npm run dev
```

API por defecto: http://localhost:4000

### 3) Levantar Web

```bash
cd apps/web
npm run dev
```

Web por defecto: http://localhost:5173

## Build de verificacion

```bash
npm --prefix apps/api run build
npm --prefix apps/web run build
```

Ambos builds pasan en el estado actual del repositorio.

## Variables de entorno

### API

- PORT (opcional, default 4000)
- JWT_SECRET (recomendado para entorno no local)

### Web

- VITE_API_URL (opcional, default http://localhost:4000)

## Usuarios demo

- Medico: medico@hospital.local / Demo123!
- Enfermeria: enfermeria@hospital.local / Demo123!
- Administrativo: admin@hospital.local / Demo123!

## Endpoints principales

- GET /health
- POST /auth/login
- GET /patients
- GET /patients/:patientId/record
- GET /patients/:patientId/notes?type=evolucion|urgencias|postoperatoria
- POST /notes
- POST /sync/notes
- GET /audit (solo administrativo)

## Reglas clinicas implementadas

- Banner de recordatorio obligatorio por nota: fecha/hora, nombre y firma
- Validaciones de urgencias (motivo, destino, signos vitales minimos)
- Validacion de evolucion (campo de evolucion requerido)
- Validacion postoperatoria (hallazgos y conteo de gasas)

## Flujo offline

- Si no hay red, las notas se guardan en cola local
- Al volver la conectividad, se dispara sincronizacion automatica
- La UI muestra contadores de pendientes y errores de sincronizacion

## Seguridad actual

- Autenticacion JWT
- Autorizacion por rol
- Cabeceras seguras con Helmet
- Registro de auditoria de eventos clinicos y acceso

## Limitaciones de esta version

- Persistencia backend en memoria (se reinicia al reiniciar API)
- Biometria aun no integrada (pendiente WebAuthn)
- Escaneo real por camara aun no integrado (QR visual disponible)
- Service worker basico (sin estrategias avanzadas de caché por modulo)

## Siguiente fase recomendada para produccion

- Base de datos persistente (PostgreSQL/Firebase)
- Cifrado de datos sensibles en reposo
- Hardening de JWT (refresh token, rotacion, revocacion)
- Bitacora inmutable con trazabilidad ampliada
- Firma avanzada y folios de documento clinico
- Suite de pruebas E2E en viewport de tableta

## Instalacion PWA en tableta

- Android (Chrome): menu > Instalar app
- iPadOS/iOS (Safari): Compartir > Agregar a pantalla de inicio

La app incluye manifest y service worker para experiencia instalable.
