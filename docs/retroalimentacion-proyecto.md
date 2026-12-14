# Retroalimentación del proyecto

## Entregables

### Punto 1 - Acuerdo de roles y datos de la finca

Pendiente de integrar.

### Punto 2 - Recorrido funcional básico

#### Alcance

Este entregable define el recorrido para demostrar el ingreso autenticado al
sistema y el registro y consulta de un terreno, un cultivo y una siembra
relacionados. La evidencia principal será que la siembra creada referencia los
identificadores del terreno y del cultivo registrados durante el recorrido.

#### Pasos del recorrido

1. Iniciar sesión y obtener un token JWT.
2. Consultar el perfil autenticado para confirmar que la cuenta tiene rol
   `administrador` o `tecnico`.
3. Registrar un terreno y consultar el registro mediante su ID.
4. Registrar un cultivo y consultar el registro mediante su ID.
5. Crear una siembra con los IDs del terreno y cultivo anteriores.
6. Consultar la siembra y verificar que ambos campos relacionados corresponden
   a los registros creados. Consultar nuevamente el terreno para mostrar que
   una siembra activa actualiza su estado a `sembrado`.

#### Condiciones para que el recorrido sea válido

- Todas las operaciones protegidas se realizan con el mismo usuario y token.
- El rol `productor` no puede crear terrenos, cultivos ni siembras; estas
  operaciones requieren `administrador` o `tecnico`.
- El terreno debe estar activo y disponible para siembra.
- El área de la siembra debe ser menor o igual al área disponible del terreno.
- Se deben usar los IDs generados en esta ejecución, no los IDs ilustrativos
  de otras capturas.

La guía con las solicitudes, cuerpos JSON, verificaciones y evidencias que se
deben capturar está en [recorrido-funcional-basico.md](./recorrido-funcional-basico.md).

### Punto 3 - Reglas y correcciones

#### Alcance

Este entregable atiende el punto 3 de la retroalimentación del proyecto:

> Validar que el área sembrada no exceda el área disponible, revisar el estado
> del terreno antes de sembrar, aplicar los permisos definidos para el
> recorrido y corregir el conteo de siembras activas en el resumen.

## Reglas implementadas

### 1. Área disponible del terreno

- Las áreas se almacenan en hectáreas.
- El área mínima para terrenos y siembras es de `0.005` hectáreas, equivalente
  a 50 m², porque el sistema está orientado a cultivos bajo cubierta o
  protegidos.
- Al crear o actualizar una siembra activa, el sistema suma las áreas de las
  demás siembras activas del mismo terreno.
- La nueva siembra se rechaza si supera el área disponible del terreno.
- El mensaje de error es:
  `El área sembrada no puede superar el área disponible del terreno`.

Implementación: `backend/src/modules/siembras/service.js`,
`backend/src/modules/siembras/schema.js` y
`backend/src/modules/siembras/model.js`.

### 2. Estado del terreno antes de sembrar

Una siembra activa solo puede iniciar si el terreno:

- Está marcado como activo.
- Tiene uno de estos estados: `disponible`, `en_preparacion` o `sembrado`.

Los terrenos `cosechado` y `en_descanso` no permiten iniciar una nueva siembra
activa. Si no se cumple la regla, la API responde con estado `409` y el mensaje:

`El terreno no permite iniciar una siembra en su estado actual`.

### 3. Permisos del recorrido

Todas las rutas requieren autenticación. Para las operaciones de creación,
modificación y eliminación se aplican estos permisos:

| Módulo | Roles autorizados para modificar |
|---|---|
| Terrenos, cultivos y siembras | `administrador`, `tecnico` |
| Cosechas, costos y trazabilidad | `administrador`, `tecnico`, `operario` |
| Consultas de todos los módulos | Cualquier usuario autenticado |

El rol `productor` puede consultar el recorrido, pero no modificar estos
registros. Una operación sin permiso responde con estado `403` y el mensaje:

`No tienes permisos para realizar esta acción`.

Implementación: `backend/src/utils/resourceRoutes.js`,
`backend/src/middlewares/rbac.js` y las rutas de cada módulo.

### 4. Conteo de siembras activas en el resumen

El resumen ahora cuenta siembras con el estado real usado por el modelo:

```js
status: "activa"
```

Antes se buscaban los estados `sembrada` y `en_crecimiento`, que no existen en
el registro de siembras y podían producir un conteo incorrecto o igual a cero.

Implementación: `backend/src/modules/reportes/controller.js`.

#### Verificación

La suite actual del backend finaliza correctamente:

- 4 pruebas ejecutadas.
- 4 pruebas aprobadas.
- 0 pruebas fallidas.

La comprobación de las reglas que requieren datos persistidos debe hacerse
también durante la demostración del recorrido con MongoDB, usando:

