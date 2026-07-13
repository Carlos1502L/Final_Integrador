# StockLink - Sistema de Inventario y E-Commerce

Sistema full-stack para gestion de inventario y tienda en linea. Backend en Spring Boot con PostgreSQL, frontend en React con Tailwind CSS. Autenticacion JWT con control de roles (ADMIN, OPERADOR, CLIENTE). Integracion con la API de RENIEC para validacion de identidad por DNI.

---

## Stack Tecnologico

| Capa | Tecnologia |
|------|-----------|
| Backend | Java 17, Spring Boot 3.5, Spring Security, Spring Data JPA |
| Base de datos | PostgreSQL 16 |
| Autenticacion | JWT (jjwt 0.12.6), BCrypt |
| Frontend | React 19, React Router 7, Vite 8 |
| Estilos | Tailwind CSS 4 |
| Graficos | Recharts |
| PDF | jsPDF + jspdf-autotable |

---

## Backend

### Estructura de Paquetes

```
com.example.scurity
├── config/           Seguridad, JWT filter, CORS, auditoria, logging
├── controller/       Auth, Product, Category, Order, User
├── service/          Logica de negocio (interfaces + implementacion)
├── repository/       Repositorios Spring Data JPA
├── entity/           User, Product, Category, Order, OrderItem, Shipping
├── dto/              DTOs de request y response
├── mapper/           Mapeo manual de entidades a DTOs
└── exception/        Manejador global de excepciones + excepciones custom
```

### Entidades Principales

**User** — `id (UUID)`, `dni (8 caracteres, unico)`, `firstName`, `firstLastName`, `secondLastName`, `name`, `email (unico)`, `password (BCrypt)`, `role (ADMIN | OPERADOR | CLIENTE)`, `createdAt`, `updatedAt`

**Product** — `id`, `name (unico, 100 caracteres)`, `description`, `price`, `purchasePrice`, `stock`, `image (base64)`, `categories (ManyToMany)`, `createdAt`, `updatedAt`

**Category** — `id`, `name (unico, 50 caracteres)`, `description`, `createdAt`, `updatedAt`

**Order** — `id`, `orderNumber (10 caracteres alfanumericos random)`, `user (ManyToOne)`, `total`, `status`, `notes`, `items (OneToMany)`, `createdAt`, `updatedAt`

**OrderItem** — `id`, `order (ManyToOne)`, `product (ManyToOne)`, `quantity`, `unitPrice`, `purchasePrice`, `subtotal`

**Shipping** — `id`, `order (OneToOne)`, `address`, `recipientName`, `status`, `updatedBy`, `createdAt`, `updatedAt`

### Maquina de Estados de Orden

```
ORDEN_RECIBIDA ──► EN_CAMINO ──► RECIBIDO
       │                │
       └──► CANCELADO ◄─┘
```

Al cancelar se restaura el stock de productos. El estado de envio se sincroniza con el estado de la orden.

### Endpoints API

#### Auth — `/api/v1/auth`

| Metodo | Ruta | Acceso | Descripcion |
|--------|------|--------|-------------|
| POST | `/register/client` | Publico | Registrar CLIENTE (valida DNI via RENIEC) |
| POST | `/register/operator` | ADMIN | Registrar OPERADOR |
| POST | `/register/admin` | Publico | Registrar primer ADMIN (solo si no existe ninguno) |
| POST | `/login` | Publico | Login, devuelve JWT |

#### Products — `/api/v1/products`

| Metodo | Ruta | Acceso | Descripcion |
|--------|------|--------|-------------|
| GET | `/` | Autenticados | Listar todos los productos |
| GET | `/{id}` | Autenticados | Obtener producto por ID |
| POST | `/` | ADMIN, OPERADOR | Crear producto |
| PUT | `/{id}` | ADMIN, OPERADOR | Actualizar producto |
| DELETE | `/{id}` | ADMIN | Eliminar producto |

#### Categories — `/api/v1/categories`

| Metodo | Ruta | Acceso | Descripcion |
|--------|------|--------|-------------|
| GET | `/` | Autenticados | Listar todas las categorias |
| POST | `/` | ADMIN, OPERADOR | Crear categoria |
| PUT | `/{id}` | ADMIN, OPERADOR | Actualizar categoria |
| DELETE | `/{id}` | ADMIN | Eliminar categoria |

#### Orders — `/api/v1/orders`

| Metodo | Ruta | Acceso | Descripcion |
|--------|------|--------|-------------|
| GET | `/` | ADMIN, OPERADOR | Listar todas las ordenes |
| POST | `/` | Todos los roles | Crear orden (descuenta stock, crea envio) |
| GET | `/{orderNumber}` | Autenticados | Obtener orden (CLIENTE solo ve las suyas) |
| GET | `/by-dni/{dni}` | Todos los roles | Obtener ordenes por DNI |
| PUT | `/{id}/status` | ADMIN, OPERADOR | Actualizar estado (valida transiciones) |

