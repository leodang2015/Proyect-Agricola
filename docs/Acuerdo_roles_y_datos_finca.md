AgroControl · Gestión Agropecuaria

# 1. Acuerdo de roles y datos de la finca

Documento de análisis funcional y arquitectura · 1 de diciembre de 2026

Base de análisis: aplicación desplegada (agropecuaria-pink.vercel.app) y repositorio leodang2015/agropecuaria (proyecto AgroControl SENA ADSO).

## Propósito y alcance

Este acuerdo define quién puede ver y quién puede cambiar la información de una finca, cómo circula esa información entre el campo y la administración, y qué decisiones siguen abiertas. Para no confundir lo existente con lo deseable, cada punto se etiqueta así:

Implementado: verificado en el código del repositorio.

Propuesto: recomendación basada en buenas prácticas del dominio agropecuario; aún no existe en el proyecto.

| Lo que hoy existe en el proyecto (verificado en el código) • Dos roles: «cliente» (dueño de una o varias fincas) y «tecnico». Cualquier otro rol se convierte automáticamente en «cliente». • Alcance por finca: el cliente solo ve las fincas asociadas a su cuenta (campo fincaId/fincaIds); el técnico ve todas. • Módulos: Fincas, Terrenos y lotes, Cultivos (con ficha), Sensores, Clima, Alertas, Actividades, Producción y Quejas/solicitudes de soporte. • Datos en el navegador: toda la información se guarda en localStorage; no hay base de datos central ni sincronización entre dispositivos. Firebase figura como dependencia, pero no se usa en el código. • Autenticación local: correo y contraseña con PBKDF2 en el navegador; el acceso con Google es simulado. Las cuentas de demostración se crean al iniciar. • Bitácora de auditoría: existe y registra inicios de sesión y altas/actualizaciones principales (máximo 100 eventos, en localStorage), pero no tiene pantalla de consulta. • Exportación: solo un CSV de producción, disponible para el técnico. |
| --- |

# 1.1 Tabla de roles

La tabla describe el modelo de roles objetivo. La última columna indica cómo se relaciona con lo que ya existe.

| Rol | Puede consultar | Puede modificar | Estado en el sistema |
| --- | --- | --- | --- |
| Propietario / Administrador | Toda la información de sus fincas: lotes, cultivos, sensores, clima, alertas, actividades, producción, solicitudes, usuarios y bitácora. | Datos de la finca, usuarios y roles de su finca, producto principal, solicitudes de soporte. Aprueba o corrige registros de producción y cultivos. | Parcial. Hoy equivale al rol «cliente»: consulta su finca, agrega fincas, define el producto principal y crea solicitudes, pero no edita lotes, cultivos, actividades ni producción, ni gestiona usuarios. |
| Encargado / Mayordomo | Todo lo operativo de las fincas asignadas: lotes, cultivos, actividades, producción, alertas, sensores y clima. Sin datos de usuarios ni de costos o precios. | Programa y asigna actividades; registra y corrige cosechas; crea lotes y cultivos; atiende alertas; actualiza el estado de las solicitudes. | Propuesto. Sus funciones hoy las cubre el rol «tecnico». |
| Operario / Trabajador de campo | Sus actividades asignadas, los lotes y alertas de su finca, y el clima. | Registra actividades realizadas, cosechas y observaciones en campo. No edita ni elimina registros ya cerrados. | Propuesto. No existe; hoy tendría que usar la cuenta de un técnico. |
| Técnico / Veterinario / Agrónomo | Todas las fincas que atiende: lotes, cultivos, sensores, clima, alertas, actividades, producción y solicitudes. | Cultivos y ficha técnica, actividades, riego, producción, alertas y estado de solicitudes. Exporta el CSV de producción. | Implementado como rol «tecnico»: opera todas las fincas, sin restricción por finca asignada. |
| Consulta / Auditor | Lectura de módulos y reportes de las fincas autorizadas, más la bitácora de cambios. | Nada. Solo exporta reportes. | Propuesto. No existe rol de solo lectura. |

## Permisos actuales por rol (resumen verificado)

