# Documentación del Proyecto: Security Baseline

## 1. Descripción General

Este proyecto es un **backend REST API** desarrollado con **Spring Boot 3 + Spring Security + JWT** que implementa un sistema de gestión de productos y órdenes de compra con autenticación basada en tokens JWT y control de acceso por roles.

La aplicación cuenta con:

- **Autenticación JWT stateless** (sin sesiones en servidor)
- **3 roles de usuario**: `ADMIN`, `OPERADOR`, `CLIENTE`
- **CRUD completo de productos** con validaciones
- **Gestión de órdenes de compra** con items, cálculo de subtotales y totales
- **Máquina de estados** para seguimiento de órdenes (`ORDEN_RECIBIDA` → `EN_CAMINO` → `RECIBIDO` / `CANCELADO`)
- **Gestión de envíos** asociados a cada orden
- **Integración con API externa RENIEC** para consulta de DNI (válida datos reales al registrar usuarios)
- **Manejo global de excepciones** con respuestas estructuradas en español
- **Logging de peticiones** con tiempo de respuesta

---

## 2. Justificación

Se realizo este proyecto en lugar del proyecto Rapido Courier, debido a que el docente menciono que podiamos hacer un proyecto aparte que no sea util, por lo qie se realizo en proyecto de una Tienda o Commerce, ya que lo necesitabamos terminar para un trabajo pendiende de un curso de la universidad, donde aprovechamos los conocimientos adquiridos en este curso sobre Spring Security, JWT, y buenas prácticas de desarrollo backend para completar y mejorar el proyecto base, agregando funcionalidades adicionales como:

- Sistema de roles (ADMIN, OPERADOR, CLIENTE)
- Gestión completa de órdenes de compra
- Integración con la API de RENIEC para validar DNI reales
- Control de stock y validaciones de estado de órdenes
- Documentación completa de endpoints

---

## 3. Tecnologías Utilizadas

| Tecnología | Versión |
|---|---|
| Java | 17 |
| Spring Boot | 3.5.13 |
| Spring Security | 6.x |
| Spring Data JPA | 3.x |
| PostgreSQL | - |
| JWT (jjwt) | 0.12.6 |
| Lombok | Última |
| Maven | - |

---

## 4. Rutas de la API

### 4.1 Autenticación (`/api/v1/auth`)

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/api/v1/auth/register/client` | **Público** | Registra un nuevo usuario con rol CLIENTE |
| `POST` | `/api/v1/auth/register/operator` | **ADMIN** | Registra un nuevo operador |
| `POST` | `/api/v1/auth/register/admin` | **Público*** | Registra el primer admin (solo el primero) |
| `POST` | `/api/v1/auth/login` | **Público** | Inicia sesión y devuelve un JWT |

> \* El registro del primer admin es público; una vez existe un ADMIN, solo otro ADMIN puede crear nuevos admins.

### 4.2 Productos (`/api/v1/products`)

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/v1/products` | **Autenticado** | Lista todos los productos |
| `GET` | `/api/v1/products/{id}` | **Autenticado** | Obtiene un producto por ID |
| `POST` | `/api/v1/products` | **ADMIN u OPERADOR** | Crea un nuevo producto |
| `PUT` | `/api/v1/products/{id}` | **ADMIN u OPERADOR** | Actualiza un producto existente |
| `DELETE` | `/api/v1/products/{id}` | **ADMIN** | Elimina un producto |

### 4.3 Órdenes (`/api/v1/orders`)

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/api/v1/orders` | **ADMIN u OPERADOR** | Crea una nueva orden de compra |
| `GET` | `/api/v1/orders/{orderNumber}` | **Autenticado** | Busca orden por número de orden |
| `GET` | `/api/v1/orders/by-dni/{dni}` | **ADMIN u OPERADOR** | Lista órdenes por DNI del cliente |
| `PUT` | `/api/v1/orders/{id}/status` | **ADMIN u OPERADOR** | Actualiza el estado de una orden |

---

## 5. Estructuras JSON para Postman

### 5.1 Auth - Login

**Request:**
```json
POST /api/v1/auth/login
{
    "email": "admin@email.com",
    "password": "123456"
}
```

**Response:**
```json
{
    "success": true,
    "data": {
        "token": "eyJhbGciOiJIUzI1NiJ9...",
        "email": "admin@email.com",
        "dni": "00000001",
        "firstName": "...",
        "firstLastName": "...",
        "secondLastName": "...",
        "name": "...",
        "role": "ADMIN"
    }
}
```

### 5.2 Auth - Register Cliente

```json
POST /api/v1/auth/register/client
{
    "email": "cliente@email.com",
    "password": "123456",
    "dni": "12345678"
}
```

### 5.3 Productos - Crear

```json
POST /api/v1/products
Authorization: Bearer <token_admin_o_operador>
{
    "name": "Laptop Gamer",
    "description": "Laptop de alta gama",
    "price": 4999.99,
    "stock": 10
}
```

### 5.4 Productos - Actualizar

```json
PUT /api/v1/products/1
Authorization: Bearer <token_admin_o_operador>
{
    "name": "Laptop Gamer Pro",
    "description": "Laptop actualizada",
    "price": 5999.99,
    "stock": 15
}
```

### 5.5 Órdenes - Crear

```json
POST /api/v1/orders
Authorization: Bearer <token_admin_o_operador>
{
    "userId": "uuid-del-cliente",
    "items": [
        { "productId": 1, "quantity": 2 },
        { "productId": 3, "quantity": 1 }
    ],
    "shippingAddress": "Av. Principal 123, Lima",
    "recipientName": "Juan Pérez",
    "notes": "Dejar en recepción"
}
```

### 5.6 Órdenes - Actualizar Estado

```json
PUT /api/v1/orders/1/status
Authorization: Bearer <token_admin_o_operador>
{
    "status": "EN_CAMINO"
}
```

> Estados válidos: `ORDEN_RECIBIDA`, `EN_CAMINO`, `RECIBIDO`, `CANCELADO`

---

## 6. Diagrama de Estados de Órdenes

```
ORDEN_RECIBIDA ──→ EN_CAMINO ──→ RECIBIDO
       │                │
       └──→ CANCELADO   └──→ CANCELADO
