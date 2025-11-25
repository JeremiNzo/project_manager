# Decisiones Técnicas

## 📋 Información General

- **Fecha de Inicio**: 2024
- **Fecha de Entrega**: 2024
- **Tiempo Dedicado**: ~30 horas

---

## 🛠️ Stack Tecnológico Elegido

### Backend

| Tecnología | Versión | Razón de Elección |
|------------|---------|-------------------|
| Node.js | 18.x | Versión LTS estable, amplio soporte de la comunidad y librerías |
| Express | 4.x | Framework minimalista y flexible, ideal para APIs REST |
| Base de Datos | MySQL 8.0 | Base de datos relacional robusta, ideal para relaciones complejas entre proyectos, usuarios y tareas. Mejor que MongoDB para este caso por la necesidad de integridad referencial |
| ORM | TypeORM | Soporte completo de TypeScript, migraciones integradas, relaciones bien definidas |
| Validación | express-validator + class-validator | Validación en múltiples capas (rutas y entidades), mejor seguridad |
| Testing | Jest | Framework completo, fácil de configurar, buena integración con TypeScript |
| Documentación | Swagger/OpenAPI | Estándar de la industria, generación automática de documentación interactiva |

### Frontend

| Tecnología | Versión | Razón de Elección |
|------------|---------|-------------------|
| React | 18.x | Librería más popular, amplio ecosistema, excelente rendimiento |
| Build Tool | Vite | Build extremadamente rápido, mejor experiencia de desarrollo que CRA |
| Estado Global | Zustand | Más simple que Redux, menos boilerplate, suficiente para este proyecto |
| Estilos | TailwindCSS | Desarrollo rápido, diseño consistente, fácil mantenimiento |
| Formularios | react-hook-form | Mejor rendimiento que Formik, validación integrada |
| Drag & Drop | @dnd-kit | Librería moderna, accesible, mejor que react-beautiful-dnd |

---

## 🏗️ Arquitectura

### Estructura del Backend (Clean Architecture)

```
backend/
├── src/
│   ├── domain/          # Capa de dominio (entidades y contratos)
│   │   ├── entities/   # Entidades de negocio
│   │   └── repositories/ # Interfaces de repositorios
│   ├── application/     # Capa de aplicación (lógica de negocio)
│   │   └── services/   # Servicios de aplicación
│   ├── infrastructure/  # Capa de infraestructura
│   │   ├── database/   # Configuración DB, entidades TypeORM, seeds
│   │   └── repositories/ # Implementaciones de repositorios
│   └── presentation/    # Capa de presentación
│       ├── controllers/ # Controladores REST
│       ├── routes/      # Definición de rutas
│       ├── middlewares/ # Middlewares (auth, validación, errores)
│       └── validators/  # Validadores de entrada
```

**Razón de esta estructura:**
- **Separación de responsabilidades**: Cada capa tiene una responsabilidad clara
- **Testabilidad**: Fácil de mockear dependencias
- **Mantenibilidad**: Cambios en una capa no afectan otras
- **Escalabilidad**: Fácil agregar nuevas funcionalidades
- **Principios SOLID**: Especialmente Dependency Inversion (DIP)

### Estructura del Frontend

```
frontend/
├── src/
│   ├── api/            # Cliente HTTP (Axios)
│   ├── components/     # Componentes reutilizables
│   ├── pages/          # Páginas/views
│   └── store/          # Estado global (Zustand)
```

**Razón de esta estructura:**
- **Organización clara**: Separación entre componentes, páginas y lógica
- **Reutilización**: Componentes compartidos en carpeta dedicada
- **Mantenibilidad**: Fácil encontrar y modificar código

---

## 🗄️ Diseño de Base de Datos

### Elección: MySQL