| Acción | Cliente | Técnico |
| --- | --- | --- |
| Ver fincas | Solo las asignadas | Todas |
| Crear finca | Sí (se agrega a su cuenta) | Sí |
| Crear lote / programar riego | No | Sí |
| Crear y editar cultivo | No | Sí |
| Registrar actividad | No | Sí |
| Registrar y editar cosecha | No | Sí |
| Resolver alertas | No | Sí (la alerta se elimina de la lista) |
| Exportar CSV de producción | No | Sí |
| Crear solicitud de soporte / queja | Sí | No |
| Cambiar estado de solicitudes | No | Sí |
| Definir producto principal de la finca | Sí | No |

Nota: estas restricciones se aplican solo en la interfaz del navegador. Sin servidor, no hay control de acceso que pueda exigirse de forma segura.

# 1.2 Cómo compartirán la información de una finca

## Unidad de compartición: la finca

Toda la información se organiza alrededor de la finca (terreno). Lotes, cultivos, sensores, alertas, actividades y producción se vinculan a ella, directamente o por el lote, y el sistema ya filtra los registros por finca según el usuario. Regla propuesta: una persona ve únicamente las fincas en las que está invitada, con un rol por finca. Así, una misma persona puede ser Propietario en una finca y Consulta en otra.

## Visibilidad de los datos

| Tipo de dato | Quién lo ve (regla propuesta) |
| --- | --- |
| Operativos (lotes, cultivos, actividades, clima, sensores, alertas) | Todos los roles con acceso a esa finca. |
| Producción: cantidades, calidad y rendimiento | Propietario, Encargado, Técnico y Auditor. El Operario solo ve lo que él mismo registra. |
| Compradores de destino y condiciones comerciales | Propietario y Auditor. Ocultos para Operario; a decidir para Encargado y Técnico. |
| Usuarios, roles y datos personales (documento, teléfono, correo) | Solo Propietario/Administrador. Los demás ven nombre y rol. |
| Solicitudes de soporte | Quien la creó, el Propietario y el Técnico responsable. |
| Bitácora de cambios | Propietario y Auditor. |

## Sincronización entre campo y administración

Implementado: cada navegador guarda su propia copia de los datos en localStorage. Lo que un operario registre en su celular no llega a la administración, y viceversa. Hoy el sistema funciona como demostración de un solo usuario por dispositivo.

Propuesto para compartir una finca de verdad:

Base de datos central con autenticación real y reglas de acceso aplicadas en el servidor (Firebase ya figura en el proyecto; también es válida una API propia con base de datos relacional).

Registro en campo con o sin señal: el operario guarda localmente y el sistema envía los cambios cuando recupera conexión, con fecha, hora y autor de cada registro.

Regla ante conflictos: si dos personas editan lo mismo, se conserva la edición más reciente y la anterior queda en la bitácora; los registros cerrados solo los modifica un rol superior.

Avisos: las alertas y los cambios relevantes llegan a Propietario y Encargado dentro de la aplicación.

## Intercambio externo: reportes y exportaciones

Implementado: un CSV de producción (fecha, lote, cantidad, unidad, comprador), solo para el técnico y limitado a los registros visibles. No hay exportación de otros módulos ni reportes en PDF.

Propuesto:

Exportar a CSV o PDF los reportes de producción, actividades por lote y alertas, con la finca, el período y el usuario que lo generó.

Permitir exportar solo a roles autorizados; cada exportación queda en la bitácora.

Ocultar o permitir omitir datos sensibles (compradores, precios, datos personales) en los reportes que van a terceros.

Para auditorías, certificaciones o entidades externas: acceso de solo lectura con rol Consulta/Auditor, con vencimiento y revocable, en lugar de enviar archivos sueltos.

## Trazabilidad de cambios

Implementado: existe una bitácora con fecha, usuario, módulo, acción y detalle. Registra inicios de sesión y el alta de fincas, lotes, cultivos, actividades y cosechas, la programación de riego y la actualización de cosechas y cultivos. Tiene límites claros:

