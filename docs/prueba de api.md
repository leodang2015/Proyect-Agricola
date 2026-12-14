# API Agrícola - Documentación y Respuestas de Postman

API REST desarrollada con Express y MongoDB. A continuación se detallan todos los endpoints probados junto con sus peticiones y respuestas reales obtenidas en Postman.

## Configuración Base

| Configuración | Valor |
| :--- | :--- |
| **Base URL local** | `http://localhost:3000` |
| **Puerto predeterminado** | `3000` |
| **Formato** | `application/json` |

### Variables de Entorno en Postman
- `baseUrl`: `http://localhost:3000`
- `token`: El valor `accessToken` obtenido al registrar o iniciar sesión.

Para las rutas protegidas configura en la cabecera:
```text
Authorization: Bearer {{token}}
```

---

## 1. Salud del Servicio

### Estado de la API
- **Petición:** `GET {{baseUrl}}/health`
- **Estado:** `200 OK`

**Respuesta:**
```json
{
  "status": "ok"
}
```

---

## 2. Autenticación

### Registrar usuario (Éxito)
- **Petición:** `POST {{baseUrl}}/api/auth/register`
- **Estado:** `201 Created`

**Cuerpo enviado:**
```json
{
  "name": "David Calderon",
  "email": "david@example.com",
  "password": "12345678"
}
```

**Respuesta:**
```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "expiresIn": 28800,
    "user": {
      "id": "6b1df5500373107926b9fc98",
      "name": "David Calderon",
      "email": "david@example.com",
      "role": "productor"
    }
  }
}
```

### Registrar usuario (Duplicado)
- **Petición:** `POST {{baseUrl}}/api/auth/register`
- **Estado:** `409 Conflict`

**Respuesta:**
```json
{
  "error": "El registro ya existe"
}
```

### Iniciar sesión
- **Petición:** `POST {{baseUrl}}/api/auth/login`
- **Estado:** `200 OK`

**Cuerpo enviado:**
```json
{
  "email": "david@example.com",
  "password": "12345678"
}
```

**Respuesta:**
```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "expiresIn": 28800,
    "user": {
      "id": "6b1df5500373107926b9fc98",
      "name": "David Calderon",
      "email": "david@example.com",
      "role": "productor"
    }
  }
}
```

---

## 3. Perfil de Usuario

### Obtener perfil
- **Petición:** `GET {{baseUrl}}/api/usuarios/me`
- **Estado:** `200 OK`

**Respuesta:**
```json
{
  "data": {
    "_id": "6b1df5500373107926b9fc98",
    "name": "David Calderon",
    "email": "david@example.com",
    "role": "administrador",
    "active": true,
    "createdAt": "2026-12-13T01:30:56.048Z",
    "updatedAt": "2026-12-13T01:30:56.048Z"
  }
}
```

### Actualizar perfil
- **Petición:** `PATCH {{baseUrl}}/api/usuarios/me`
- **Estado:** `200 OK`

**Cuerpo enviado:**
```json
{
  "name": "David Steven Calderon"
}
```

**Respuesta:**
```json
{
  "data": {
    "_id": "6b1df5500373107926b9fc98",
    "name": "David Steven Calderon",
    "email": "david@example.com",
    "role": "administrador",
    "active": true,
    "createdAt": "2026-12-13T01:30:56.048Z",
    "updatedAt": "2026-12-13T02:50:54.146Z"
  }
}
```

---

## 4. Módulo: Terrenos (`/api/terrenos`)

### Listar terrenos
- **Petición:** `GET {{baseUrl}}/api/terrenos?page=1&limit=20`
- **Estado:** `200 OK`

**Respuesta (Lista vacía inicial):**
```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "pages": 0
  }
}
```

### Crear terreno
- **Petición:** `POST {{baseUrl}}/api/terrenos`
- **Estado:** `201 Created`

