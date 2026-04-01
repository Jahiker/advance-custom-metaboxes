<?php
/**
 * Plugin Name: Advance Custom Metaboxes
 * Plugin URI:  https://github.com/tu-usuario/advance-custom-metaboxes
 * Description: Genera metaboxes personalizados sin depender de ACF. Interfaz visual para crear campos y guardar el código PHP directamente en tu tema.
 * Version:     1.0.0
 * Author:      Jahiker Rojas
 * License:     GPL-2.0+
 * Text Domain: advance-custom-metaboxes
 */

defined('ABSPATH') || exit;

define('ACM_VERSION', '1.0.0');
define('ACM_PATH', plugin_dir_path(__FILE__));
define('ACM_URL', plugin_dir_url(__FILE__));

require_once ACM_PATH . 'includes/class-admin-page.php';
require_once ACM_PATH . 'includes/class-rest-api.php';
require_once ACM_PATH . 'includes/class-file-writer.php';

function acm_init() {
    $admin = new ACM_Admin_Page();
    $admin->init();

    $api = new ACM_Rest_API();
    $api->init();
}
add_action('plugins_loaded', 'acm_init');
