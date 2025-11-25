# Guía de Funcionalidades - Project Manager

Este documento describe todas las funcionalidades implementadas en el sistema de gestión de proyectos y tareas.

---

## 📋 Tabla de Contenidos

1. [Autenticación y Usuarios](#1-autenticación-y-usuarios)
2. [Gestión de Proyectos](#2-gestión-de-proyectos)
3. [Gestión de Tareas](#3-gestión-de-tareas)
4. [Dashboard y Estadísticas](#4-dashboard-y-estadísticas)
5. [Panel de Administración](#5-panel-de-administración)
6. [Características Adicionales](#6-características-adicionales)

---

## 1. Autenticación y Usuarios

### 1.1 Registro de Usuarios

**Ruta**: `/register`

**Funcionalidad**:
- Permite crear una nueva cuenta en el sistema
- Campos requeridos:
  - Email (debe ser único y válido)
  - Contraseña (mínimo 6 caracteres)
  - Nombre
  - Apellido
- La contraseña se almacena de forma segura usando bcrypt
- Al registrarse, el usuario recibe un token JWT y es redirigido al dashboard

**Validaciones**:
- Email debe tener formato válido
- Email no puede estar duplicado
- Contraseña debe tener al menos 6 caracteres
- Todos los campos son obligatorios

### 1.2 Inicio de Sesión

**Ruta**: `/login`

**Funcionalidad**:
- Permite a usuarios registrados iniciar sesión
- Campos requeridos:
  - Email
  - Contraseña
- Al iniciar sesión correctamente:
  - Se genera un token JWT válido por 7 días
  - El token se almacena en localStorage
  - El usuario es redirigido al dashboard
- Si las credenciales son incorrectas, se muestra un mensaje de error

**Seguridad**:
- Rate limiting: máximo 50 intentos de login por 15 minutos (desarrollo)
- Los intentos fallidos se cuentan para prevenir ataques de fuerza bruta

### 1.3 Perfil de Usuario

**Funcionalidad**:
- Los usuarios pueden ver su perfil actual
- Endpoint: `GET /api/auth/me`
- Muestra información del usuario autenticado (sin contraseña)
- Accesible desde cualquier página autenticada

### 1.4 Cerrar Sesión

**Funcionalidad**:
- Botón de logout disponible en el navbar
- Al cerrar sesión:
  - Se elimina el token del localStorage
  - Se limpia el estado de autenticación
  - El usuario es redirigido a la página de login

---

## 2. Gestión de Proyectos

### 2.1 Listar Proyectos

**Ruta**: `/projects`

**Funcionalidad**:
- Muestra todos los proyectos donde el usuario es:
  - Dueño (owner)
  - Colaborador
- Vista en grid responsive (1 columna móvil, 2 tablet, 3 desktop)
- Cada tarjeta muestra:
  - Nombre del proyecto
  - Descripción (truncada si es muy larga)
  - Fecha de creación
  - Botón para eliminar (solo si es dueño)

**Características**:
- Cards completamente clickeables (redirigen al detalle)
- Botón de eliminar con confirmación modal
- Diseño responsive

### 2.2 Crear Proyecto

**Funcionalidad**:
- Botón "Nuevo Proyecto" abre un modal
- Campos:
  - Nombre (requerido)
  - Descripción (opcional)
- Al crear:
  - El usuario se convierte automáticamente en owner
  - El proyecto aparece en la lista
  - Se muestra mensaje de éxito

**Validaciones**:
- Nombre es obligatorio
- Nombre no puede estar vacío

### 2.3 Buscar Proyectos

**Funcionalidad**:
- Campo de búsqueda en la parte superior
- Busca por:
  - Nombre del proyecto
  - Descripción del proyecto
- Búsqueda en tiempo real
- Presionar Enter o click en "Buscar" ejecuta la búsqueda
- Si el campo está vacío, muestra todos los proyectos

### 2.4 Ver Detalle de Proyecto

**Ruta**: `/projects/:id`

**Funcionalidad**:
- Vista completa del proyecto con:
  - Información del proyecto (nombre, descripción)
  - Lista de colaboradores
  - Lista de tareas del proyecto
  - Botones de acción (agregar colaborador, crear tarea)

**Acceso**:
- Solo el owner y colaboradores pueden ver el proyecto
- Si no tienes acceso, se muestra un error

### 2.5 Editar Proyecto

**Funcionalidad**:
- Solo el owner puede editar
- Modal de edición con:
  - Nombre (editable)
  - Descripción (editable)
- Al guardar, se actualiza el proyecto
- Validaciones: nombre no puede estar vacío

### 2.6 Eliminar Proyecto

**Funcionalidad**:
- Solo el owner puede eliminar
- Botón de eliminar en la tarjeta del proyecto
- Modal de confirmación antes de eliminar
- Al eliminar:
  - Se eliminan todas las tareas asociadas (CASCADE)
  - Se eliminan todas las relaciones de colaboradores
  - Se muestra mensaje de éxito

**Advertencia**: Esta acción no se puede deshacer

### 2.7 Gestión de Colaboradores

#### 2.7.1 Agregar Colaborador

**Funcionalidad**:
- Solo el owner puede agregar colaboradores
- Modal con lista de usuarios disponibles
- Búsqueda de usuarios por email o nombre
- Al agregar:
  - El usuario se convierte en colaborador
  - Puede ver y trabajar en el proyecto
  - Aparece en la lista de colaboradores

**Validaciones**:
- El usuario debe existir en el sistema
- No se puede agregar al mismo usuario dos veces
- No se puede agregar al owner (ya es colaborador implícito)

#### 2.7.2 Remover Colaborador

**Funcionalidad**:
- Solo el owner puede remover colaboradores
- Botón "Remover" junto a cada colaborador
- Modal de confirmación
- Al remover:
  - El usuario pierde acceso al proyecto
  - Las tareas asignadas a ese usuario permanecen (pero no puede verlas)

#### 2.7.3 Ver Colaboradores

**Funcionalidad**:
- Lista de todos los colaboradores del proyecto
- Muestra:
  - Nombre completo
  - Email
  - Botón para remover (solo owner)
- El owner también aparece en la lista

---

## 3. Gestión de Tareas

### 3.1 Vista de Tareas

**Ruta**: `/tasks`

**Funcionalidad**:
- Muestra todas las tareas del usuario (donde es owner o colaborador)
- Dos modos de visualización:

#### 3.1.1 Vista Kanban

**Características**:
- Tres columnas según estado:
  - **Pendiente** (amarillo)
  - **En Progreso** (azul)
  - **Completada** (verde)
- Drag & Drop:
  - Click y mantener presionado (100ms) para arrastrar
  - Arrastrar tarea a otra columna cambia su estado automáticamente
  - Click rápido abre modal de edición
- Cada tarjeta muestra:
  - Título
  - Proyecto al que pertenece
  - Prioridad (badge de color)
  - Usuario asignado (si tiene)
  - Fecha de vencimiento (si tiene)
  - Botones de editar y eliminar

#### 3.1.2 Vista Lista

**Características**:
- Tabla con todas las tareas
- Columnas:
  - Título
  - Proyecto
  - Estado
  - Prioridad
  - Asignado a
  - Fecha de vencimiento
  - Acciones (editar, eliminar)
- Ordenamiento por columnas
- Filtros aplicables

### 3.2 Crear Tarea

**Funcionalidad**:
- Botón "Nueva Tarea" abre modal
- Campos:
  - **Título** (requerido)
  - **Descripción** (opcional)
  - **Proyecto** (requerido, dropdown)
  - **Estado** (pendiente, en progreso, completada)
  - **Prioridad** (baja, media, alta)
  - **Asignar a** (dropdown con colaboradores del proyecto)
  - **Fecha de vencimiento** (opcional)
- Al crear:
  - La tarea aparece en la lista/Kanban
  - Se asigna al proyecto seleccionado
  - El creador es el usuario actual

**Validaciones**:
- Título es obligatorio
- Proyecto debe existir y el usuario debe tener acceso
- Solo se pueden asignar colaboradores del proyecto (o el owner)

### 3.3 Editar Tarea

**Funcionalidad**:
- Click en la tarea (o botón editar) abre modal
- Mismo formulario que crear, pero pre-llenado
- Se puede modificar:
  - Título
  - Descripción
  - Estado
  - Prioridad
  - Asignación
  - Fecha de vencimiento
- **Nota**: El proyecto no se puede cambiar después de crear

**Permisos**:
- Solo el creador o el owner del proyecto pueden editar

### 3.4 Eliminar Tarea

**Funcionalidad**:
- Botón de eliminar en la tarjeta o lista
- Modal de confirmación
- Al eliminar:
  - La tarea se elimina permanentemente
  - Se muestra mensaje de éxito

**Permisos**:
- Solo el creador o el owner del proyecto pueden eliminar

### 3.5 Cambiar Estado de Tarea

**Funcionalidad**:
- **En Kanban**: Arrastrar la tarea a otra columna
- **En Lista**: Click en botones de estado
- Estados disponibles:
  - Pendiente
  - En Progreso
  - Completada
- El cambio se guarda automáticamente

### 3.6 Asignar Tarea

**Funcionalidad**:
- Dropdown en cada tarjeta de tarea
- Lista de colaboradores del proyecto (incluyendo owner)
- Opción "Sin asignar" para desasignar
- El cambio se guarda automáticamente

**Restricciones**:
- Solo se pueden asignar usuarios que sean colaboradores del proyecto

### 3.7 Filtros y Búsqueda

**Funcionalidad**:
- Panel de filtros expandible
- Filtros disponibles:
  - **Estado**: Pendiente, En Progreso, Completada
  - **Prioridad**: Baja, Media, Alta
  - **Proyecto**: Dropdown con proyectos accesibles
  - **Asignado a**: Dropdown con usuarios (o "Sin asignar")
  - **Búsqueda por texto**: Busca en título y descripción
- Los filtros se pueden combinar
- Botón "Limpiar filtros" para resetear

### 3.8 Ordenamiento

**Funcionalidad**:
- En vista lista, se puede ordenar por:
  - Fecha de creación
  - Fecha de actualización
  - Prioridad
  - Fecha de vencimiento
- Orden ascendente o descendente
- Indicador visual del campo y dirección de ordenamiento

---

## 4. Dashboard y Estadísticas

**Ruta**: `/dashboard`

**Funcionalidad**:
- Vista principal después del login
- Muestra estadísticas del usuario:

### 4.1 Métricas Principales

- **Total de Proyectos como Owner**: Proyectos donde eres dueño
- **Total de Proyectos como Colaborador**: Proyectos donde colaboras
- **Total de Tareas Creadas**: Tareas que has creado
- **Total de Tareas Asignadas**: Tareas asignadas a ti

### 4.2 Tareas por Estado

- Gráfico o lista mostrando:
  - Tareas Pendientes
  - Tareas En Progreso
  - Tareas Completadas

### 4.3 Tareas por Prioridad

- Distribución de tareas según prioridad:
  - Baja
  - Media
  - Alta

**Actualización**:
- Las estadísticas se actualizan en tiempo real
- Se recalculan cada vez que se carga el dashboard

---

## 5. Panel de Administración

**Ruta**: `/users` (solo para administradores)

**Funcionalidad**:
- Panel exclusivo para usuarios con rol `admin`
- Gestión completa de usuarios del sistema

### 5.1 Listar Usuarios

**Funcionalidad**:
- Tabla con todos los usuarios
- Columnas:
  - Nombre completo
  - Email
  - Rol (Usuario/Administrador)
  - Fecha de registro
  - Acciones (Editar, Eliminar)
- Paginación (10 usuarios por página)
- Búsqueda por nombre o email

### 5.2 Crear Usuario

**Funcionalidad**:
- Botón "Crear Usuario" abre modal
- Campos:
  - Email (requerido, único)
  - Contraseña (requerido, mínimo 6 caracteres)
  - Nombre (requerido)
  - Apellido (requerido)
  - Rol (Usuario/Administrador)
- Al crear:
  - El usuario puede iniciar sesión inmediatamente
  - Se muestra mensaje de éxito

### 5.3 Editar Usuario

**Funcionalidad**:
- Click en "Editar" abre modal
- Se puede modificar:
  - Nombre
  - Apellido
  - Rol
- **Nota**: Email y contraseña no se pueden editar desde aquí

### 5.4 Eliminar Usuario

**Funcionalidad**:
- Botón "Eliminar" con confirmación modal
- Al eliminar:
  - Se eliminan todos los proyectos del usuario (si es owner)
  - Se eliminan todas las relaciones de colaboración
  - Se eliminan todas las tareas creadas por el usuario
- **Advertencia**: Esta acción no se puede deshacer

### 5.5 Búsqueda de Usuarios

**Funcionalidad**:
- Campo de búsqueda en tiempo real
- Busca por:
  - Nombre
  - Apellido
  - Email
- Resultados filtrados instantáneamente

---

## 6. Características Adicionales

### 6.1 Diseño Responsive

**Funcionalidad**:
- La aplicación se adapta a diferentes tamaños de pantalla:
  - **Móvil** (< 640px): 1 columna, menú compacto
  - **Tablet** (640px - 1024px): 2 columnas
  - **Desktop** (> 1024px): 3+ columnas, layout completo
- Todos los componentes son responsive
- Navegación adaptativa

### 6.2 Notificaciones

**Funcionalidad**:
- Sistema de notificaciones toast (react-hot-toast)
- Tipos:
  - **Éxito** (verde): Operaciones exitosas
  - **Error** (rojo): Errores y validaciones
  - **Info** (azul): Información general
- Aparecen en la esquina superior derecha
- Se ocultan automáticamente después de 3 segundos

### 6.3 Modales de Confirmación

**Funcionalidad**:
- Reemplazo de `alert()` y `confirm()` del navegador
- Modales personalizados con:
  - Título claro
  - Mensaje descriptivo
  - Botones de acción (Confirmar/Cancelar)
  - Variantes de color según tipo (danger, warning, info)
- Usados para:
  - Eliminar proyectos
  - Eliminar tareas
  - Eliminar usuarios
  - Remover colaboradores

### 6.4 Manejo de Errores

**Funcionalidad**:
- Mensajes de error específicos del backend
- Ejemplos:
  - "Solo el creador puede eliminar el proyecto"
  - "Usuario no encontrado"
  - "El email ya está registrado"
  - "Credenciales inválidas"
- No se muestran mensajes genéricos
- Errores de validación muestran el campo específico

### 6.5 Estados de Carga

**Funcionalidad**:
- Spinners durante carga de datos
- Skeleton loaders en listas
- Botones deshabilitados durante operaciones
- Feedback visual claro del estado de la aplicación

### 6.6 Navegación

**Funcionalidad**:
- Navbar fijo en la parte superior
- Enlaces:
  - Dashboard
  - Proyectos
  - Tareas
  - Usuarios (solo admin)
  - Perfil/Logout
- Indicador visual de página actual
- Breadcrumbs en páginas de detalle

### 6.7 Persistencia de Sesión

**Funcionalidad**:
- Token JWT almacenado en localStorage
- Sesión persiste al recargar la página
- Redirección automática si no está autenticado
- Redirección automática al dashboard si ya está autenticado

### 6.8 Validación de Formularios

**Funcionalidad**:
- Validación en tiempo real
- Mensajes de error debajo de cada campo
- Campos requeridos marcados con asterisco (*)
- Deshabilitación de submit hasta que el formulario sea válido

---

## 🔐 Permisos y Roles

### Roles del Sistema

1. **Usuario (user)**:
   - Puede crear y gestionar sus propios proyectos
   - Puede colaborar en proyectos de otros
   - Puede crear y gestionar tareas
   - Acceso limitado a sus propios datos

2. **Administrador (admin)**:
   - Todos los permisos de usuario
   - Acceso al panel de administración
   - Puede crear, editar y eliminar usuarios
   - Puede ver todos los usuarios del sistema

### Reglas de Permisos

- **Proyectos**:
  - Solo el owner puede editar/eliminar
  - Owner y colaboradores pueden ver
  - Solo el owner puede agregar/remover colaboradores

- **Tareas**:
  - Solo el creador o el owner del proyecto pueden editar/eliminar
  - Owner y colaboradores pueden ver todas las tareas del proyecto
  - Solo se pueden asignar a colaboradores del proyecto

- **Usuarios**:
  - Solo admin puede gestionar usuarios
  - Usuarios normales solo pueden ver/editar su propio perfil

---

## 📱 Flujos de Usuario Principales

### Flujo 1: Crear y Gestionar un Proyecto

1. Login → Dashboard
2. Ir a "Proyectos"
3. Click en "Nuevo Proyecto"
4. Llenar formulario y crear
5. Click en el proyecto para ver detalle
6. Agregar colaboradores
7. Crear tareas
8. Gestionar tareas (editar, cambiar estado, asignar)

### Flujo 2: Trabajar con Tareas (Kanban)

1. Ir a "Tareas"
2. Seleccionar vista Kanban
3. Ver tareas organizadas por estado
4. Arrastrar tarea de "Pendiente" a "En Progreso"
5. Click en tarea para editar detalles
6. Asignar tarea a colaborador
7. Arrastrar a "Completada" cuando termine

### Flujo 3: Administración de Usuarios (Admin)

1. Login como admin
2. Ir a "Usuarios"
3. Ver lista de usuarios
4. Crear nuevo usuario
5. Editar rol de usuario
6. Eliminar usuario (si es necesario)

---

## 🎨 Características de UX/UI

### Colores y Estados

- **Pendiente**: Amarillo (#FEF3C7)
- **En Progreso**: Azul (#DBEAFE)
- **Completada**: Verde (#D1FAE5)
- **Prioridad Baja**: Gris
- **Prioridad Media**: Naranja
- **Prioridad Alta**: Rojo

### Interacciones

- **Hover**: Efectos sutiles en botones y cards
- **Active**: Estados visuales al hacer click
- **Disabled**: Botones deshabilitados claramente marcados
- **Loading**: Spinners y estados de carga

### Accesibilidad

- Navegación por teclado
- Contraste adecuado de colores
- Labels descriptivos
- ARIA labels donde es necesario

---

## 🚀 Mejores Prácticas Implementadas

1. **Seguridad**:
   - Contraseñas hasheadas
   - Tokens JWT con expiración
   - Validación en backend y frontend
   - Rate limiting
   - CORS configurado

2. **Performance**:
   - Paginación en listados
   - Lazy loading de componentes
   - Optimistic updates
   - Queries optimizadas

3. **UX**:
   - Feedback inmediato
   - Confirmaciones para acciones destructivas
   - Mensajes de error claros
   - Estados de carga visibles

4. **Código**:
   - TypeScript para type safety
   - Clean Architecture
   - Separación de responsabilidades
   - Código reutilizable

---

**Última actualización**: 2024

