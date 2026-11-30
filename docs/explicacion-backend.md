# Explicación del backend agropecuario

Este documento describe cómo está organizado el backend, qué responsabilidad
tiene cada carpeta y cómo fluye una solicitud desde la API hasta MongoDB.
El proyecto está construido con Node.js, Express y Mongoose.

## 1. Estructura de carpetas

```text
backend/
├── .env.example
├── package.json
├── README.md
├── public/
│   └── scripts/
├── scripts/
│   └── seed.js
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   ├── middlewares/
│   ├── modules/
│   └── utils/
└── tests/
```

### Archivos de la raíz de `backend`

- **`.env.example`**: muestra las variables requeridas para ejecutar el
  servidor: `PORT`, `MONGODB_URI` y `JWT_SECRET`. Se copia a `.env` para
  configurar valores locales; `.env` no se debe subir al repositorio.
- **`package.json`**: declara dependencias y comandos. `npm run dev` inicia
  Nodemon, `npm start` inicia el servidor normalmente y `npm test` ejecuta las
  pruebas de Node.js.
- **`README.md`**: contiene instalación, configuración, arranque y resumen de
  las rutas de la API.
- **`public/`**: espacio reservado para recursos estáticos. Actualmente no
  contiene lógica de la API.
- **`scripts/`**: espacio para tareas manuales como carga inicial de datos.
- **`tests/`**: pruebas automatizadas. `domain-validation.test.js` comprueba
  algunas reglas de entrada, como impedir que el registro elija su propio rol
  y rechazar cantidades o áreas inválidas.

### Código dentro de `src`

- **`app.js`**: crea la aplicación Express, configura el límite del JSON,
  registra las rutas, expone `GET /health` y centraliza las respuestas de error.
- **`server.js`**: carga la configuración, conecta MongoDB e inicia el servidor
  solo cuando la conexión se completa correctamente.
- **`config/`**: configuración compartida:
  - `env.js` carga y valida las variables de entorno.
  - `db.js` conecta Mongoose a MongoDB.
- **`middlewares/`**: funciones que se ejecutan durante las solicitudes:
  - `auth.js` verifica el token Bearer y agrega el usuario autenticado a
    `req.user`.
  - `validate.js` valida y normaliza partes de la solicitud mediante Joi.
  - `errorHandler.js` convierte errores de validación, MongoDB y de negocio en
    respuestas HTTP.
  - `rbac.js` contiene un control reutilizable de permisos por rol.
  - `audit.js` está reservado para auditoría; todavía no está conectado a las
    rutas del flujo actual.
- **`modules/`**: funcionalidades del negocio, separadas por dominio. Cada
  módulo normalmente tiene rutas, controlador, servicio, esquema de
  validación y modelo de MongoDB.
- **`utils/`**: funciones comunes para reducir duplicación:
  - `resourceRoutes.js` crea rutas CRUD protegidas y paginadas.
  - `resourceController.js` traduce solicitudes HTTP a operaciones del
    servicio y da forma a las respuestas.
  - `resourceService.js` realiza operaciones comunes de consulta, creación,
    actualización y eliminación en MongoDB.
  - `ensureOwned.js` verifica que las referencias pertenezcan al usuario y
    evita borrar registros que aún tienen dependencias.

## 2. Módulos funcionales

| Módulo | Propósito |
| --- | --- |
| `auth/` | Registro e inicio de sesión; genera tokens JWT. |
| `usuarios/` | Consulta y actualización del perfil del usuario autenticado. |
| `terrenos/` | Registro de terrenos, ubicación y área disponible. |
| `cultivos/` | Catálogo de cultivos y variedades. |
| `siembras/` | Relaciona un terreno con un cultivo y registra área, fechas y estado. |
| `cosecha/` | Registra cantidades cosechadas asociadas a una siembra. |
| `inventario/` | Controla existencias, unidades, mínimos y costos de insumos. |
| `costos/` | Registra gastos generales o vinculados a un terreno/siembra. |
| `trazabilidad/` | Registra eventos del ciclo productivo y consulta su historial. |
| `reportes/` | Calcula indicadores resumidos de la operación. |