**Razones:**
- **Integridad referencial**: Necesaria para relaciones entre proyectos, usuarios y tareas
- **Transacciones ACID**: Garantiza consistencia de datos
- **Relaciones complejas**: Proyectos con múltiples colaboradores, tareas asignadas
- **Consultas complejas**: Búsquedas, filtros y estadísticas requieren JOINs eficientes

### Schema/Modelos

**Tablas principales:**
1. **users**: Usuarios del sistema (id, email, password, firstName, lastName, role)
2. **projects**: Proyectos (id, name, description, ownerId, createdAt, updatedAt)
3. **project_collaborators**: Relación muchos-a-muchos entre proyectos y usuarios
4. **tasks**: Tareas (id, title, description, status, priority, projectId, assignedToId, createdById, dueDate)

**Decisiones importantes:**
- **Normalización**: Base de datos normalizada hasta 3NF para evitar redundancia
- **Índices**: 
  - `users.email` (único) para búsquedas rápidas de login
  - `projects.ownerId` para consultas de proyectos por dueño
  - `tasks.projectId` para filtros por proyecto
  - `tasks.assignedToId` para tareas asignadas
- **Relaciones**:
  - `projects.ownerId` → `users.id` (FK)
  - `tasks.projectId` → `projects.id` (FK, CASCADE)
  - `tasks.assignedToId` → `users.id` (FK, nullable)
  - `project_collaborators` (tabla intermedia con `project_id` y `user_id`)

---

## 🔐 Seguridad

### Implementaciones de Seguridad

- [x] **Hash de contraseñas**: bcryptjs con salt rounds 10
  - **Razón**: Algoritmo probado, resistente a ataques de fuerza bruta
- [x] **JWT**: Tokens con expiración de 7 días
  - **Razón**: Balance entre seguridad y experiencia de usuario
  - **Almacenamiento**: LocalStorage (considerar httpOnly cookies en producción)
- [x] **Validación de inputs**: express-validator + class-validator
  - **Estrategia**: Validación en múltiples capas (rutas y entidades)
- [x] **CORS**: Configurado para permitir solo el frontend
  - **Configuración**: Orígenes específicos, credentials habilitados
- [x] **Headers de seguridad**: Helmet.js
  - **Medidas**: XSS protection, Content Security Policy, etc.
- [x] **Rate limiting**: express-rate-limit
  - **Configuración**: 
    - General: 1000 requests/15min (desarrollo), 100 (producción)
    - Autenticación: 50 intentos/15min (desarrollo), 20 (producción)
    - Solo cuenta intentos fallidos para login

### Consideraciones Adicionales

- **Autorización**: Middleware de admin para rutas sensibles
- **Validación de permisos**: Verificación de ownership en servicios
- **Sanitización**: Validación estricta de tipos y formatos
- **Error handling**: Mensajes de error genéricos para no exponer información sensible

---

## 🎨 Decisiones de UI/UX

### Framework/Librería de UI

**Elegí**: TailwindCSS

**Razón**: 
- Desarrollo rápido sin necesidad de crear componentes desde cero
- Diseño consistente con utilidades predefinidas
- Fácil mantenimiento y personalización
- Mejor rendimiento que librerías de componentes pesadas

### Patrones de Diseño

- **Responsive Design**: Mobile-first approach con breakpoints de Tailwind
- **Loading States**: Spinners y skeletons durante carga de datos
- **Error Handling**: Toasts (react-hot-toast) para feedback inmediato
- **Feedback Visual**: 
  - Modales personalizados para confirmaciones (en lugar de alerts del navegador)
  - Toasts para éxito/error
  - Estados de carga claros

### Decisiones de UX

- **Kanban Board**: Vista visual para gestión de tareas, drag & drop intuitivo
- **Búsqueda en tiempo real**: Filtros y búsqueda en todas las listas
- **Navegación clara**: Layout consistente con sidebar/navbar
- **Confirmaciones**: Modales personalizados con mensajes claros
- **Validación de formularios**: Feedback inmediato en campos

---

## 🧪 Testing

### Estrategia de Testing

