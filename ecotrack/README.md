# EcoTrack - Prototipo Funcional

Sistema web de gestión de contenedores de reciclaje inteligentes para la **Municipalidad de Llay-Llay**.

## Cómo abrir el proyecto

1. Abre la carpeta `ecotrack` en **Visual Studio Code**.
2. Instala la extensión **Live Server** (recomendado) o cualquier servidor local.
3. Haz clic derecho en `index.html` → **Open with Live Server**.
4. O abre `index.html` directamente en el navegador (algunas funciones de almacenamiento funcionan igual).

## Credenciales de prueba

| Usuario  | Contraseña | Cargo                    |
|----------|------------|--------------------------|
| User01   | C123456    | Administrador Municipal  |
| User02   | C123456    | Supervisor Municipal     |

## Funcionalidades implementadas

- ✅ Página de inicio de sesión con validación
- ✅ Dashboard con tarjetas de contenedores (colores según nivel)
- ✅ Notificaciones simuladas (campana superior)
- ✅ Botón oculto "Generar Alerta" (esquina inferior izquierda) para pruebas
- ✅ Notificar recolector (simulación WhatsApp)
- ✅ CRUD completo de Recolectores + activar/desactivar alertas automáticas
- ✅ Página de Servicio Técnico con formulario de contacto
- ✅ Gestión de usuarios (crear, editar, eliminar, cambiar contraseña)
- ✅ Persistencia con **LocalStorage** (datos se mantienen al recargar)
- ✅ Diseño responsive (escritorio y móvil)
- ✅ Cerrar sesión

## Estructura del proyecto

```
ecotrack/
├── index.html          → Login
├── app.html            → Panel principal
├── css/
│   └── styles.css
├── js/
│   └── app.js
└── README.md
```

## Datos precargados

- 5 contenedores de ejemplo (plástico, vidrio, papel)
- 3 recolectores
- 2 usuarios

Los datos se pueden modificar, agregar o eliminar. Todo se guarda en LocalStorage del navegador.

## Notas

- Este es un **prototipo funcional**. No requiere backend ni conexión a internet.
- Las notificaciones de WhatsApp son **simuladas** (muestran un mensaje de confirmación).
- La estructura está lista para conectar una base de datos real en el futuro (reemplazando las funciones de LocalStorage).
- Para reiniciar los datos de prueba: abre la consola del navegador (F12) y ejecuta:
  ```js
  localStorage.clear();
  location.reload();
  ```

---
Desarrollado como prototipo para demostración municipal.