Los módulos operativos guardan `ownerId` en sus registros. Las búsquedas,
actualizaciones y eliminaciones usan el identificador del usuario autenticado,
para que una cuenta no gestione los datos de otra.

## 3. Responsabilidad de los archivos de un módulo

Un módulo CRUD, por ejemplo `terrenos/`, sigue esta separación:

1. **`routes.js`** define los métodos y caminos HTTP y aplica autenticación y
   validación.
2. **`schema.js`** declara qué campos acepta la API y sus límites.
3. **`controller.js`** recibe `req`/`res`, llama al servicio y fija el código
   HTTP de la respuesta.
4. **`service.js`** concentra reglas de negocio y llama a las operaciones de
   datos comunes o específicas.
5. **`model.js`** define el esquema Mongoose, los tipos, valores permitidos e
   índices de MongoDB.

`auth/` tiene una implementación propia porque registro e inicio de sesión no
son operaciones CRUD generales. `reportes/` también tiene lógica específica
porque construye agregaciones y resúmenes; por eso no tiene modelo ni servicio
genérico.

## 4. Flujo de una solicitud

Ejemplo: crear una siembra.

1. El cliente envía `POST /api/siembras` con un token en
   `Authorization: Bearer <token>` y los datos JSON.
2. Express encuentra la ruta montada en `app.js`.
3. `resourceRoutes.js` aplica `authenticate` y valida el cuerpo con el esquema
   de siembras.
4. `auth.js` valida el JWT y guarda el identificador y rol en `req.user`.
5. El controlador invoca el servicio con el usuario actual y los datos.
6. El servicio comprueba que el terreno y el cultivo existen y pertenecen a
   ese usuario; también comprueba que el área sembrada no exceda la del terreno.
7. El modelo Mongoose valida y persiste el documento en MongoDB.
8. El controlador devuelve `201 Created` con el registro dentro de `data`.
9. Si ocurre un error, `errorHandler.js` lo convierte en una respuesta con el
   código y el mensaje correspondientes.

## 5. Explicación de endpoints

Todas las rutas protegidas requieren:

```text
Authorization: Bearer <accessToken>
```

La mayoría de las rutas CRUD usa el mismo formato:

- `GET /` devuelve una lista paginada.
- `POST /` crea un documento y devuelve `201`.
- `GET /:id` devuelve un documento por su identificador MongoDB.
- `PATCH /:id` actualiza uno o varios campos y devuelve `200`.
- `DELETE /:id` elimina el documento y devuelve el documento eliminado.

Los listados admiten los parámetros `page` (mínimo 1, predeterminado 1) y
`limit` (mínimo 1, máximo 100, predeterminado 20). El identificador `:id` debe
tener 24 caracteres hexadecimales.

### Estado del servidor

#### `GET /health`

Comprueba que Express está disponible. No requiere autenticación.

Respuesta exitosa:

```json
{
  "status": "ok"
}
```

### Autenticación

#### `POST /api/auth/register`

Crea un usuario con rol `productor`, cifra su contraseña y abre una sesión.
No admite que el cliente envíe `role`.

Campos requeridos:

| Campo | Validación |
| --- | --- |
| `name` | Texto entre 2 y 120 caracteres. |
| `email` | Correo válido con máximo 254 caracteres. |
| `password` | Texto entre 8 y 128 caracteres. |

Devuelve `accessToken`, `tokenType`, `expiresIn` y los datos públicos del
usuario dentro de `data`.

#### `POST /api/auth/login`

Inicia sesión con el correo y la contraseña. El correo debe pertenecer a una
cuenta activa.

```json
{
  "email": "usuario@ejemplo.com",
  "password": "contraseña"
}
```

Si las credenciales son válidas, devuelve la misma estructura de sesión que
el registro. Las credenciales incorrectas generan `401 Unauthorized`.

### Perfil del usuario

Las rutas siguientes requieren autenticación.

