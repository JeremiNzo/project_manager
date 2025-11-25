# Project Manager - Plataforma de Gestión de Proyectos y Tareas

Plataforma colaborativa para gestionar proyectos y tareas desarrollada con Node.js, Express, TypeScript, React y MySQL.

## 📋 Características

- ✅ Autenticación segura con JWT
- ✅ Gestión completa de proyectos (CRUD)
- ✅ Sistema de colaboradores en proyectos
- ✅ Gestión de tareas con estados y prioridades
- ✅ Filtros y búsqueda avanzada
- ✅ Dashboard con estadísticas
- ✅ API REST documentada con Swagger
- ✅ Interfaz responsive con TailwindCSS

## 🛠️ Stack Tecnológico

### Backend
- Node.js 18+
- Express.js
- TypeScript
- MySQL 8.0
- TypeORM
- JWT
- Swagger/OpenAPI

### Frontend
- React 18
- TypeScript
- Vite
- TailwindCSS
- React Router v6
- Zustand
- Axios

## 📦 Prerrequisitos

- Node.js 18 o superior
- MySQL 8.0 o superior
- npm o yarn
- Docker y Docker Compose (opcional)

## 🚀 Instalación y Configuración Inicial

### Opción 1: Desarrollo Local

#### Backend

```bash
cd backend
npm install
cp .env.example .env
# Editar .env con tus credenciales de MySQL
npm run dev
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

#### Crear Datos de Prueba (Opcional pero Recomendado)

Después de iniciar el backend, ejecuta el seed para crear usuarios y datos de prueba:

```bash
cd backend
npm run seed
```

Esto creará usuarios de prueba que puedes usar para iniciar sesión. Ver sección [Credenciales de Prueba](#-credenciales-de-prueba) para más detalles.

### Opción 2: Docker Compose (Recomendado)

```bash
# Desde la raíz del proyecto
docker-compose up -d
```

Esto iniciará:
- MySQL en el puerto 3306
- Backend en el puerto 3000
- Frontend en el puerto 80 (http://localhost)

**Nota**: La primera vez que ejecutes `docker-compose up -d`, puede tardar unos minutos mientras descarga las imágenes y construye los contenedores.

Para ver los logs:
```bash
docker-compose logs -f
```

Para detener los contenedores:
```bash
docker-compose down
```

Para reconstruir después de cambios:
```bash
docker-compose build
docker-compose up -d
```

#### Crear Datos de Prueba (Opcional pero Recomendado)

Después de que los contenedores estén corriendo, ejecuta el seed para crear usuarios y datos de prueba:

```bash
docker-compose exec backend npm run seed
```

Esto creará usuarios de prueba que puedes usar para iniciar sesión. Ver sección [Credenciales de Prueba](#-credenciales-de-prueba) para más detalles.

## ⚙️ Configuración

### Variables de Entorno (Backend)

Crea un archivo `.env` en la carpeta `backend/` basado en `.env.example`:

```bash
cd backend
cp .env.example .env
```

```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=tu_password
DB_DATABASE=project_manager_db
JWT_SECRET=tu-secret-key-super-segura
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

### Variables de Entorno (Frontend)

Crea un archivo `.env` en la carpeta `frontend/`:

```bash
cd frontend
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:3000
```

## 🏃 Ejecución

### Desarrollo

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

### Producción

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## 🧪 Tests

El proyecto incluye tests unitarios para los servicios del backend usando Jest.

### Ejecutar Tests

```bash
cd backend
npm test
```

### Ver Cobertura

```bash
npm test -- --coverage
```

### Tests Disponibles

- **AuthService**: Tests de registro y login (4 tests)
- **ProjectService**: Tests de CRUD y permisos (5 tests)
- **TaskService**: Tests de creación y actualización (3 tests)
- **UserService**: Tests de perfil (3 tests)
- **StatisticsService**: Tests de cálculo de estadísticas (1 test)

**Total: 16 tests** cubriendo la lógica de negocio principal.

## 📚 Documentación API

Una vez iniciado el backend, la documentación Swagger está disponible en:
- http://localhost:3000/api-docs

## 🗄️ Base de Datos

### Migraciones

Las migraciones se ejecutan automáticamente en desarrollo (`synchronize: true`).

Para producción, usa:
```bash
npm run migration:generate -- -n NombreMigracion
npm run migration:run
```

### Seeds (Datos de Prueba)

Para crear usuarios, proyectos y tareas de prueba, ejecuta el seed:

