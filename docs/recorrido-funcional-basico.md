# Recorrido funcional básico: terreno, cultivo y siembra

Esta guía describe cómo demostrar el ingreso al sistema y registrar y consultar
un terreno, un cultivo y una siembra asociada a ambos mediante Postman.

## 1. Preparar el backend y Postman

1. Verifica que MongoDB esté activo y que `backend/.env` tenga configurados
   `MONGODB_URI` y `JWT_SECRET`.
2. Desde la carpeta `backend`, inicia el servidor:

   ```powershell
   npm run dev
   ```

3. En Postman define `baseUrl` como `http://localhost:3000`.
4. Para las solicitudes con autenticación, envía el encabezado:

   ```text
   Authorization: Bearer <token>
   ```

   Puedes guardar el token en una variable de Postman llamada `token` y usar
   `Bearer {{token}}`.

## 2. Ingresar al sistema

Si el servidor está activo, comprueba primero su disponibilidad:

- Método: `GET`
- URL: `{{baseUrl}}/health`
- Autenticación: no requiere
- Resultado esperado: `200 OK`

Inicia sesión con una cuenta autorizada:

- Método: `POST`
- URL: `{{baseUrl}}/api/auth/login`
- Cuerpo (JSON):

  ```json
  {
    "email": "<correo de la cuenta>",
    "password": "<contraseña>"
  }
  ```

- Resultado esperado: `200 OK`, con `data.accessToken` y los datos del usuario.

Copia `data.accessToken` a la variable `token`. Luego consulta el perfil:

- Método: `GET`
- URL: `{{baseUrl}}/api/usuarios/me`
- Encabezado: `Authorization: Bearer {{token}}`
- Resultado esperado: `200 OK`.

El usuario debe tener rol `administrador` o `tecnico` para crear el terreno,
el cultivo y la siembra. El registro público asigna el rol `productor`, que
puede consultar, pero no crear estos recursos. Si se registra una cuenta nueva,
se necesita iniciar sesión después con una cuenta autorizada para continuar.

## 3. Registrar y consultar el terreno

Crea un terreno disponible y activo:

- Método: `POST`
- URL: `{{baseUrl}}/api/terrenos`
- Encabezado: `Authorization: Bearer {{token}}`
- Cuerpo (JSON):

  ```json
  {
    "name": "Lote demostracion",
    "location": "Finca El Prado",
    "areaHectares": 2.5,
    "description": "Lote para el recorrido funcional",
    "status": "disponible",
    "active": true
  }
  ```

- Resultado esperado: `201 Created`.

Guarda el valor `data._id` en una variable `terrainId`. Consulta el registro:

- Método: `GET`
- URL: `{{baseUrl}}/api/terrenos/{{terrainId}}`
- Encabezado: `Authorization: Bearer {{token}}`
- Resultado esperado: `200 OK`, con el nombre, área, estado disponible e ID
  del terreno.

## 4. Registrar y consultar el cultivo

Crea el cultivo:

- Método: `POST`
- URL: `{{baseUrl}}/api/cultivos`
- Encabezado: `Authorization: Bearer {{token}}`
- Cuerpo (JSON):

  ```json
  {
    "name": "Maiz",
    "variety": "ICA V109",
    "cycleDays": 120,
    "description": "Cultivo para el recorrido funcional",
    "active": true
  }
  ```

- Resultado esperado: `201 Created`.

Guarda `data._id` en la variable `cropId`. Consulta el cultivo:

- Método: `GET`
- URL: `{{baseUrl}}/api/cultivos/{{cropId}}`
- Encabezado: `Authorization: Bearer {{token}}`
- Resultado esperado: `200 OK`, con el nombre, variedad e ID del cultivo.

## 5. Registrar y consultar la siembra relacionada

Crea la siembra usando los IDs recién guardados. El área sembrada del ejemplo
es menor que las 2.5 hectáreas del terreno:

- Método: `POST`
- URL: `{{baseUrl}}/api/siembras`
- Encabezado: `Authorization: Bearer {{token}}`
- Cuerpo (JSON):

  ```json
  {
    "terrainId": "{{terrainId}}",
    "cropId": "{{cropId}}",
    "areaHectares": 1.25,
    "plantedAt": "2026-12-14",
    "expectedHarvestAt": "2027-04-14",
    "status": "activa",
    "notes": "Siembra del recorrido funcional"
  }
  ```

- Resultado esperado: `201 Created`.

Guarda `data._id` en `sowingId` y consulta la siembra:

- Método: `GET`
- URL: `{{baseUrl}}/api/siembras/{{sowingId}}`
- Encabezado: `Authorization: Bearer {{token}}`
- Resultado esperado: `200 OK`.

En `data` verifica que:

- `terrainId._id` sea igual a `{{terrainId}}` y que el terreno tenga el nombre
  usado en el paso 3.
- `cropId._id` sea igual a `{{cropId}}` y que el cultivo tenga el nombre usado
  en el paso 4.
- `areaHectares`, `plantedAt` y `status` correspondan a los datos enviados.

La API devuelve estas referencias pobladas al consultar la siembra. Al crear
una siembra activa, el estado del terreno cambia automáticamente a
`sembrado`. Confírmalo consultando otra vez:

- Método: `GET`
- URL: `{{baseUrl}}/api/terrenos/{{terrainId}}`
- Resultado esperado: `200 OK`, con `status: "sembrado"`.

## 6. Evidencias para presentar

Captura las respuestas de Postman que muestren:

1. Inicio de sesión exitoso y perfil con rol autorizado.
2. `201 Created` al crear el terreno y `200 OK` al consultarlo.
3. `201 Created` al crear el cultivo y `200 OK` al consultarlo.
4. `201 Created` al crear la siembra y `200 OK` al consultarla, mostrando los
   IDs y nombres relacionados.
5. Consulta final del terreno con estado `sembrado`.

No incluyas el token completo ni la contraseña en las capturas compartidas.
Usa en cada solicitud los IDs devueltos por tu propia ejecución. Si se recibe
`403`, revisa que el usuario tenga rol `administrador` o `tecnico`; si se
recibe `409`, comprueba que el terreno esté activo y en un estado que permita
sembrar.
