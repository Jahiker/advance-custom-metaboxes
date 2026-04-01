import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Trash2,
  Code,
  Eye,
  Save,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Layout,
  FileCode,
  RefreshCw,
  X,
  GripVertical,
} from 'lucide-react';

// ─── WordPress config ────────────────────────────────────────────────────────
const WP = window.ACM || { nonce: '', rest_url: '', theme_name: '', can_write: false };

// ─── Field type catalogue ────────────────────────────────────────────────────
const FIELD_TYPES = [
  { value: 'text',     label: 'Texto' },
  { value: 'textarea', label: 'Área de texto' },
  { value: 'number',   label: 'Número' },
  { value: 'email',    label: 'Email' },
  { value: 'url',      label: 'URL' },
  { value: 'date',     label: 'Fecha' },
  { value: 'select',   label: 'Select' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'radio',    label: 'Radio' },
  { value: 'image',    label: 'Imagen (Media)' },
  { value: 'color',    label: 'Color' },
  { value: 'wysiwyg',  label: 'Editor WYSIWYG' },
];

const POST_TYPES = [
  { value: 'post',    label: 'Entradas (post)' },
  { value: 'page',    label: 'Páginas (page)' },
  { value: 'product', label: 'WooCommerce (product)' },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 9);

const slugify = (str) =>
  str
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '');

const defaultField = () => ({
  id: uid(),
  key: '',
  label: '',
  type: 'text',
  description: '',
  required: false,
  options: '',      // for select / radio
  default: '',
});

const defaultMeta = () => ({
  id: uid(),
  metabox_id: '',
  title: '',
  post_types: ['post'],
  context: 'normal',
  priority: 'default',
  fields: [defaultField()],
});