```

- `ORDEN_RECIBIDA` → puede ir a `EN_CAMINO` o `CANCELADO`
- `EN_CAMINO` → puede ir a `RECIBIDO` o `CANCELADO`
- `RECIBIDO` → estado terminal (no puede cambiar)
- `CANCELADO` → estado terminal (no puede cambiar)

---

## 7. Modelo de Datos (Entidades)

```
User (users)
├── id: UUID (PK)
├── dni: String(8) [UNIQUE]
├── firstName, firstLastName, secondLastName, name
├── email: String [UNIQUE]
├── password: String (BCrypt)
├── role: Enum(ADMIN, OPERADOR, CLIENTE)
├── createdAt, updatedAt

Product (products)
├── id: Long (PK)
├── name: String(100) [UNIQUE]
├── description: String(500)
├── price: BigDecimal(10,2)
├── stock: Integer
├── createdAt, updatedAt

Order (orders)
├── id: Long (PK)
├── orderNumber: String(20) [UNIQUE]
├── user: FK → User
├── total: BigDecimal(10,2)
├── status: Enum(ORDEN_RECIBIDA, EN_CAMINO, RECIBIDO, CANCELADO)
├── notes: String(500)
├── items: List<OrderItem>
├── createdAt, updatedAt

OrderItem (order_items)
├── id: Long (PK)
├── order: FK → Order
├── product: FK → Product
├── quantity: Integer
├── unitPrice: BigDecimal(10,2)
├── subtotal: BigDecimal(10,2)

Shipping (shippings)
├── id: Long (PK)
├── order: FK → Order (OneToOne)
├── address: String(500)
├── recipientName: String(100)
├── status: Enum(OrderStatus)
├── updatedBy: String(100)
├── createdAt, updatedAt
```

---

## 8. Violación de Integridad al Eliminar un Producto

### ¿Qué significa?

Cuando se intenta eliminar un producto que está asociado a una o más órdenes de compra (a través de la tabla `order_items`), la base de datos **rechaza la eliminación** porque existen registros en `order_items` que tienen una **clave foránea** (`product_id`) que apunta a ese producto.

### ¿Por qué ocurre?

La relación entre `Product` y `OrderItem` está definida como:

```java
// En OrderItem.java
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "product_id", nullable = false)
private Product product;
```

Esto crea una **restricción de clave foránea** a nivel de base de datos: no se puede eliminar un producto si hay items de órdenes que lo referencian, para evitar **huérfanos** (datos que apuntan a registros que ya no existen).

### ¿Qué respuesta obtiene el usuario?

```json
{
    "timestamp": "2026-06-14T12:00:00",
    "status": 409,
    "error": "Violación de integridad de datos",
    "path": "/api/v1/products/1"
}
```

Código HTTP: `409 Conflict`

### Posibles soluciones

| Solución | Descripción |
|---|---|
| **Borrado lógico** | Agregar un campo `active = true/false` al producto y ocultarlo en lugar de eliminarlo físicamente |
| **Validación previa** | Antes de eliminar, verificar si el producto tiene órdenes asociadas y devolver un mensaje claro |
| **Eliminación en cascada** | NO recomendado para este caso, porque eliminaría órdenes enteras sin control |
| **Desactivar restricción** | NO recomendado, compromete la integridad referencial de los datos |

### Recomendación

Implementar **borrado lógico**: agregar una columna `active` booleana al producto y modificar los queries para excluir productos inactivos. Así se conserva la integridad de las órdenes existentes y el producto simplemente deja de estar disponible para nuevas órdenes.

---

## 9. Seguridad

### 9.1 JWT

- Los tokens JWT se generan con **HMAC-SHA** usando una clave secreta configurada en `application.yml`
- Incluyen: `sub` (email), `role`, `iat` (emisión), `exp` (expiración)
- Se envían en el header: `Authorization: Bearer <token>`
- El filtro `JwtFilter` valida el token en cada petición protegida

### 9.2 Roles y permisos

| Rol | Permisos |
|---|---|
| **ADMIN** | Acceso total: CRUD productos, gestión de órdenes, crear operadores y admins |
| **OPERADOR** | Crear/actualizar productos, gestionar órdenes, ver órdenes por DNI |
| **CLIENTE** | Solo lectura de productos y consulta de sus propias órdenes |

### 9.3 Hash de contraseñas

Todas las contraseñas se almacenan usando **BCrypt** mediante `BCryptPasswordEncoder` de Spring Security.

---

## 10. Configuración de Base de Datos

**PostgreSQL** en `localhost:5432`, base de datos `security-db`:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/security-db
    username: postgres
    password: admin
  jpa:
    hibernate:
      ddl-auto: update
```

> `ddl-auto: update` permite que Hibernate cree/actualice las tablas automáticamente según las entidades.
