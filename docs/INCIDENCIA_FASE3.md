# Incidencia documentada — Error 401 al guardar

## Síntoma

Al probar una operación de escritura desde el Frontend, la API rechazaba la
petición y la interfaz mostraba el aviso de clave incorrecta o ausente (401).

## Evidencia en los logs

El Backend registra cada petición con método, ruta, código y duración. La
prueba reproducible en local dejó esta línea:

```text
POST /videojuegos -> 401 (33 ms)
```

La petición llegaba a la ruta correcta, pero era rechazada antes de ejecutar
la escritura.

## Causa

La cabecera `x-api-key` enviada desde el Frontend no coincidía con el valor de
`API_KEY` configurado en el Backend. El middleware `requiereClave` devuelve
401 cuando la clave falta o no es válida.

## Solución

1. Revisar en Render que `API_KEY` esté configurada.
2. Escribir en el Frontend exactamente la misma clave (sin espacios).
3. Volver a probar la operación.
4. Comprobar que el log cambia a `201` en un POST o `200` en un PATCH.

## Cómo localizarla en Render

1. Abrir el servicio del Backend en Render.
2. Entrar en **Logs**.
3. Buscar la línea `POST /videojuegos -> 401`.
4. Comprobar las variables de entorno del servicio y la clave introducida en
   la interfaz.

## Prevención

- Usar una clave distinta en local y en producción.
- No publicar la clave en capturas, README ni memoria.
- Si se cambia `API_KEY` en Render, actualizarla también en la interfaz.
- Mantener el log de peticiones: no muestra cabeceras ni cuerpos, así que no
  expone la clave.

> Esta incidencia se reprodujo en local antes del despliegue. En Render se
> consulta en el mismo apartado de Logs y sirve como evidencia para la memoria
> y la defensa.