#### Users — `/api/v1/users`

| Metodo | Ruta | Acceso | Descripcion |
|--------|------|--------|-------------|
| GET | `/` | ADMIN | Listar todos los usuarios |
| PUT | `/{id}/role` | ADMIN | Actualizar rol de usuario |

### Manejo de Excepciones Globales

| Excepcion | HTTP |
|-----------|------|
| Error de validacion | 400 |
| Entidad no encontrada | 404 |
| Recurso duplicado | 409 |
| Transicion invalida | 400 |
| Error API RENIEC | 502 |
| Acceso denegado | 403 |
| Credenciales incorrectas | 401 |
| Error general | 500 |

---

## Frontend

### Archivos Principales

- **`main.jsx`** — Punto de entrada. Envuelve toda la app en `BrowserRouter`, `AuthProvider` y `App`.
- **`App.jsx`** — Define todas las rutas de la aplicacion con sus protecciones de autenticacion y roles.
- **`theme.js`** — Tokens de diseno centralizados: colores, gradientes, clases de inputs y botones reutilizables.
- **`index.css`** — Importa Tailwind y define animaciones personalizadas.
- **`api/axiosInstance.js`** — Instancia de Axios con interceptor que adjunta el token JWT automaticamente y redirige a login en 401.
- **`api/endpoints.js`** — Todas las funciones de llamada a la API agrupadas por recurso.
- **`context/AuthContext.jsx`** — Estado de autenticacion global: login, logout, registro, y helpers de roles.
- **`hooks/useFetch.js`** — Hook generico para fetch de datos con loading, error y refetch.
- **`hooks/useForm.js`** — Hook generico para manejo de formularios con submit, saving y error.
- **`utils/constants.js`** — Constantes: roles, estados de orden, labels y colores.

### Rutas

| Ruta | Pagina | Acceso |
|------|--------|--------|
| `/login` | Login | Publico |
| `/register` | Registro | Publico |
| `/products` | Productos | Cualquier autenticado |
| `/products/new` | Formulario Producto | ADMIN, OPERADOR |
| `/products/:id/edit` | Formulario Producto | ADMIN, OPERADOR |
| `/categories` | Categorias | ADMIN, OPERADOR |
| `/orders` | Ordenes | Cualquier autenticado |
| `/orders/:orderNumber` | Detalle Orden | Cualquier autenticado |
| `/dashboard` | Dashboard | ADMIN |
| `/users` | Usuarios | ADMIN |

---

### Paginas y Componentes

#### Login (`pages/Login/Login.jsx`)

Pantalla dividida en dos mitades. lado izquierdo: panel gradiente con el logo de StockLink. Lado derecho: formulario con campos de email y password. Usa el hook `useForm` para manejar el estado del formulario. Al hacer login exitoso, guarda el usuario en el contexto global y redirige a `/products`.

#### Register (`pages/Register/Register.jsx`)

Mismo diseno dividido que Login. El formulario solicita DNI (8 digitos), email y password. Al registrarse, el backend consulta la API de RENIEC para obtener el nombre real del usuario. Redirige a `/login` despues del registro exitoso.

#### Products (`pages/Products/Products.jsx`)

Muestra una cuadricula responsiva de tarjetas de productos. Tiene una barra de busqueda por nombre y un dropdown de filtro por categoria. Al hacer clic en una tarjeta se abre el `ProductDetailModal` con la imagen, precio, stock y descripcion. Los clientes ven un boton "Comprar" que abre el modal de creacion de orden. Admin/Operador ven un boton "Editar" que lleva al formulario de edicion.

**Componentes:**
- `ProductCard.jsx` — Tarjeta individual con imagen (o placeholder gradiente), nombre, precio y boton de ver detalle.
- `ProductDetailModal.jsx` — Modal con layout side-by-side en desktop y stacking en movil. Muestra imagen, categorias, descripcion, precio, stock, y botones de accion.

#### ProductForm (`pages/ProductForm/ProductForm.jsx`)

Formulario para crear o editar productos. Campos: nombre, categorias (selector multi-opcion), descripcion, imagen (upload con preview en base64), precio de compra, precio de venta y stock. En modo edicion carga los datos existentes. Incluye un modal de confirmacion para eliminar el producto.

**Componentes:**
- `CategoryMultiSelect.jsx` — Selector de multiples categorias con checkboxes estilizados.
- `ImageUpload.jsx` — Input de archivo con preview de imagen y boton de eliminar.

#### Categories (`pages/Categories/Categories.jsx`)

Cuadricula de tarjetas de categorias. Cada tarjeta muestra la primera letra como avatar, nombre y descripcion. Tiene botones de editar y eliminar. El boton "Nueva Categoria" abre un modal con el formulario.

