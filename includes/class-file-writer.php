<?php
defined('ABSPATH') || exit;

class ACM_File_Writer {
    private string $base_dir;

    public function __construct() {
        $this->base_dir = get_stylesheet_directory() . '/inc/metaboxes/';
    }

    public function write(string $filename, string $code): string|WP_Error {
        if (!str_ends_with($filename, '.php')) {
            $filename .= '.php';
        }

        if (!file_exists($this->base_dir)) {
            wp_mkdir_p($this->base_dir);
        }

        if (!wp_is_writable($this->base_dir)) {
            return new WP_Error('not_writable', 'El directorio inc/metaboxes/ no tiene permisos de escritura.', ['status' => 500]);
        }

        global $wp_filesystem;
        if (empty($wp_filesystem)) {
            require_once ABSPATH . 'wp-admin/includes/file.php';
            WP_Filesystem();
        }

        $full_path = $this->base_dir . $filename;
        $written   = $wp_filesystem->put_contents($full_path, $code, FS_CHMOD_FILE);

        if (!$written) {
            return new WP_Error('write_failed', 'No se pudo escribir el archivo.', ['status' => 500]);
        }

        $this->maybe_add_require($filename);

        return $full_path;
    }

    public function list_files(): array {
        if (!file_exists($this->base_dir)) return [];

        $files = glob($this->base_dir . '*.php');
        if (!$files) return [];

        return array_map(function($f) {
            return [
                'filename' => basename($f),
                'size'     => filesize($f),
                'modified' => filemtime($f),
            ];
        }, $files);
    }

    public function delete(string $filename): bool|WP_Error {
        $full_path = $this->base_dir . $filename;

        if (!file_exists($full_path)) {
            return new WP_Error('not_found', 'Archivo no encontrado.', ['status' => 404]);
        }

        global $wp_filesystem;
        if (empty($wp_filesystem)) {
            require_once ABSPATH . 'wp-admin/includes/file.php';
            WP_Filesystem();
        }

        $wp_filesystem->delete($full_path);
        return true;
    }

    private function maybe_add_require(string $filename): void {
        $functions_php = get_stylesheet_directory() . '/functions.php';
        $require_line  = "require_once get_stylesheet_directory() . '/inc/metaboxes/{$filename}';";

        if (!file_exists($functions_php)) return;

        $contents = file_get_contents($functions_php);

        if (str_contains($contents, $filename)) return;

        file_put_contents($functions_php, "\n" . $require_line . "\n", FILE_APPEND);
    }
}