**Cuerpo enviado:**
```json
{
  "name": "Lote norte",
  "location": "Finca El Prado",
  "areaHectares": 2.5,
  "description": "Lote dedicado a hortalizas",
  "status": "disponible",
  "latitude": 4.60971,
  "longitude": -74.08175,
  "soilType": "Francoso",
  "soilAnalysis": {
    "analyzedAt": "2026-11-30T10:35:32.768Z",
    "ph": 6.5,
    "organicMatter": 3.2,
    "nitrogen": 1,
    "phosphorus": 2,
    "potassium": 3,
    "observations": "Suelo apto"
  },
  "active": true
}
```

**Respuesta:**
```json
{
  "data": {
    "_id": "6b1dfbda6dae2b5706215a28",
    "ownerId": "6b1df5500373107926b9fc98",
    "name": "Lote norte",
    "location": "Finca El Prado",
    "areaHectares": 2.5,
    "description": "Lote dedicado a hortalizas",
    "status": "disponible",
    "latitude": 4.60971,
    "longitude": -74.08175,
    "soilType": "Francoso",
    "soilAnalysis": {
      "analyzedAt": "2026-11-30T10:35:32.768Z",
      "ph": 6.5,
      "organicMatter": 3.2,
      "nitrogen": 1,
      "phosphorus": 2,
      "potassium": 3,
      "observations": "Suelo apto"
    },
    "active": true,
    "createdAt": "2026-12-13T01:58:50.645Z",
    "updatedAt": "2026-12-13T01:58:50.645Z",
    "__v": 0
  }
}
```

### Obtener terreno por ID
- **Petición:** `GET {{baseUrl}}/api/terrenos/{{terrainId}}`
- **Estado:** `200 OK`
- **Respuesta:** Devuelve el objeto `data` del terreno consultado (`_id: "6b1dfbda6dae2b5706215a28"`).

### Actualizar terreno
- **Petición:** `PATCH {{baseUrl}}/api/terrenos/{{terrainId}}`
- **Estado:** `200 OK`

**Cuerpo enviado:**
```json
{
  "status": "en_preparacion"
}
```
- **Respuesta:** Devuelve el objeto `data` actualizado con `"status": "en_preparacion"`.

### Eliminar terreno
- **Petición:** `DELETE {{baseUrl}}/api/terrenos/{{terrainId}}`
- **Estado:** `200 OK`
- **Respuesta:** Devuelve el objeto `data` del registro eliminado.

---

## 5. Módulo: Cultivos (`/api/cultivos`)

### Listar cultivos
- **Petición:** `GET {{baseUrl}}/api/cultivos?page=1&limit=20`
- **Estado:** `200 OK`
- **Respuesta:** Estructura `{ "data": [], "pagination": { "page": 1, "limit": 20, "total": 0, "pages": 0 } }`.

### Crear cultivo
- **Petición:** `POST {{baseUrl}}/api/cultivos`
- **Estado:** `201 Created`

**Cuerpo enviado:**
```json
{
  "name": "Maiz",
  "variety": "ICA V109",
  "cycleDays": 120,
  "description": "Maiz amarillo",
  "active": true
}
```

**Respuesta:**
```json
{
  "data": {
    "_id": "6b1dfc7d6dae2b5706215a35",
    "ownerId": "6b1df5500373107926b9fc98",
    "name": "Maiz",
    "variety": "ICA V109",
    "cycleDays": 120,
    "description": "Maiz amarillo",
    "active": true,
    "createdAt": "2026-12-13T02:01:33.976Z",
    "updatedAt": "2026-12-13T02:01:33.976Z",
    "__v": 0
  }
}
```

### Obtener, Actualizar y Eliminar cultivo
- **Obtener:** `GET {{baseUrl}}/api/cultivos/{{cropId}}` -> `200 OK` (Retorna el cultivo).
- **Actualizar:** `PATCH {{baseUrl}}/api/cultivos/{{cropId}}` con `{"cycleDays": 130}` -> `200 OK` (Retorna el cultivo con `cycleDays: 130`).
- **Eliminar:** `DELETE {{baseUrl}}/api/cultivos/{{cropId}}` -> `200 OK` (Retorna el cultivo eliminado).

---

## 6. Módulo: Siembras (`/api/siembras`)

### Listar siembras
- **Petición:** `GET {{baseUrl}}/api/siembras?page=1&limit=20`
- **Estado:** `200 OK`