**Componentes:**
- `CategoryCard.jsx` — Tarjeta individual con avatar gradiente, nombre, descripcion y acciones.
- `CategoryForm.jsx` — Modal con formulario de nombre y descripcion para crear/editar.
- `CategoryDeleteConfirm.jsx` — Modal de confirmacion antes de eliminar.

#### Orders (`pages/Orders/Orders.jsx`)

Muestra una tabla en desktop o lista de tarjetas en movil. Admin/Operador ven todas las ordenes y pueden buscar por DNI. El CLIENTE solo ve sus propias ordenes (se buscan automaticamente por su DNI).

**Componentes:**
- `OrderTable.jsx` — Tabla responsiva con columnas: numero de orden, cliente/productos, total, estado, fecha y boton de accion. En movil se muestra como tarjetas apiladas.

#### OrderDetail (`pages/OrderDetail/OrderDetail.jsx`)

Vista completa de una orden: estado con badge de color, total, cliente, fecha, notas, direccion de envio y lista de productos con cantidades y subtotales. Admin/Operador pueden cambiar el estado de la orden usando un dropdown que respeta la maquina de estados.

#### CreateOrder (`pages/CreateOrder/CreateOrder.jsx`)

Modal de dos columnas. Lado izquierdo: lista de productos buscables con boton para agregar a la orden. Lado derecho: resumen con controles de cantidad, campos de direccion de envio, nombre del destinatario, notas, total y boton "Crear Orden".

**Componentes:**
- `ProductSelector.jsx` — Lista de productos con buscador y boton para agregar.
- `OrderSummary.jsx` — Resumen de items seleccionados, controles +/-, formulario de envio y boton de confirmar.

#### Dashboard (`pages/Dashboard/Dashboard.jsx`)

Solo accesible para ADMIN. Muestra tarjetas KPI (productos, stock total, ordenes, ventas totales, ganancia real). Graficos con Recharts: barras (ordenes por estado), pie (distribucion de estados), lineas (ventas mensuales). Boton "Exportar PDF" que genera un reporte de varias paginas con jsPDF.

**Componentes:**
- `DashboardKpis.jsx` — Cuadricula responsiva de tarjetas KPI con icono y valor.
- `DashboardCharts.jsx` — Contenedor de los tres graficos usando Recharts (BarChart, PieChart, LineChart).
- `StockLinkReport.jsx` — Componente de reporte en tabla HTML para vista previa antes de exportar.

#### Users (`pages/Users/Users.jsx`)

Solo accesible para ADMIN. Tabla en desktop o tarjetas en movil con todos los usuarios. Cada usuario muestra nombre, email, DNI y un dropdown para cambiar su rol. Los cambios se aplican inmediatamente al API.

---

### Componentes Compartidos

| Componente | Descripcion |
|-----------|-------------|
| `Navbar.jsx` | Barra superior con gradiente. Menu hamburguesa en movil, logo, badge de rol, nombre de usuario y boton de salir. |
| `Sidebar.jsx` | Navegacion lateral fija en desktop, drawer deslizante en movil. Links: Productos, Categorias, Nuevo Producto, Ordenes, Dashboard, Usuarios. |
| `ProtectedRoute.jsx` | Guard de autenticacion. Redirige a login si no esta autenticado, o a productos si no tiene el rol requerido. |
| `ErrorBoundary.jsx` | Componente de clase que captura errores de renderizado y muestra UI de error con boton de reintentar. |
| `LoadingSpinner.jsx` | Spinner animado con texto de carga centrado. |
| `StatusBadge.jsx` | Badge de color con label segun el estado de la orden. |

---

## Como Ejecutar

### Prerequisitos

- Java 17 o superior
- Node.js 18 o superior
- PostgreSQL 16

### Backend

```bash
cd Backend-Commerce-main

# Crear base de datos
psql -U postgres -c "CREATE DATABASE \"security-db\";"

# Ejecutar
./mvnw spring-boot:run
# API en http://localhost:8080
```

### Frontend

```bash
cd Frontend

npm install
npm run dev
# App en http://localhost:5173
# Vite proyecta /api a localhost:8080
```

### Registrar Primer Admin

```bash
POST /api/v1/auth/register/admin
{ "email": "admin@gmail.com", "password": "admin", "dni": "71477640" }
```

Solo funciona cuando no existe ningun usuario ADMIN en la base de datos.

---

## Arquitectura

- Backend en capas: Controller → Service Interface → Service Impl → Repository → Entity
- Maquina de estados en ordenes con restauracion de stock al cancelar
- Integracion RENIEC para obtener nombres reales por DNI
- JWT sin sesiones HTTP, control de roles por endpoint
- Frontend mobile-first con sidebar desktop y drawer movil
- Tema centralizado en `theme.js` para mantener consistencia visual
- Hooks reutilizables (`useFetch`, `useForm`) para reducir boilerplate
- Exportacion PDF con reportes multi-pagina y estilos personalizados