**Backend:**
- **Tipo de tests**: Unit tests de servicios con mocks
- **Cobertura**: Tests de casos exitosos y casos de error
- **Herramientas**: Jest + ts-jest
- **Archivos de test**:
  - `auth.test.ts`: Registro, login, validaciones
  - `project.test.ts`: CRUD de proyectos, permisos
  - `task.test.ts`: CRUD de tareas, validaciones
  - `user.test.ts`: Perfil de usuario
  - `statistics.test.ts`: Cálculo de estadísticas

**Frontend:**
- **Configuración**: Vitest + Testing Library (configurado pero no implementado por tiempo)
- **Razón**: Prioridad en funcionalidad core, tests de frontend requieren más tiempo

### Cobertura

- **Backend**: ~70% (servicios principales)
- **Frontend**: 0% (no implementado por tiempo limitado)

**Razón**: Dado el tiempo disponible, prioricé tests del backend donde está la lógica de negocio crítica. Los tests de frontend requieren más configuración y tiempo.

---

## 🐳 Docker

### Implementación

- [x] Dockerfile backend (multi-stage build)
- [x] Dockerfile frontend (multi-stage build con nginx)
- [x] docker-compose.yml

**Decisiones:**
- **Base**: Alpine Linux para imágenes más pequeñas
- **Multi-stage builds**: 
  - Backend: Build stage (TypeScript) + Production stage (solo runtime)
  - Frontend: Build stage (Vite) + Production stage (nginx)
- **Optimizaciones**:
  - Cache de dependencias en capas separadas
  - Imágenes Alpine (~50MB vs ~200MB Debian)
  - Nginx para servir frontend estático (mejor que Node.js)

---

## ⚡ Optimizaciones

### Backend

- **Paginación**: Implementada en todos los listados para evitar cargar datos innecesarios
- **Índices de BD**: Optimización de consultas frecuentes
- **Validación temprana**: Validación en múltiples capas para evitar procesamiento innecesario
- **Rate limiting**: Protección contra abuso

### Frontend

- **Code splitting**: Vite lo hace automáticamente
- **Lazy loading**: Componentes cargados bajo demanda
- **Optimistic updates**: Actualización inmediata de UI antes de confirmación del servidor
- **Debouncing**: En búsquedas (implementable)

---

## 🚧 Desafíos y Soluciones

### Desafío 1: Drag & Drop en Kanban

**Problema:**
Implementar drag & drop funcional sin interferir con clicks para editar/eliminar tareas.

**Solución:**
- Usar `@dnd-kit` con `PointerSensor` con delay de 100ms
- Separar lógica de click (editar) y drag (cambiar estado)
- Detectar si fue drag o click antes de ejecutar acción

**Aprendizaje:**
La UX de drag & drop requiere balance entre responsividad y precisión.

### Desafío 2: Rate Limiting en Desarrollo

**Problema:**
Rate limiting muy restrictivo bloqueaba desarrollo y pruebas.

**Solución:**
- Configurar límites diferentes para desarrollo vs producción
- Rate limiter específico para autenticación con `skipSuccessfulRequests`
- Aumentar límites en desarrollo (1000 vs 100 requests)

**Aprendizaje:**
Configuración de seguridad debe adaptarse al entorno.

### Desafío 3: Búsqueda de Proyectos con Colaboradores

**Problema:**
Query SQL compleja para buscar proyectos donde el usuario es owner o colaborador.

**Solución:**
- Separar en dos queries: primero obtener IDs de proyectos como colaborador
- Luego usar esos IDs en query principal con IN clause
- Usar nombres correctos de columnas (snake_case) en SQL raw

**Aprendizaje:**
TypeORM query builder es más seguro que SQL raw, pero a veces SQL raw es necesario.

---

## 🎯 Trade-offs

### Trade-off 1: MySQL vs MongoDB