1. Una siembra válida.
2. Una siembra que exceda el área disponible.
3. Una siembra sobre un terreno no permitido.
4. Una operación de modificación con un rol sin permiso.
5. La consulta del resumen para verificar `activeSowingCount`.

### Punto 4 - Demostración del backend

#### Alcance

Este entregable documenta la demostración funcional del backend para el punto
4 de la retroalimentación:

> Presentar el código base del backend, explicar su organización y demostrar
> el recorrido funcional de la API con MongoDB.

#### Código base demostrado

El backend fue desarrollado con Node.js, Express y Mongoose. Los módulos
principales se encuentran en `backend/src/modules` y están organizados por
dominio: autenticación, usuarios, terrenos, cultivos, siembras, cosechas,
inventario, costos, trazabilidad y reportes.

La configuración del servidor se encuentra en:

- `backend/src/app.js`: montaje de rutas, ruta `GET /health` y manejo central
  de errores.
- `backend/src/server.js`: conexión con MongoDB e inicio del servicio.
- `backend/src/config/db.js`: configuración de la conexión con Mongoose.
- `backend/src/config/env.js`: carga de puerto, URI de MongoDB y secreto JWT.
- `backend/src/middlewares`: autenticación, validación, control de roles y
  manejo de errores.
- `backend/src/utils/resourceRoutes.js`: generación reutilizable de rutas CRUD.
- `backend/src/modules`: esquemas de entrada, modelos, servicios y controladores
  de cada módulo.

La estructura completa y el funcionamiento de los endpoints están explicados
en `docs/explicacion-backend.md` y `backend/README.md`.

El recorrido implementado incluye once secciones funcionales: salud,
autenticación, perfil de usuario, terrenos, cultivos, siembras, cosechas,
inventario, costos, trazabilidad y reportes. Los módulos CRUD comparten
paginación con `page` y `limit`, autenticación JWT y respuestas normalizadas con
`data` y `pagination`. Los identificadores de MongoDB se validan como cadenas
hexadecimales de 24 caracteres.

Todos los recursos operativos contienen `ownerId`. Las consultas, modificaciones
y eliminaciones usan el usuario del token y impiden operar registros ajenos.
Las mutaciones aplican RBAC:

| Operaciones | Roles autorizados |
|---|---|
| Terrenos, cultivos, siembras e inventario | `administrador`, `tecnico` |
| Cosechas, costos y trazabilidad | `administrador`, `tecnico`, `operario` |
| Perfil y consultas generales | Usuario autenticado |

El perfil permite actualizar el nombre, pero no correo, contraseña, rol ni
estado. El registro asigna automáticamente el rol `productor` y no permite que
el cliente envíe otro rol.

#### Recorrido demostrable

Ejecute el backend desde la carpeta `backend`:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

El servidor debe quedar disponible en `http://localhost:3000`. Antes de iniciar
la demostración, MongoDB debe estar configurado en `MONGODB_URI` dentro de
`.env`. Todas las rutas operativas requieren el token obtenido al iniciar
sesión:

```text
Authorization: Bearer <accessToken>
```

El recorrido solicitado puede mostrarse en este orden:

1. `GET /health` confirma que el servicio está activo.
2. `POST /api/auth/register` crea un usuario con rol `productor`.
3. `POST /api/auth/login` genera el token JWT de acceso.
4. `GET /api/usuarios/me` consulta el perfil asociado al token.
5. `POST /api/terrenos` crea el terreno usado en la demostración.
6. `POST /api/cultivos` crea el cultivo.
7. `POST /api/siembras` relaciona el terreno con el cultivo y crea la siembra.
8. `POST /api/cosechas`, `POST /api/costos` y
   `POST /api/trazabilidad` registran el movimiento operativo.
9. `GET /api/trazabilidad/siembra/:sowingId` muestra la hoja de trazabilidad
   completa de una siembra.
10. `GET /api/reportes/resumen` presenta los indicadores calculados desde
    MongoDB.
11. Los métodos `PATCH` y `DELETE` pueden demostrarse sobre registros propios
    para mostrar actualización, respuestas `200` y las reglas de eliminación.

Los datos se aislan por `ownerId`, de modo que una cuenta no pueda consultar o
modificar registros que pertenecen a otra cuenta.

Las eliminaciones protegidas deben verificarse:

- No se puede eliminar un terreno o cultivo que tenga siembras asociadas.
- No se puede eliminar una siembra con cosechas, costos o eventos asociados.
- La cantidad del inventario no puede modificarse directamente; las entradas
  deben conservarse en `0` y evolucionar mediante movimientos trazables.
- Una siembra liquidada no puede volver a estados anteriores.

#### Verificación durante la demostración

