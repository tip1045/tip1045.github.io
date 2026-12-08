# OPOS

Plataforma personal para oposiciones de Policía Local y Guardia Urbana de Cataluña.

## Arquitectura

- `index.html`: interfaz y lógica de test, administradas en GitHub. Desde GitHub Pages muestra un acceso a la aplicación privada; desde Apps Script usa `google.script.run`.
- `apps-script/Code.gs`: código de servidor de referencia (sin identificador privado). El backend privado de Google Apps Script lee y escribe el banco de Google Sheets y obtiene la interfaz de la rama main al cargar la web.
- El acceso a Apps Script debe mantenerse **Solo yo**. Nunca publicar el banco ni tokens, credenciales, respuestas de usuario o historial en este repositorio.

## Configuración inicial del servidor

En el proyecto existente de Apps Script, guardar el identificador de la hoja de cálculo en la propiedad de script `BANCO_ID` y sustituir el código por el archivo de servidor. Crear una nueva versión de la implementación existente y autorizar UrlFetchApp. No es necesario crear una implementación pública ni cambiar la URL privada.

Los cambios de interfaz en `index.html` se aplican al volver a abrir la aplicación privada (puede haber caché temporal de GitHub). Los cambios en funciones de servidor sí requieren actualizar la implementación de Apps Script o configurar un despliegue autenticado aparte.

## Funciones

Tests inmediatos y simulacros, filtros, repaso de errores, preguntas repetidas, casos prácticos, guardado de sesiones en bloque y explicaciones bajo demanda con ChatGPT. Se conservan las respuestas oficiales y las marcas de vigencia del banco.
