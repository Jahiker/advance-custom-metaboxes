<?php
defined('ABSPATH') || exit;

class ACM_Rest_API {
    public function init() {
        add_action('rest_api_init', [$this, 'register_routes']);
    }

    public function register_routes() {
        register_rest_route('acm/v1', '/save', [
            'methods'             => 'POST',
            'callback'            => [$this, 'save_file'],
            'permission_callback' => function() {
                return current_user_can('manage_options');
            },
        ]);

        register_rest_route('acm/v1', '/list', [
            'methods'             => 'GET',
            'callback'            => [$this, 'list_files'],
            'permission_callback' => function() {
                return current_user_can('manage_options');
            },
        ]);

        register_rest_route('acm/v1', '/delete', [
            'methods'             => 'POST',
            'callback'            => [$this, 'delete_file'],
            'permission_callback' => function() {
                return current_user_can('manage_options');
            },
        ]);
    }

    public function save_file(WP_REST_Request $request) {
        $filename = sanitize_file_name($request->get_param('filename'));
        $code     = $request->get_param('code');

        if (empty($filename) || empty($code)) {
            return new WP_Error('missing_params', 'Faltan parámetros.', ['status' => 400]);
        }

        $writer = new ACM_File_Writer();
        $result = $writer->write($filename, $code);

        if (is_wp_error($result)) {
            return $result;
        }

        return rest_ensure_response([
            'success' => true,
            'path'    => $result,
            'message' => "Archivo guardado en inc/metaboxes/{$filename}",
        ]);
    }

    public function list_files() {
        $writer = new ACM_File_Writer();
        return rest_ensure_response($writer->list_files());
    }

    public function delete_file(WP_REST_Request $request) {
        $filename = sanitize_file_name($request->get_param('filename'));
        $writer   = new ACM_File_Writer();
        $result   = $writer->delete($filename);

        if (is_wp_error($result)) return $result;

        return rest_ensure_response(['success' => true]);
    }
}