// ─── PHP Code Generator ───────────────────────────────────────────────────────
function generatePHP(meta) {
  const safeId    = meta.metabox_id || 'my_metabox';
  const safeTitle = meta.title || 'My Metabox';
  const postTypes = meta.post_types.length ? meta.post_types : ['post'];
  const fields    = meta.fields.filter(f => f.key);

  const renderField = (f) => {
    const key   = f.key;
    const label = f.label || key;
    const desc  = f.description ? `\n        <p class="description">${f.description}</p>` : '';
    const req   = f.required ? ' <span style="color:red">*</span>' : '';

    switch (f.type) {
      case 'textarea':
        return `
    // ${label}
    $val_${key} = get_post_meta( $post->ID, '${key}', true );
    echo '<p>';
    echo '<label for="${key}"><strong>${label}${req}</strong></label><br>';
    echo '<textarea id="${key}" name="${key}" rows="4" style="width:100%">' . esc_textarea( $val_${key} ) . '</textarea>';${desc ? `\n    echo '${desc}';` : ''}
    echo '</p>';`;

      case 'select': {
        const opts = f.options.split('\n').map(o => o.trim()).filter(Boolean);
        const optLines = opts.map(o => {
          const [v, l] = o.includes(':') ? o.split(':').map(s => s.trim()) : [o, o];
          return `        echo '<option value="${v}" ' . selected( $val_${key}, '${v}', false ) . '>${l}</option>';`;
        }).join('\n');
        return `
    // ${label}
    $val_${key} = get_post_meta( $post->ID, '${key}', true );
    echo '<p>';
    echo '<label for="${key}"><strong>${label}${req}</strong></label><br>';
    echo '<select id="${key}" name="${key}">';
    echo '<option value="">— Seleccionar —</option>';
${optLines}
    echo '</select>';${desc ? `\n    echo '${desc}';` : ''}
    echo '</p>';`;
      }

      case 'checkbox':
        return `
    // ${label}
    $val_${key} = get_post_meta( $post->ID, '${key}', true );
    echo '<p>';
    echo '<label>';
    echo '<input type="checkbox" name="${key}" value="1" ' . checked( $val_${key}, '1', false ) . '> ';
    echo '<strong>${label}${req}</strong>';
    echo '</label>';${desc ? `\n    echo '${desc}';` : ''}
    echo '</p>';`;

      case 'radio': {
        const opts = f.options.split('\n').map(o => o.trim()).filter(Boolean);
        const optLines = opts.map(o => {
          const [v, l] = o.includes(':') ? o.split(':').map(s => s.trim()) : [o, o];
          return `    echo '<label><input type="radio" name="${key}" value="${v}" ' . checked( $val_${key}, '${v}', false ) . '> ${l}</label> ';`;
        }).join('\n');
        return `
    // ${label}
    $val_${key} = get_post_meta( $post->ID, '${key}', true );
    echo '<p><strong>${label}${req}</strong><br>';
${optLines}
    echo '</p>';`;
      }

      case 'image':
        return `
    // ${label} (Media Upload)
    $val_${key} = get_post_meta( $post->ID, '${key}', true );
    echo '<p>';
    echo '<label for="${key}_button"><strong>${label}${req}</strong></label><br>';
    echo '<input type="hidden" id="${key}" name="${key}" value="' . esc_attr( $val_${key} ) . '">';
    if ( $val_${key} ) {
        echo '<img src="' . esc_url( wp_get_attachment_url( $val_${key} ) ) . '" style="max-width:200px;display:block;margin:8px 0">';
    }
    echo '<button type="button" id="${key}_button" class="button">' . __( 'Seleccionar imagen', 'textdomain' ) . '</button> ';
    echo '<button type="button" id="${key}_remove" class="button button-secondary">' . __( 'Quitar', 'textdomain' ) . '</button>';${desc ? `\n    echo '${desc}';` : ''}
    echo '</p>';`;

      case 'color':
        return `
    // ${label}
    $val_${key} = get_post_meta( $post->ID, '${key}', true );
    echo '<p>';
    echo '<label for="${key}"><strong>${label}${req}</strong></label><br>';
    echo '<input type="color" id="${key}" name="${key}" value="' . esc_attr( $val_${key} ?: '${f.default || '#000000'}' ) . '">';${desc ? `\n    echo '${desc}';` : ''}
    echo '</p>';`;

      case 'wysiwyg':
        return `
    // ${label}
    $val_${key} = get_post_meta( $post->ID, '${key}', true );
    echo '<p><strong>${label}${req}</strong></p>';
    wp_editor( $val_${key}, '${key}', [ 'textarea_name' => '${key}', 'media_buttons' => true, 'teeny' => false ] );${desc ? `\n    echo '<p class="description">${f.description}</p>';` : ''}`;

      default: // text, number, email, url, date
        return `
    // ${label}
    $val_${key} = get_post_meta( $post->ID, '${key}', true );
    echo '<p>';
    echo '<label for="${key}"><strong>${label}${req}</strong></label><br>';
    echo '<input type="${f.type}" id="${key}" name="${key}" value="' . esc_attr( $val_${key} ) . '" style="width:100%">';${desc ? `\n    echo '${desc}';` : ''}
    echo '</p>';`;
    }
  };

  const saveField = (f) => {
    const key = f.key;
    switch (f.type) {
      case 'checkbox':
        return `
    $meta_${key} = isset( $_POST['${key}'] ) ? '1' : '';
    update_post_meta( $post_id, '${key}', $meta_${key} );`;
      case 'wysiwyg':
        return `
    if ( isset( $_POST['${key}'] ) ) {
        update_post_meta( $post_id, '${key}', wp_kses_post( $_POST['${key}'] ) );
    }`;
      case 'textarea':
        return `
    if ( isset( $_POST['${key}'] ) ) {
        update_post_meta( $post_id, '${key}', sanitize_textarea_field( $_POST['${key}'] ) );
    }`;
      case 'url':
        return `
    if ( isset( $_POST['${key}'] ) ) {
        update_post_meta( $post_id, '${key}', esc_url_raw( $_POST['${key}'] ) );
    }`;
      case 'number':
      case 'image':
        return `
    if ( isset( $_POST['${key}'] ) ) {
        update_post_meta( $post_id, '${key}', intval( $_POST['${key}'] ) );
    }`;
      default:
        return `
    if ( isset( $_POST['${key}'] ) ) {
        update_post_meta( $post_id, '${key}', sanitize_text_field( $_POST['${key}'] ) );
    }`;
    }
  };

  const hasImage = fields.some(f => f.type === 'image');
  const postTypesStr = postTypes.map(pt => `'${pt}'`).join(', ');
  const fieldRenderers = fields.map(renderField).join('');
  const fieldSavers    = fields.map(saveField).join('');

  const mediaScript = hasImage ? `
/**
 * Media uploader script for ${safeId}
 */
add_action( 'admin_footer', function() {
    global $post_type;
    if ( ! in_array( $post_type, [ ${postTypesStr} ] ) ) return;
    ?>
    <script>
    jQuery(function($) {
        var frame;
        $(document).on('click', '[id$="_button"]', function(e) {
            e.preventDefault();
            var fieldId = $(this).attr('id').replace('_button','');
            frame = wp.media({ title: 'Seleccionar imagen', multiple: false });
            frame.on('select', function() {
                var att = frame.state().get('selection').first().toJSON();
                $('#' + fieldId).val(att.id);
                $(this).prev('img').remove();
                $(this).before('<img src="' + att.url + '" style="max-width:200px;display:block;margin:8px 0">');
            }.bind(this));
            frame.open();
        });
        $(document).on('click', '[id$="_remove"]', function() {
            var fieldId = $(this).attr('id').replace('_remove','');
            $('#' + fieldId).val('');
            $(this).prevAll('img').first().remove();
        });
    });
    </script>
    <?php
} );` : '';

  return `<?php
/**
 * Metabox: ${safeTitle}
 * Post types: ${postTypes.join(', ')}
 * Generated by Advance Custom Metaboxes
 */

defined( 'ABSPATH' ) || exit;

/**
 * Register metabox
 */
add_action( 'add_meta_boxes', function() {
    add_meta_box(
        '${safeId}',
        __( '${safeTitle}', 'textdomain' ),
        '${safeId}_render_callback',
        [ ${postTypesStr} ],
        '${meta.context}',
        '${meta.priority}'
    );
} );

/**
 * Render metabox fields
 */
function ${safeId}_render_callback( $post ) {
    wp_nonce_field( '${safeId}_nonce_action', '${safeId}_nonce' );
    echo '<div style="padding:4px 0">';
${fieldRenderers}
    echo '</div>';
}

/**
 * Save metabox data
 */
add_action( 'save_post', function( $post_id ) {
    if ( ! isset( $_POST['${safeId}_nonce'] ) ) return;
    if ( ! wp_verify_nonce( $_POST['${safeId}_nonce'], '${safeId}_nonce_action' ) ) return;
    if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) return;
    if ( ! current_user_can( 'edit_post', $post_id ) ) return;
${fieldSavers}
} );
${mediaScript}
`;
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function FieldRow({ field, onChange, onRemove, index }) {
  const [open, setOpen] = useState(index === 0);
  const needsOptions = ['select', 'radio'].includes(field.type);

  const update = (key, val) => onChange({ ...field, [key]: val });

  return (
    <div style={{
      border: '1px solid #ddd',
      borderRadius: 6,
      marginBottom: 8,
      background: '#fafafa',
    }}>
      <div
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          cursor: 'pointer',
          userSelect: 'none',
          fontWeight: 500,
          fontSize: 13,
        }}
      >
        <GripVertical size={14} color="#aaa" />
        <span style={{ flex: 1 }}>
          {field.label || field.key || `Campo ${index + 1}`}
          <span style={{ marginLeft: 8, fontSize: 11, color: '#888', fontWeight: 400 }}>
            [{field.type}]
          </span>
        </span>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c00', padding: 2 }}
        >
          <Trash2 size={14} />
        </button>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </div>

      {open && (
        <div style={{ padding: '0 12px 12px', display: 'grid', gap: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <label style={labelStyle}>
              Etiqueta
              <input
                style={inputStyle}
                value={field.label}
                placeholder="Título del campo"
                onChange={e => {
                  const lbl = e.target.value;
                  update('label', lbl);
                  if (!field.key || field.key === slugify(field.label)) {
                    update('key', slugify(lbl));
                  }
                }}
              />
            </label>
            <label style={labelStyle}>
              Clave (meta_key)
              <input
                style={inputStyle}
                value={field.key}
                placeholder="campo_clave"
                onChange={e => update('key', slugify(e.target.value))}
              />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <label style={labelStyle}>
              Tipo
              <select style={inputStyle} value={field.type} onChange={e => update('type', e.target.value)}>
                {FIELD_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </label>
            <label style={labelStyle}>
              Valor por defecto
              <input
                style={inputStyle}
                value={field.default}
                placeholder="(opcional)"
                onChange={e => update('default', e.target.value)}
              />
            </label>
          </div>

          {needsOptions && (
            <label style={labelStyle}>
              Opciones <span style={{ fontSize: 11, color: '#888' }}>(una por línea, formato: valor:Etiqueta)</span>
              <textarea
                style={{ ...inputStyle, resize: 'vertical', minHeight: 64, fontFamily: 'monospace', fontSize: 12 }}
                value={field.options}
                placeholder={'rojo:Rojo\nverde:Verde\nazul:Azul'}
                onChange={e => update('options', e.target.value)}
              />
            </label>
          )}

          <label style={labelStyle}>
            Descripción (ayuda)
            <input
              style={inputStyle}
              value={field.description}
              placeholder="Texto de ayuda opcional"
              onChange={e => update('description', e.target.value)}
            />
          </label>

          <label style={{ ...labelStyle, flexDirection: 'row', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={field.required}
              onChange={e => update('required', e.target.checked)}
            />
            Campo requerido
          </label>
        </div>
      )}
    </div>
  );
}

// ─── Saved Files Section ──────────────────────────────────────────────────────

function SavedFilesSection({ onDelete, refreshTrigger }) {
  const [savedFiles, setSavedFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);

  const fetchFiles = useCallback(async () => {
    setLoadingFiles(true);
    try {
      const res = await fetch(WP.rest_url + '/list', {
        headers: { 'X-WP-Nonce': WP.nonce },
      });
      const data = await res.json();
      setSavedFiles(Array.isArray(data) ? data : []);
    } catch (e) {
      setSavedFiles([]);
    } finally {
      setLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles, refreshTrigger]);

  const handleDelete = async (filename) => {
    if (!confirm(`¿Eliminar ${filename}?`)) return;
    await fetch(WP.rest_url + '/delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-WP-Nonce': WP.nonce,
      },
      body: JSON.stringify({ filename }),
    });
    if (onDelete) onDelete(filename);
    fetchFiles();
  };

  if (savedFiles.length === 0 && !loadingFiles) return null;

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <FileCode size={16} color="#0073aa" />
        <strong style={{ fontSize: 13 }}>Archivos guardados en el tema</strong>
        <button
          type="button"
          onClick={fetchFiles}
          style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#666' }}
        >
          <RefreshCw size={13} style={loadingFiles ? { animation: 'spin 1s linear infinite' } : {}} />
        </button>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <thead>
          <tr style={{ background: '#f0f0f0', textAlign: 'left' }}>
            <th style={thStyle}>Archivo</th>
            <th style={thStyle}>Tamaño</th>
            <th style={thStyle}>Modificado</th>
            <th style={thStyle}></th>
          </tr>
        </thead>
        <tbody>
          {savedFiles.map(file => (
            <tr key={file.filename} style={{ borderBottom: '1px solid #eee' }}>
              <td style={tdStyle}>
                <span style={{ fontFamily: 'monospace', color: '#0073aa' }}>{file.filename}</span>
              </td>
              <td style={tdStyle}>{(file.size / 1024).toFixed(1)} KB</td>
              <td style={tdStyle}>
                {new Date(file.modified * 1000).toLocaleString('es-ES', {
                  day: '2-digit', month: '2-digit', year: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                })}
              </td>
              <td style={{ ...tdStyle, textAlign: 'right' }}>
                <button
                  type="button"
                  onClick={() => handleDelete(file.filename)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c00', padding: '2px 4px' }}
                  title="Eliminar archivo"
                >
                  <Trash2 size={13} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const labelStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  fontSize: 12,
  fontWeight: 500,
  color: '#444',
};

const inputStyle = {
  padding: '5px 8px',
  border: '1px solid #ccc',
  borderRadius: 4,
  fontSize: 13,
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
};

const btnStyle = (color = '#0073aa', text = '#fff') => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '7px 14px',
  background: color,
  color: text,
  border: 'none',
  borderRadius: 4,
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 500,
});

const thStyle = { padding: '6px 10px', fontSize: 11, fontWeight: 600, color: '#555' };
const tdStyle = { padding: '6px 10px', verticalAlign: 'middle' };

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [meta, setMeta] = useState(defaultMeta);
  const [activeTab, setActiveTab] = useState('builder'); // 'builder' | 'code'
  const [copied, setCopied] = useState(false);
  const [customPostType, setCustomPostType] = useState('');

  // Modification 2 — Save to theme
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState(null);

  // Modification 3 — Refresh trigger for saved files
  const [saveRefreshTick, setSaveRefreshTick] = useState(0);

  const code = generatePHP(meta);

  const updateField = (index, updated) => {
    const fields = [...meta.fields];
    fields[index] = updated;
    setMeta({ ...meta, fields });
  };

  const removeField = (index) => {
    setMeta({ ...meta, fields: meta.fields.filter((_, i) => i !== index) });
  };

  const addField = () => {
    setMeta({ ...meta, fields: [...meta.fields, defaultField()] });
  };

  const togglePostType = (pt) => {
    const pts = meta.post_types.includes(pt)
      ? meta.post_types.filter(p => p !== pt)
      : [...meta.post_types, pt];
    setMeta({ ...meta, post_types: pts });
  };

  const addCustomPostType = () => {
    const slug = slugify(customPostType);
    if (!slug || meta.post_types.includes(slug)) return;
    setMeta({ ...meta, post_types: [...meta.post_types, slug] });
    setCustomPostType('');
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Modification 2 — handleSave
  const handleSave = async () => {
    setSaving(true);
    setSaveResult(null);
    try {
      const res = await fetch(WP.rest_url + '/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': WP.nonce,
        },
        body: JSON.stringify({
          filename: (meta.metabox_id || 'metabox') + '.php',
          code,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveResult({
          ok: true,
          msg: `Guardado en: themes/${WP.theme_name}/inc/metaboxes/${meta.metabox_id || 'metabox'}.php`,
        });
        setSaveRefreshTick(t => t + 1);
      } else {
        setSaveResult({ ok: false, msg: data.message || 'Error al guardar.' });
      }
    } catch (e) {
      setSaveResult({ ok: false, msg: 'Error de conexión.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif', maxWidth: '100%', margin: '20px auto', padding: '0 16px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <Layout size={22} color="#0073aa" />
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#1d2327' }}>Advance Custom Metaboxes</h1>
          <p style={{ margin: 0, fontSize: 12, color: '#777' }}>Crea metaboxes personalizados y guarda el código PHP en tu tema</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #ddd', marginBottom: 20 }}>
        {[
          { id: 'builder', label: 'Constructor', icon: <Layout size={14} /> },
          { id: 'code',    label: 'Código PHP',  icon: <Code size={14} /> },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 18px',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid #0073aa' : '2px solid transparent',
              background: 'none',
              cursor: 'pointer',
              fontWeight: activeTab === tab.id ? 600 : 400,
              color: activeTab === tab.id ? '#0073aa' : '#555',
              fontSize: 13,
              marginBottom: -1,
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ── BUILDER TAB ── */}
      {activeTab === 'builder' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20, alignItems: 'start' }}>

          {/* Fields column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <strong style={{ fontSize: 14 }}>Campos ({meta.fields.length})</strong>
              <button type="button" onClick={addField} style={btnStyle()}>
                <Plus size={14} /> Añadir campo
              </button>
            </div>
            {meta.fields.map((field, i) => (
              <FieldRow
                key={field.id}
                field={field}
                index={i}
                onChange={updated => updateField(i, updated)}
                onRemove={() => removeField(i)}
              />
            ))}
            {meta.fields.length === 0 && (
              <div style={{ textAlign: 'center', padding: 32, color: '#999', border: '2px dashed #e0e0e0', borderRadius: 8 }}>
                No hay campos. Haz clic en "Añadir campo".
              </div>
            )}
          </div>

          {/* Settings column */}
          <div style={{ background: '#fff', border: '1px solid #ddd', borderRadius: 8, padding: 16, display: 'grid', gap: 12 }}>
            <strong style={{ fontSize: 14, color: '#1d2327' }}>Configuración del Metabox</strong>

            <label style={labelStyle}>
              ID del metabox
              <input
                style={inputStyle}
                value={meta.metabox_id}
                placeholder="mi_metabox_info"
                onChange={e => setMeta({ ...meta, metabox_id: slugify(e.target.value) })}
              />
            </label>

            <label style={labelStyle}>
              Título (visible)
              <input
                style={inputStyle}
                value={meta.title}
                placeholder="Información adicional"
                onChange={e => setMeta({ ...meta, title: e.target.value })}
              />
            </label>

            <div style={labelStyle}>
              Tipos de entrada
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 2 }}>
                {POST_TYPES.map(pt => (
                  <label key={pt.value} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer', fontWeight: 400 }}>
                    <input
                      type="checkbox"
                      checked={meta.post_types.includes(pt.value)}
                      onChange={() => togglePostType(pt.value)}
                    />
                    {pt.label}
                  </label>
                ))}
                {meta.post_types.filter(p => !POST_TYPES.map(pt => pt.value).includes(p)).map(cpt => (
                  <label key={cpt} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer', fontWeight: 400, color: '#0073aa' }}>
                    <input type="checkbox" checked onChange={() => togglePostType(cpt)} />
                    {cpt} <span style={{ color: '#aaa' }}>(CPT)</span>
                  </label>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                <input
                  style={{ ...inputStyle, fontSize: 12 }}
                  value={customPostType}
                  placeholder="CPT personalizado"
                  onChange={e => setCustomPostType(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addCustomPostType()}
                />
                <button type="button" onClick={addCustomPostType} style={{ ...btnStyle('#444'), padding: '5px 10px', flexShrink: 0 }}>
                  <Plus size={12} />
                </button>
              </div>
            </div>

            <label style={labelStyle}>
              Contexto
              <select style={inputStyle} value={meta.context} onChange={e => setMeta({ ...meta, context: e.target.value })}>
                <option value="normal">Normal</option>
                <option value="side">Lateral (side)</option>
                <option value="advanced">Avanzado</option>
              </select>
            </label>

            <label style={labelStyle}>
              Prioridad
              <select style={inputStyle} value={meta.priority} onChange={e => setMeta({ ...meta, priority: e.target.value })}>
                <option value="default">Default</option>
                <option value="high">Alta</option>
                <option value="low">Baja</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => setActiveTab('code')}
              style={{ ...btnStyle('#0073aa'), justifyContent: 'center' }}
            >
              <Code size={14} /> Ver código PHP
            </button>
          </div>
        </div>
      )}

      {/* ── CODE TAB ── */}
      {activeTab === 'code' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <strong style={{ fontSize: 14, flex: 1 }}>
              Código generado para: <span style={{ color: '#0073aa' }}>{meta.title || '(sin título)'}</span>
            </strong>

            <button type="button" onClick={copyCode} style={btnStyle('#444')}>
              {copied ? <><Check size={14} /> Copiado</> : <><Copy size={14} /> Copiar</>}
            </button>

            {/* Modification 2 — Save button (only if WP.can_write) */}
            {WP.can_write && (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                style={{ ...btnStyle('#00a32a'), opacity: saving ? 0.7 : 1 }}
              >
                <Save size={14} />
                {saving ? 'Guardando…' : `Guardar en tema`}
              </button>
            )}
          </div>

          {/* Modification 2 — Save result banner */}
          {saveResult && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 14px',
              borderRadius: 5,
              marginBottom: 12,
              fontSize: 13,
              background: saveResult.ok ? '#edfaef' : '#fde8e8',
              border: `1px solid ${saveResult.ok ? '#68de7c' : '#f5b5b5'}`,
              color: saveResult.ok ? '#1a6b2a' : '#8a1919',
            }}>
              {saveResult.ok ? <Check size={14} /> : <X size={14} />}
              <span>{saveResult.msg}</span>
              <button
                type="button"
                onClick={() => setSaveResult(null)}
                style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: 0 }}
              >
                <X size={12} />
              </button>
            </div>
          )}

          {!WP.can_write && WP.rest_url && (
            <div style={{
              padding: '8px 14px', borderRadius: 5, marginBottom: 12, fontSize: 12,
              background: '#fff8e1', border: '1px solid #ffe082', color: '#7a5800',
            }}>
              El directorio del tema no tiene permisos de escritura. Copia el código manualmente.
            </div>
          )}

          <pre style={{
            background: '#1e1e2e',
            color: '#cdd6f4',
            padding: 20,
            borderRadius: 8,
            overflowX: 'auto',
            fontSize: 12,
            lineHeight: 1.6,
            margin: 0,
            whiteSpace: 'pre',
            fontFamily: '"Fira Code", "Cascadia Code", "Consolas", monospace',
          }}>
            {code}
          </pre>

          {/* Modification 3 — Saved files section */}
          <SavedFilesSection
            refreshTrigger={saveRefreshTick}
            onDelete={() => {}}
          />
        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        input:focus, select:focus, textarea:focus { border-color: #0073aa !important; box-shadow: 0 0 0 1px #0073aa; }
      `}</style>
    </div>
  );
}