#### `GET /api/usuarios/me`

Devuelve el perfil asociado al token: `name`, `email`, `role`, `active`,
`createdAt` y `updatedAt`.

#### `PATCH /api/usuarios/me`

Permite cambiar únicamente el nombre del usuario.

```json
{
  "name": "Nombre actualizado"
}
```

No permite modificar correo, contraseña, rol ni estado desde este endpoint.

### Terrenos

Base: `/api/terrenos`

- `GET /` lista solo los terrenos del usuario autenticado.
- `POST /` crea un terreno.
- `GET /:id` consulta un terreno propio.
- `PATCH /:id` modifica datos propios.
- `DELETE /:id` elimina el terreno si no tiene siembras asociadas.

Campos principales de creación: `name` obligatorio, `areaHectares` obligatorio
y positivo, `location`, `description`, `status`, coordenadas `latitude` y
`longitude`, `soilType`, `soilAnalysis` y `active`.

El estado admitido es `disponible`, `en_preparacion`, `sembrado`,
`cosechado` o `en_descanso`. El área no puede reducirse por debajo del área ya
ocupada por siembras existentes.

### Cultivos

Base: `/api/cultivos`

- `GET /` lista los cultivos del usuario.
- `POST /` crea un cultivo.
- `GET /:id` consulta un cultivo propio.
- `PATCH /:id` modifica un cultivo propio.
- `DELETE /:id` elimina el cultivo si no tiene siembras asociadas.

`name` es obligatorio al crear. Los demás campos son `variety`, `cycleDays`,
`description` y `active`. `cycleDays` debe ser un entero positivo.

### Siembras

Base: `/api/siembras`

- `GET /` lista las siembras del usuario.
- `POST /` crea una siembra.
- `GET /:id` consulta una siembra propia.
- `PATCH /:id` modifica una siembra propia.
- `DELETE /:id` elimina la siembra si no tiene cosechas, costos o eventos
  asociados.

Campos obligatorios al crear: `terrainId`, `cropId`, `areaHectares` y
`plantedAt`. También se pueden enviar `expectedHarvestAt`, `status` y `notes`.
El terreno y el cultivo deben pertenecer al usuario. El terreno debe estar
activo y permitir siembra según su estado. El área nueva no puede superar el
área disponible después de descontar las siembras activas existentes.
Las áreas se registran en hectáreas y el mínimo admitido es `0.005` ha
(50 m²), adecuado para cultivos bajo cubierta o protegidos.

Los estados admitidos son `activa`, `finalizada`, `liquidada` y `cancelada`.
Una siembra liquidada no puede volver a estados anteriores.

### Cosechas

Base: `/api/cosechas`

- `GET /` lista las cosechas del usuario.
- `POST /` registra una cosecha.
- `GET /:id` consulta una cosecha propia.
- `PATCH /:id` modifica una cosecha propia.
- `DELETE /:id` elimina una cosecha propia.

Campos obligatorios al crear: `sowingId`, `harvestedAt`, `quantity` y `unit`.
También se pueden enviar `quality` y `notes`. La siembra referenciada debe
pertenecer al usuario autenticado.

### Inventario

Base: `/api/inventario`

- `GET /` lista los artículos de inventario del usuario.
- `POST /` crea un artículo.
- `GET /:id` consulta un artículo propio.
- `PATCH /:id` modifica los datos configurables de un artículo.
- `DELETE /:id` elimina un artículo propio.

Al crear se requieren `name`, `category` y `unit`. También se admiten
`minimumQuantity`, `unitCost`, `expiresAt` y `notes`.

El campo `quantity` es solo lectura, tiene valor inicial `0` y no puede enviarse
ni modificarse directamente en estos endpoints. Las variaciones deben
implementarse mediante movimientos trazables.

### Costos

Base: `/api/costos`

- `GET /` lista los costos del usuario.
- `POST /` registra un costo.
- `GET /:id` consulta un costo propio.
- `PATCH /:id` modifica un costo propio.
- `DELETE /:id` elimina un costo propio.

