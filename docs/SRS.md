# Especificación de Requerimientos de Software

## RF-017 - Gestión de cultivos y registro de siembras

El sistema debe permitir registrar una siembra vinculada a un cultivo y a un terreno autorizado. La siembra debe iniciar en estado activa.

### Restricciones

- El área sembrada no puede superar el área disponible del terreno.
- El terreno debe permitir siembra según su estado operativo.
- El área mínima admitida es de 50 m², equivalente a `0.005` hectáreas.
- Esta restricción corresponde a un sistema destinado a cultivos bajo cubierta o cultivos protegidos.