No tiene pantalla de consulta y se guarda en el navegador, limitada a los últimos 100 eventos.

No registra la resolución de alertas (que se eliminan de la lista), los cambios de estado de solicitudes, el cambio de producto principal ni las exportaciones.

Guarda el nombre del usuario, no su identificador, y no conserva el valor anterior ni el nuevo de cada campo.

Propuesto: bitácora centralizada e inalterable, con identificador de usuario, rol, finca, valor anterior y nuevo, y visible para Propietario y Auditor. Las alertas resueltas pasan a estado «resuelta» con responsable y fecha, sin borrarse. Las anulaciones de cosechas o actividades se hacen con motivo escrito, no con eliminación.

# 1.3 Decisiones pendientes

Cada decisión necesita un responsable y una fecha. Las de tipo «Técnica» condicionan a las demás, por eso conviene resolverlas primero.

| # | Decisión | Opciones o puntos a definir | Tipo |
| --- | --- | --- | --- |
| 1 | ¿Qué roles tendrá el sistema? | Mantener «cliente» y «técnico» o adoptar los cinco roles de este documento. Definir si «cliente» pasa a llamarse Propietario/Administrador. | Negocio |
| 2 | ¿Dónde se guardan los datos? | Pasar de localStorage a una base central (Firebase u otra). Sin esto no hay finca compartida ni permisos seguros. | Técnica |
| 3 | ¿Cómo se autentica la gente? | Reemplazar el acceso local y el Google simulado por autenticación real; definir política de contraseñas, recuperación de cuenta y desactivación de usuarios. | Técnica |
| 4 | ¿Quién crea usuarios y asigna roles? | Hoy cualquiera se registra como «cliente». Definir invitación por el Propietario, aprobación previa o alta por un administrador de la plataforma. | Operativa |
| 5 | ¿Un usuario puede tener distintos roles según la finca? | Rol único por usuario o rol por finca. Se recomienda rol por finca. | Técnica |
| 6 | ¿Qué fincas atiende cada técnico? | Hoy el técnico ve todas. Definir asignación por finca y si requiere autorización del Propietario. | Negocio |
| 7 | ¿Puede el propietario editar los datos operativos? | Hoy el cliente no edita lotes, cultivos ni producción. Definir si lo hace directamente, aprueba lo registrado o solo consulta. | Negocio |
| 8 | ¿Qué datos comerciales se protegen? | Compradores, precios y condiciones: definir qué roles los ven y cuáles quedan fuera de los reportes. | Negocio |
| 9 | ¿Cómo se registra en campo sin señal? | Definir si se exige uso sin conexión, cómo se sincroniza y cómo se resuelven conflictos. | Técnica |
| 10 | ¿Qué se audita y por cuánto tiempo? | Alcance de la bitácora (lecturas y exportaciones incluidas), tiempo de conservación y quién puede consultarla. | Técnica |
| 11 | ¿Qué reportes se exportan y a quién? | Formatos (CSV, PDF), módulos incluidos, periodicidad y si se permiten enlaces de solo lectura para terceros (auditores, compradores, certificadoras). | Operativa |
| 12 | ¿Qué pasa con los registros cerrados o eliminados? | Definir si se permite editar o borrar, bajo qué rol, con qué motivo y cómo se reflejan en la bitácora; incluir las alertas resueltas. | Operativa |
| 13 | ¿Cómo se tratan los datos personales? | Autorización de tratamiento de datos, retención y baja de usuarios, conforme a la Ley 1581 de 2012 (Colombia). Validar con asesoría legal. | Negocio |
| 14 | ¿Quién es el propietario de los datos de la finca? | Definir qué ocurre si la finca cambia de dueño, si un técnico deja de atenderla o si se cancela la cuenta (entrega y borrado de datos). | Negocio |

| Siguiente paso sugerido Validar este acuerdo con los integrantes del proyecto y con un propietario de finca real. Primero resolver las decisiones 1, 2, 3 y 5 (roles, almacenamiento, autenticación y alcance por finca), porque de ellas depende el resto del modelo de permisos. |
| --- |