### Crear siembra
- **Petición:** `POST {{baseUrl}}/api/siembras`
- **Estado:** `201 Created`

**Cuerpo enviado:**
```json
{
  "terrainId": "{{terrainId}}",
  "cropId": "{{cropId}}",
  "areaHectares": 1.25,
  "plantedAt": "2026-11-30",
  "expectedHarvestAt": "2027-03-30",
  "status": "activa",
  "notes": "Siembra inicial"
}
```

**Respuesta:**
```json
{
  "data": {
    "_id": "6b1dffa36dae2b5706215a5e",
    "ownerId": "6b1df5500373107926b9fc98",
    "terrainId": {
      "_id": "6b1dff8c6dae2b5706215a57",
      "name": "Lote norte",
      "location": "Finca El Prado",
      "areaHectares": 2.5,
      "status": "sembrado"
      // ... resto de propiedades pobladas del terreno
    },
    "cropId": "6b1dff836dae2b5706215a54",
    "areaHectares": 1.25,
    "plantedAt": "2026-11-30T00:00:00.000Z",
    "expectedHarvestAt": "2027-03-30T00:00:00.000Z",
    "status": "activa",
    "notes": "Siembra inicial",
    "createdAt": "2026-12-13T02:14:59.283Z",
    "updatedAt": "2026-12-13T02:14:59.283Z",
    "__v": 0
  }
}
```
*(Nota: Al crear una siembra activa, el estado del terreno asociado cambia automáticamente a `"sembrado"`).*

### Obtener, Actualizar y Eliminar siembra
- **Obtener:** `GET {{baseUrl}}/api/siembras/{{sowingId}}` -> `200 OK` (Retorna la siembra con `terrainId` poblado).
- **Actualizar:** `PATCH {{baseUrl}}/api/siembras/{{sowingId}}` con `{"status": "finalizada"}` -> `200 OK` (Actualiza el estado de la siembra y cambia el estado del terreno a `"cosechado"`).
- **Eliminar:** `DELETE {{baseUrl}}/api/siembras/{{sowingId}}` -> `200 OK` (Retorna el objeto eliminado).

---

## 7. Módulo: Cosechas (`/api/cosechas`)

### Listar cosechas
- **Petición:** `GET {{baseUrl}}/api/cosechas?page=1&limit=20`
- **Estado:** `200 OK`

### Crear cosecha
- **Petición:** `POST {{baseUrl}}/api/cosechas`
- **Estado:** `201 Created`

**Cuerpo enviado:**
```json
{
  "sowingId": "{{sowingId}}",
  "harvestedAt": "2027-03-30",
  "quantity": 500,
  "unit": "kg",
  "quality": "Primera",
  "notes": "Cosecha completa"
}
```

**Respuesta:**
```json
{
  "data": {
    "_id": "6b1e01146dae2b5706215a9c",
    "ownerId": "6b1df5500373107926b9fc98",
    "sowingId": {
      "_id": "6b1e01016dae2b5706215a96",
      "terrainId": "6b1dff8c6dae2b5706215a57",
      "cropId": "6b1dff836dae2b5706215a54",
      "areaHectares": 1.25,
      "status": "activa",
      "notes": "Siembra inicial"
    },
    "harvestedAt": "2027-03-30T00:00:00.000Z",
    "quantity": 500,
    "unit": "kg",
    "quality": "Primera",
    "notes": "Cosecha completa",
    "createdAt": "2026-12-13T02:21:08.910Z",
    "updatedAt": "2026-12-13T02:21:08.910Z",
    "__v": 0
  }
}
```

### Obtener, Actualizar y Eliminar cosecha
- **Obtener:** `GET {{baseUrl}}/api/cosechas/{{harvestId}}` -> `200 OK`.
- **Actualizar:** `PATCH {{baseUrl}}/api/cosechas/{{harvestId}}` con `{"quantity": 520}` -> `200 OK` (Actualiza la cantidad a `520`).
- **Eliminar:** `DELETE {{baseUrl}}/api/cosechas/{{harvestId}}` -> `200 OK` (Retorna la cosecha eliminada).