Campos obligatorios: `category`, `description`, `amount` e `incurredAt`.
También se pueden enviar `terrainId`, `sowingId` y `notes`. Cualquier
referencia a terreno o siembra debe pertenecer al usuario autenticado.

### Trazabilidad

Base: `/api/trazabilidad`

- `GET /` lista los eventos de producción del usuario.
- `POST /` crea un evento.
- `GET /:id` consulta un evento propio.
- `PATCH /:id` modifica un evento propio.
- `DELETE /:id` elimina un evento propio.

Al crear se requieren `sowingId`, `eventType`, `occurredAt` y `description`.
`eventType` admite `observacion`, `tratamiento`, `riego` u `otro`. `inputs`
admite hasta 50 nombres de insumos y se inicializa como lista vacía.

#### `GET /api/trazabilidad/siembra/:sowingId`

Consulta la hoja completa de una siembra propia. Devuelve `sowing` con el
terreno y el cultivo asociados, además de tres arreglos:

- `events`: eventos de trazabilidad.
- `harvests`: cosechas de la siembra.
- `costs`: costos asociados a la siembra.

Los tres arreglos se ordenan por su fecha respectiva, de forma ascendente.
Si la siembra no existe o pertenece a otro usuario, devuelve `404`.

### Reportes

#### `GET /api/reportes/resumen`

Devuelve el resumen operativo del usuario autenticado. Puede recibir:

- `from`: fecha ISO inicial.
- `to`: fecha ISO final; debe ser posterior o igual a `from`.

`data` contiene conteos de terrenos, cultivos y siembras, el contador
`activeSowingCount`, totales y número de registros de costos y cosechas, y la
lista `lowStock` de artículos con existencias iguales o inferiores al mínimo.

El filtro de fechas se aplica a costos por `incurredAt` y a cosechas por
`harvestedAt`. Los conteos de terrenos, cultivos y siembras no dependen del
filtro de fechas.

## 6. Reglas de negocio que ya están implementadas

- La contraseña se almacena como hash con sal mediante `scrypt`, no como texto
  legible.
- La cuenta nueva se registra como `productor`; el cliente no puede asignarse
  un rol en el registro.
- Cada recurso operativo pertenece a un usuario.
- Las referencias de una siembra, cosecha, costo o evento de trazabilidad se
  verifican antes de guardar.
- El área de la siembra no puede superar el área del terreno.
- El área de un terreno no puede reducirse por debajo de una siembra existente.
- No se permite eliminar terrenos o cultivos asociados a siembras, ni
  siembras asociadas a cosechas, costos o trazabilidad.
- Los errores de validación se notifican al cliente; los errores internos se
  registran en la consola y no exponen detalles internos en la respuesta.
- Los roles admitidos incluyen administrador, técnico agrícola, operario y
  productor.
- Los terrenos conservan estado operativo, coordenadas y análisis físico-químico.
- Las siembras usan el ciclo activa, finalizada y liquidada. Las transiciones
  regresivas desde liquidada quedan bloqueadas.
- El stock del inventario es solo lectura en el catálogo y debe calcularse
  mediante movimientos registrados.

## 7. Configuración y ejecución

Desde la carpeta `backend`, instala dependencias y crea el archivo local de
variables:

```bash
npm install
```

```powershell
Copy-Item .env.example .env
```

Configura `MONGODB_URI` y establece en `JWT_SECRET` un secreto aleatorio de al
menos 32 caracteres. Después inicia el servidor en desarrollo:

```bash
npm run dev
```

El servidor usa el puerto `3000` por defecto. MongoDB debe estar disponible
antes de iniciar el backend. Para ejecutar las pruebas:

```bash
npm test
```

## 8. Convenciones de respuesta

Un recurso individual se devuelve dentro de `data`:

```json
{
  "data": {
    "_id": "identificador",
    "name": "Ejemplo"
  }
}
```

Un listado añade información de paginación:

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

Los errores usan un objeto `error`; cuando son errores de validación, también
incluyen una lista `details` con los campos que deben corregirse.
