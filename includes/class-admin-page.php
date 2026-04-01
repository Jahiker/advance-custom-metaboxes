<?php
defined('ABSPATH') || exit;

class ACM_Admin_Page {
    public function init() {
        add_action('admin_menu', [$this, 'register_menu']);
        add_action('admin_enqueue_scripts', [$this, 'enqueue_assets']);
    }

    public function register_menu() {
        add_menu_page(
            __('Advance Custom Metaboxes', 'advance-custom-metaboxes'),
            __('Adv. Custom Metaboxes', 'advance-custom-metaboxes'),
            'manage_options',
            'advance-custom-metaboxes',
            [$this, 'render_page'],
            'dashicons-layout',
            30
        );
    }

    public function render_page() {
        echo '<div id="acm-root"></div>';
    }

    public function enqueue_assets($hook) {
        if ($hook !== 'toplevel_page_advance-custom-metaboxes') return;

        wp_enqueue_script(
            'acm-app',
            ACM_URL . 'assets/build/index.js',
            [],
            ACM_VERSION,
            true
        );

        wp_enqueue_style(
            'acm-style',
            ACM_URL . 'assets/build/index.css',
            [],
            ACM_VERSION
        );

        wp_localize_script('acm-app', 'ACM', [
            'nonce'      => wp_create_nonce('wp_rest'),
            'rest_url'   => rest_url('acm/v1'),
            'theme_path' => get_stylesheet_directory(),
            'theme_name' => wp_get_theme()->get('Name'),
            'can_write'  => wp_is_writable(get_stylesheet_directory()),
        ]);
    }
}
