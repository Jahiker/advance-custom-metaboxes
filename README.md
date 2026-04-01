# Advance Custom Metaboxes

Genera metaboxes personalizados sin depender de ACF. Interfaz visual para crear campos y guardar el código PHP directamente en tu tema.

- **Version:** 1.0.0
- **Requires WordPress:** 6.0+
- **Requires PHP:** 8.0+
- **License:** GPLv2 or later

---

## Descripción

Advance Custom Metaboxes permite crear metaboxes personalizados desde una interfaz gráfica en el admin de WordPress.

**Características:**

- Interfaz visual para definir metaboxes y campos
- Generación automática de código PHP
- Guardado directo en el tema activo (`inc/metaboxes/`)
- Auto-inclusión en `functions.php`
- Gestión de archivos guardados (listar, eliminar)
- Sin dependencias externas de PHP

---

## Instalación rápida

1. Sube la carpeta del plugin a `/wp-content/plugins/`
2. Activa el plugin desde **Plugins > Plugins instalados**
3. Ve a **Adv. Custom Metaboxes** en el menú lateral del admin

---

## Development Setup

El repositorio no incluye `node_modules/` ni `assets/build/` (están en `.gitignore`).  
Para poner en marcha el plugin desde el repositorio sigue estos pasos.

### Requisitos

| Herramienta | Versión mínima |
|-------------|---------------|
| Node.js     | 18            |
| npm         | 9             |
| PHP         | 8.0           |
| WordPress   | 6.0           |

### Pasos para desarrollo local

**1. Clona el repositorio dentro de tu instalación de WordPress:**

```bash
cd wp-content/plugins/
git clone <url-del-repo> advance-custom-metaboxes
```

**2. Instala las dependencias del frontend:**

```bash
cd advance-custom-metaboxes
npm install
```

**3. Compila el frontend para producción:**

```bash
npm run build
```

Esto genera los archivos compilados en `assets/build/`:

```
assets/build/
├── index.js
└── index.css
```

**4.** Activa el plugin desde **Plugins > Plugins instalados** en el admin de WordPress.

**5.** Ve a **Adv. Custom Metaboxes** en el menú lateral del admin.

---

### Modo desarrollo

Si quieres iterar en el frontend sin hacer build manual cada vez:

```bash
npm run dev
```

> **Nota:** En modo dev el servidor de Vite corre en localhost y no integra directamente con WordPress. Para probar cambios en contexto real usa `npm run build` después de cada modificación.

---

### Generar el `.zip` para instalación manual

```bash
cd wp-content/plugins/
zip -r advance-custom-metaboxes.zip advance-custom-metaboxes \
  --exclude "*/node_modules/*" \
  --exclude "*/.git/*"
```

Luego instálalo desde **Plugins > Añadir nuevo > Subir plugin**.

---

### Permisos de escritura

Para que el botón **"Guardar en tema"** funcione, el directorio del tema activo debe tener permisos de escritura por el servidor web. En la mayoría de instalaciones locales (Laravel Herd, Local, XAMPP) esto ya está habilitado.

En servidores de producción puede requerirse ajustar los permisos:

```bash
chmod 755 wp-content/themes/<tu-tema>/
```

---

## Changelog

### 1.0.0
- Versión inicial