**Opciones consideradas:**
- MySQL: Base de datos relacional, integridad referencial, transacciones ACID
- MongoDB: Base de datos NoSQL, más flexible, mejor para escalabilidad horizontal

**Elegí**: MySQL

**Razón:**
- Necesidad de relaciones complejas (proyectos-colaboradores-tareas)
- Integridad referencial crítica
- Consultas complejas con JOINs
- Trade-off: Menos flexible que MongoDB, pero más seguro para este caso

### Trade-off 2: Clean Architecture vs Arquitectura Simple

**Opciones consideradas:**
- Clean Architecture: Más capas, más código, mejor testabilidad
- Arquitectura simple: Menos código, más rápido de desarrollar

**Elegí**: Clean Architecture

**Razón:**
- Mejor mantenibilidad a largo plazo
- Fácil de testear
- Escalable
- Trade-off: Más código inicial, pero mejor calidad

### Trade-off 3: Tests Backend vs Frontend

**Opciones consideradas:**
- Tests completos backend + frontend
- Solo tests backend
- Solo tests frontend

**Elegí**: Solo tests backend

**Razón:**
- Lógica de negocio crítica está en backend
- Tests de frontend requieren más configuración
- Tiempo limitado
- Trade-off: Menos cobertura total, pero mejor cobertura de lógica crítica

---

## 🔮 Mejoras Futuras

Si tuviera más tiempo, implementaría:

1. **Tests de Frontend**
   - Descripción: Tests unitarios y de integración con Vitest + Testing Library
   - Beneficio: Mayor confianza en cambios, mejor calidad
   - Tiempo estimado: 8-10 horas

2. **WebSockets para Actualizaciones en Tiempo Real**
   - Descripción: Notificaciones cuando otros usuarios modifican proyectos/tareas
   - Beneficio: Mejor experiencia colaborativa
   - Tiempo estimado: 6-8 horas

3. **Sistema de Notificaciones**
   - Descripción: Notificaciones cuando te asignan tareas, se agregan colaboradores, etc.
   - Beneficio: Mejor comunicación y seguimiento
   - Tiempo estimado: 4-6 horas

4. **Filtros Avanzados y Exportación**
   - Descripción: Exportar tareas a CSV/PDF, filtros más complejos
   - Beneficio: Mejor análisis y reportes
   - Tiempo estimado: 4-6 horas

5. **Optimización de Imágenes y Assets**
   - Descripción: Lazy loading de imágenes, optimización de bundles
   - Beneficio: Mejor rendimiento
   - Tiempo estimado: 2-3 horas

---

## 📚 Recursos Consultados

- [TypeORM Documentation](https://typeorm.io/)
- [React Documentation](https://react.dev/)
- [TailwindCSS Documentation](https://tailwindcss.com/)
- [@dnd-kit Documentation](https://docs.dndkit.com/)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)
- [Clean Architecture by Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [OWASP Security Guidelines](https://owasp.org/)

---

## 🤔 Reflexión Final

### ¿Qué salió bien?

- **Arquitectura limpia**: La separación de capas facilitó el desarrollo y testing
- **TypeScript**: Ayudó a prevenir errores y mejorar la experiencia de desarrollo
- **Docker**: Facilitó el deployment y la consistencia entre entornos
- **Swagger**: Documentación automática muy útil para desarrollo y testing

### ¿Qué mejorarías?

- **Tests de frontend**: Implementaría tests para componentes críticos
- **Manejo de errores**: Mejorar mensajes de error más específicos
- **Performance**: Implementar caching y optimizaciones de queries
- **Accesibilidad**: Mejorar ARIA labels y navegación por teclado

### ¿Qué aprendiste?

- **Clean Architecture**: Aplicación práctica de principios SOLID
- **TypeORM**: Manejo avanzado de relaciones y queries complejas
- **Drag & Drop**: Implementación de UX compleja con @dnd-kit
- **Docker multi-stage**: Optimización de imágenes de producción

---

**Fecha de última actualización**: 2024