Para demostrar las reglas principales, debe usarse el recorrido persistido en
MongoDB y observar las respuestas HTTP:

| Caso | Resultado esperado |
|---|---|
| Siembra válida dentro del área disponible | `201 Created` |
| Siembra cuyo área supera el área disponible | `400` y mensaje de área excedida |
| Siembra en terreno inactivo o con estado no permitido | `409` y mensaje de estado no permitido |
| Modificación realizada por un rol sin permiso | `403` y mensaje de permisos |
| Consulta del resumen con una siembra activa | `200 OK` y `activeSowingCount` mayor que cero |

### Punto 5 - Evidencias de prueba

#### Alcance

Este entregable recopila las evidencias verificables de las pruebas del
backend para el punto 5:

> Adjuntar evidencias de ejecución de las pruebas y de las respuestas de la
> API, indicando los casos positivos y negativos realizados.

#### Evidencia automática

La prueba automatizada se ejecuta desde la carpeta `backend`:

```powershell
npm test
```

La suite utiliza el ejecutor integrado de Node.js (`node --test`) y el archivo
`backend/tests/domain-validation.test.js`. En la ejecución realizada se
obtuvo:

```text
4 pruebas ejecutadas
4 pruebas aprobadas
0 pruebas fallidas
```

Las pruebas cubren:

1. Registro de usuarios sin permitir que el cliente indique su propio rol.
2. Validación de identificadores, área positiva y área mínima de una siembra.
3. Rechazo de cambios directos de cantidad y datos de propietario en inventario.
4. Aceptación de estados oficiales y rechazo de coordenadas o estados inválidos
   en terrenos.

#### Evidencia de pruebas de API

Las respuestas reales obtenidas con Postman están documentadas en
`docs/prueba de api.md`, que contiene 25 peticiones explícitas registradas con
`GET`, `POST`, `PATCH` y `DELETE`. La configuración usada fue:

- URL base: `http://localhost:3000`
- Formato: `application/json`
- Autenticación: `Authorization: Bearer <accessToken>`
- Alcance manual probado: 11 módulos o secciones, incluidas salud,
  autenticación, usuarios, terrenos, cultivos, siembras, cosechas, inventario,
  costos, trazabilidad y reportes.

Las pruebas manuales de Postman utilizaron métodos `GET`, `POST`, `PATCH` y
`DELETE`, según corresponda a cada módulo. Estas pruebas están documentadas
como evidencias de respuesta de la API, pero no forman parte de la suite
automática `npm test`. La suite automática contiene únicamente las 4 pruebas
unitarias descritas anteriormente.

#### Evidencia por módulo

La documentación `docs/prueba de api.md` registra las respuestas positivas y
negativas obtenidas en las pruebas manuales:

| Sección | Evidencias manuales principales |
|---|---|
| Salud | `GET /health` |
| Autenticación | Registro exitoso, duplicado y inicio de sesión |
| Usuarios | Consulta y actualización del perfil |
| Terrenos | Listado, creación, consulta, actualización y eliminación |
| Cultivos | Listado, creación y operaciones sobre un cultivo |
| Siembras | Listado, creación y operaciones sobre una siembra |
| Cosechas | Listado, creación y operaciones sobre una cosecha |
| Inventario | Listado, creación y operaciones sobre un artículo |
| Costos | Listado, creación y operaciones sobre un costo |
| Trazabilidad | Historial por siembra y CRUD de eventos |
| Reportes | Resumen de indicadores y existencias bajas |

Los casos negativos documentados incluyen registro duplicado y acceso protegido
sin token o con credenciales inválidas. Las reglas que dependen de MongoDB
—área disponible, estado del terreno, aislamiento por propietario, permisos por
rol y conteo de siembras activas— requieren datos persistidos y deben
evidenciarse durante la demostración manual, no en la suite actual.

Las evidencias positivas incluyen respuestas `200 OK` y `201 Created`; las
duplicaciones, datos inválidos y conflictos producen respuestas `4xx` con un
objeto `error`. Los casos visuales principales también están disponibles en el
PDF `api.pdf`.

#### Lista de evidencia mínima

Para entregar o presentar la revisión, conservar capturas o registros con:

1. Resultado de `npm test` mostrando 4 de 4 pruebas aprobadas.
2. `GET /health` con respuesta `200`.
3. Registro e inicio de sesión, incluyendo la recepción del token.
4. Creación válida de terreno, cultivo y siembra.
5. Rechazo de siembra por área excedida.
6. Rechazo de siembra por estado no permitido del terreno.
7. Respuesta `403` ante modificación con un rol sin permiso.
8. Respuesta del resumen con `activeSowingCount`.
9. Consulta de trazabilidad de una siembra creada.

### Punto 6 - Repositorio y documentación

Pendiente de integrar.