```bash
cd backend
npm run seed
```

**⚠️ Importante**: El seed eliminará todos los datos existentes y creará nuevos datos de prueba.

#### Usuarios de Prueba Creados

El seed crea 3 usuarios con la contraseña `password123`:

1. **Usuario Normal 1**:
   - Email: `john.doe@example.com`
   - Contraseña: `password123`
   - Nombre: John Doe
   - Rol: Usuario

2. **Usuario Normal 2**:
   - Email: `jane.smith@example.com`
   - Contraseña: `password123`
   - Nombre: Jane Smith
   - Rol: Usuario

3. **Administrador**:
   - Email: `admin@example.com`
   - Contraseña: `password123`
   - Nombre: Admin User
   - Rol: Administrador

#### Datos Creados

- **3 usuarios** (2 usuarios normales + 1 admin)
- **Proyectos de ejemplo** con colaboradores
- **Tareas de ejemplo** con diferentes estados y prioridades
- **Relaciones de colaboración** entre usuarios y proyectos

**Nota**: Puedes usar cualquiera de estos usuarios para iniciar sesión y probar la aplicación.

## 📖 Documentación Adicional

- **[FEATURES.md](./FEATURES.md)**: Guía completa de todas las funcionalidades del sistema
- **[TECHNICAL_DECISIONS.md](./TECHNICAL_DECISIONS.md)**: Decisiones técnicas y arquitectónicas

## 📁 Estructura del Proyecto

```
/
├── backend/
│   ├── src/
│   │   ├── domain/          # Entidades y contratos
│   │   ├── application/     # Servicios y lógica de negocio
│   │   ├── infrastructure/  # Repositorios y DB
│   │   └── presentation/     # Controllers, routes, middlewares
│   ├── tests/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Cliente HTTP
│   │   ├── components/      # Componentes reutilizables
│   │   ├── pages/          # Páginas
│   │   └── store/          # Estado global
│   └── package.json
├── docker-compose.yml
├── TECHNICAL_DECISIONS.md
└── README.md
```

## 🔐 Credenciales de Prueba

### Opción 1: Usar el Seed (Recomendado)

Ejecuta el seed para crear usuarios de prueba automáticamente:

```bash
cd backend
npm run seed
```

Esto creará 3 usuarios (ver sección [Seeds](#seeds-datos-de-prueba) para más detalles).

### Opción 2: Crear Usuario Manualmente

Puedes crear un usuario desde el formulario de registro en la aplicación:
- Ve a `/register`
- Completa el formulario
- Inicia sesión con tus credenciales

### Credenciales del Seed

Si ejecutaste el seed, puedes usar:

- **Usuario**: `john.doe@example.com` / `password123`
- **Usuario**: `jane.smith@example.com` / `password123`
- **Admin**: `admin@example.com` / `password123`

## 🐛 Solución de Problemas

### Error de conexión a MySQL

- Verifica que MySQL esté corriendo
- Revisa las credenciales en `.env`
- Asegúrate de que la base de datos exista

### Error de CORS

- Verifica que `FRONTEND_URL` en el backend coincida con la URL del frontend
- Revisa la configuración de CORS en `app.ts`

## 📝 Scripts Disponibles

### Backend
- `npm run dev` - Desarrollo con nodemon
- `npm run build` - Compilar TypeScript
- `npm start` - Ejecutar producción
- `npm test` - Ejecutar tests
- `npm run seed` - Ejecutar seeds

### Frontend
- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run preview` - Preview del build

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es parte de una prueba técnica.

---

**Desarrollo usando Clean Architecture y mejores prácticas enterprise**

---

## 📦 Preparación para GitHub

Antes de subir el proyecto a GitHub, asegúrate de:

1. **Crear archivos `.env` desde los ejemplos**:
   ```bash
   cd backend && cp .env.example .env
   cd ../frontend && cp .env.example .env
   ```

2. **Verificar que no haya archivos sensibles**:
   - No debe haber archivos `.env` en el repositorio
   - No debe haber `node_modules/` en el repositorio
   - No debe haber `dist/` o `build/` en el repositorio

3. **Ejecutar el seed para datos de prueba**:
   ```bash
   cd backend
   npm run seed
   ```

4. **Verificar que todo compile**:
   ```bash
   # Backend
   cd backend && npm run build
   
   # Frontend
   cd frontend && npm run build
   ```

5. **Revisar el checklist**: Ver `PRE_GITHUB_CHECKLIST.md` para una lista completa.