---

## 8. Módulo: Inventario (`/api/inventario`)

### Listar inventario
- **Petición:** `GET {{baseUrl}}/api/inventario?page=1&limit=20`
- **Estado:** `200 OK`

### Crear ítem de inventario
- **Petición:** `POST {{baseUrl}}/api/inventario`
- **Estado:** `201 Created`

**Cuerpo enviado:**
```json
{
  "name": "Fertilizante NPK",
  "category": "Fertilizantes",
  "unit": "kg",
  "minimumQuantity": 50,
  "unitCost": 2500,
  "expiresAt": "2027-12-31",
  "notes": "Uso para cultivos"
}
```

**Respuesta:**
```json
{
  "data": {
    "_id": "6b1dfeea6dae2b5706215a48",
    "ownerId": "6b1df5500373107926b9fc98",
    "name": "Fertilizante NPK",
    "category": "Fertilizantes",
    "quantity": 0,
    "unit": "kg",
    "minimumQuantity": 50,
    "unitCost": 2500,
    "expiresAt": "2027-12-31T00:00:00.000Z",
    "notes": "Uso para cultivos",
    "createdAt": "2026-12-13T02:11:54.767Z",
    "updatedAt": "2026-12-13T02:11:54.767Z",
    "__v": 0
  }
}
```
*(Nota: `quantity` se inicializa en `0` automáticamente).*

### Obtener, Actualizar y Eliminar ítem
- **Obtener:** `GET {{baseUrl}}/api/inventario/{{inventoryId}}` -> `200 OK`.
- **Actualizar:** `PATCH {{baseUrl}}/api/inventario/{{inventoryId}}` con `{"minimumQuantity": 60}` -> `200 OK`.
- **Eliminar:** `DELETE {{baseUrl}}/api/inventario/{{inventoryId}}` -> `200 OK`.

---

## 9. Módulo: Costos (`/api/costos`)

### Listar costos
- **Petición:** `GET {{baseUrl}}/api/costos?page=1&limit=20`
- **Estado:** `200 OK`

### Crear costo
- **Petición:** `POST {{baseUrl}}/api/costos`
- **Estado:** `201 Created`

**Cuerpo enviado:**
```json
{
  "category": "Insumos",
  "description": "Compra de fertilizante",
  "amount": 150000,
  "incurredAt": "2026-11-30",
  "terrainId": "{{terrainId}}",
  "sowingId": "{{sowingId}}",
  "notes": "Pago de contado"
}
```

**Respuesta:**
```json
{
  "data": {
    "_id": "6b1e020e6dae2b5706215ab8",
    "ownerId": "6b1df5500373107926b9fc98",
    "category": "Insumos",
    "description": "Compra de fertilizante",
    "amount": 150000,
    "incurredAt": "2026-11-30T00:00:00.000Z",
    "terrainId": {
      "_id": "6b1dff8c6dae2b5706215a57",
      "name": "Lote norte",
      "location": "Finca El Prado",
      "areaHectares": 2.5,
      "status": "sembrado"
      // ... resto de propiedades del terreno
    },
    "createdAt": "2026-12-13T02:25:18.000Z",
    "updatedAt": "2026-12-13T02:25:18.000Z"
  }
}
```

### Obtener y Actualizar costo
- **Obtener:** `GET {{baseUrl}}/api/costos/{{costId}}` -> `200 OK`.
- **Actualizar:** `PATCH {{baseUrl}}/api/costos/{{costId}}` con `{"amount": 160000}` -> `200 OK` (Actualiza el monto a `160000`).

---

## 10. Módulo: Trazabilidad (`/api/trazabilidad`)

### Historial de una siembra
- **Petición:** `GET {{baseUrl}}/api/trazabilidad/siembra/{{sowingId}}`
- **Estado:** `200 OK`

