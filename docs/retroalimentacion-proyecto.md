# Retroalimentación del proyecto

## Entregables

### Punto 1 - Acuerdo de roles y datos de la finca

Pendiente de integrar.

### Punto 2 - Recorrido funcional básico

Pendiente de integrar.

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

Pendiente de integrar.

### Punto 5 - Evidencias de prueba

Pendiente de integrar.

### Punto 6 - Repositorio y documentación

Pendiente de integrar.
