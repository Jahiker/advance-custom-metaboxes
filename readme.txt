=== Advance Custom Metaboxes ===
Contributors: jahiker
Tags: metaboxes, custom fields, post meta
Requires at least: 6.0
Tested up to: 6.5
Requires PHP: 8.0
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Genera metaboxes personalizados sin depender de ACF. Interfaz visual para crear campos y guardar el código PHP directamente en tu tema.

== Description ==

Advance Custom Metaboxes permite crear metaboxes personalizados desde una interfaz gráfica en el admin de WordPress.

Características:
* Interfaz visual para definir metaboxes y campos
* Generación automática de código PHP
* Guardado directo en el tema activo (inc/metaboxes/)
* Auto-inclusión en functions.php
* Gestión de archivos guardados (listar, eliminar)
* Sin dependencias externas de PHP

== Installation ==

1. Sube el plugin a /wp-content/plugins/
2. Activa el plugin desde el panel de WordPress
3. Ve a "Adv. Custom Metaboxes" en el menú admin

== Development Setup ==

El repositorio no incluye `node_modules/` ni `assets/build/` (están en .gitignore).
Para poner en marcha el plugin desde el repositorio sigue estos pasos:

= Requisitos =

* Node.js >= 18
* npm >= 9
* PHP >= 8.0
* WordPress >= 6.0

= Pasos para desarrollo local =

1. Clona el repositorio dentro de tu instalación de WordPress:

   cd wp-content/plugins/
   git clone <url-del-repo> advance-custom-metaboxes

2. Instala las dependencias del frontend:

   cd advance-custom-metaboxes
   npm install

3. Compila el frontend para producción:

   npm run build

   Esto genera los archivos en assets/build/:
   - assets/build/index.js
   - assets/build/index.css

4. Activa el plugin desde Plugins > Plugins instalados en el admin de WordPress.

5. Ve a "Adv. Custom Metaboxes" en el menú lateral del admin.

= Modo desarrollo con hot reload =

Si quieres iterar en el frontend sin hacer build manual cada vez:

   npm run dev

Ten en cuenta que en modo dev el servidor de Vite corre en localhost y no
integra directamente con WordPress. Para probar cambios en contexto real
usa `npm run build` después de cada modificación.

= Generar el .zip para instalación manual =

Si necesitas distribuir el plugin como archivo comprimido:

   cd wp-content/plugins/
   zip -r advance-custom-metaboxes.zip advance-custom-metaboxes \
     --exclude "*/node_modules/*" \
     --exclude "*/.git/*"

Luego instálalo desde Plugins > Añadir nuevo > Subir plugin.

= Permisos de escritura =

Para que el botón "Guardar en tema" funcione, el directorio del tema activo
debe tener permisos de escritura por el servidor web. En la mayoría de
instalaciones locales (Laravel Herd, Local, XAMPP) esto ya está habilitado.

En servidores de producción puede requerirse ajustar los permisos:

   chmod 755 wp-content/themes/<tu-tema>/

== Changelog ==

= 1.0.0 =
* Versión inicial