**Respuesta:**
```json
{
  "data": {
    "sowing": {
      "_id": "6b1e06bb6dae2b5706215adc",
      "ownerId": "6b1df5500373107926b9fc98",
      "terrainId": {
        "_id": "6b1dff8c6dae2b5706215a57",
        "name": "Lote norte",
        "location": "Finca El Prado",
        "areaHectares": 2.5
      },
      "cropId": {
        "_id": "6b1dff836dae2b5706215a54",
        "name": "Maiz",
        "variety": "ICA V109"
      },
      "areaHectares": 1.25,
      "plantedAt": "2026-11-30T00:00:00.000Z",
      "expectedHarvestAt": "2027-03-30T00:00:00.000Z",
      "status": "activa"
    },
    "events": []
  }
}
```

### Listar eventos de trazabilidad
- **Petición:** `GET {{baseUrl}}/api/trazabilidad?page=1&limit=20`
- **Estado:** `200 OK` (Retorna el arreglo `data` con los eventos y el objeto `pagination`).

### Crear evento de trazabilidad
- **Petición:** `POST {{baseUrl}}/api/trazabilidad`
- **Estado:** `201 Created`

**Cuerpo enviado:**
```json
{
  "sowingId": "{{sowingId}}",
  "eventType": "riego",
  "occurredAt": "2026-11-30T10:35:32.768Z",
  "description": "Riego del lote norte",
  "inputs": ["Agua", "Fertilizante liquido"]
}
```

**Respuesta:**
```json
{
  "data": {
    "_id": "6b1e07736dae2b5706215aec",
    "ownerId": "6b1df5500373107926b9fc98",
    "sowingId": {
      "_id": "6b1e06bb6dae2b5706215adc",
      "terrainId": "6b1dff8c6dae2b5706215a57",
      "cropId": "6b1dff836dae2b5706215a54",
      "areaHectares": 1.25,
      "status": "activa",
      "notes": "Siembra inicial"
    },
    "eventType": "riego",
    "occurredAt": "2026-11-30T10:35:32.768Z",
    "description": "Riego del lote norte",
    "inputs": [
      "Agua",
      "Fertilizante liquido"
    ],
    "createdAt": "2026-12-13T02:45:15.319Z",
    "updatedAt": "2026-12-13T02:45:15.319Z",
    "__v": 0
  }
}
```

### Obtener, Actualizar y Eliminar evento
- **Obtener:** `GET {{baseUrl}}/api/trazabilidad/{{traceabilityId}}` -> `200 OK`.
- **Actualizar:** `PATCH {{baseUrl}}/api/trazabilidad/{{traceabilityId}}` con `{"description": "Riego actualizado"}` -> `200 OK`.
- **Eliminar:** `DELETE {{baseUrl}}/api/trazabilidad/{{traceabilityId}}` -> `200 OK`.

---

## 11. Módulo: Reportes (`/api/reportes`)

### Resumen general
- **Petición:** `GET {{baseUrl}}/api/reportes/resumen?from=2026-01-01&to=2026-12-31`
- **Estado:** `200 OK`

**Respuesta:**
```json
{
  "data": {
    "terrainCount": 1,
    "cropCount": 1,
    "sowingCount": 2,
    "activeSowingCount": 2,
    "cost": {
      "_id": null,
      "total": 300000,
      "records": 2
    },
    "harvest": {
      "totalQuantity": 0,
      "records": 0
    },
    "lowStock": [
      {
        "_id": "6b1dff766dae2b5706215a51",
        "name": "Fertilizante NPK",
        "category": "Fertilizantes",
        "quantity": 0,
        "unit": "kg",
        "minimumQuantity": 50
      }
    ]
  }
}
```

---

## Roles y Permisos

Roles disponibles en el sistema: `administrador`, `tecnico`, `operario`, `productor`.

| Módulo | Roles con permiso de creación/edición/eliminación |
| :--- | :--- |
| **Terrenos** | `administrador`, `tecnico` |
| **Cultivos** | `administrador`, `tecnico` |
| **Siembras** | `administrador`, `tecnico`, `operario` |
| **Cosechas** | `administrador`, `tecnico` |
| **Inventario** | `administrador`, `tecnico`, `operario` |
| **Costos** | `administrador`, `tecnico` |
| **Trazabilidad** | `administrador`, `tecnico`, `operario` |