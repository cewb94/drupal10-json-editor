(function (Drupal, drupalSettings) {
  function ensureThemeCss(theme) {
    if (!theme) return;

    var head = document.head || document.getElementsByTagName('head')[0];
    if (!head) return;

    var THEME_MAP = {
      bootstrap3: 'https://stackpath.bootstrapcdn.com/bootstrap/3.4.1/css/bootstrap.min.css',
      bootstrap4: 'https://maxcdn.bootstrapcdn.com/bootstrap/4.0.0/css/bootstrap.min.css',
      bootstrap5: 'https://cdn.jsdelivr.net/npm/bootstrap@5.2.2/dist/css/bootstrap.min.css',
      spectre: 'https://unpkg.com/spectre.css/dist/spectre.min.css',
      tailwind: 'https://unpkg.com/tailwindcss@^1.0/dist/tailwind.min.css'
      // html / barebones -> no extra CSS
    };

    var href = THEME_MAP[theme];
    if (!href) {
      return;
    }

    var existing = head.querySelector('link[data-json-editor-theme="' + theme + '"]');
    if (existing) {
      return;
    }

    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.type = 'text/css';
    link.href = href;
    link.setAttribute('data-json-editor-theme', theme);
    head.appendChild(link);
  }

  function ensureIconlibCss(iconlib) {
    if (!iconlib) return;

    var head = document.head || document.getElementsByTagName('head')[0];
    if (!head) return;

    var ICONLIB_MAP = {
      fontawesome3: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/3.2.1/css/font-awesome.css',
      fontawesome4: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.0.3/css/font-awesome.css',
      fontawesome5: 'https://use.fontawesome.com/releases/v5.6.1/css/all.css',
      jqueryui: 'https://code.jquery.com/ui/1.10.3/themes/south-street/jquery-ui.css',
      openiconic: 'https://cdnjs.cloudflare.com/ajax/libs/open-iconic/1.1.1/font/css/open-iconic.min.css',
      spectre: 'https://unpkg.com/spectre.css/dist/spectre-icons.min.css',
      bootstrap: 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css'
    };

    var href = ICONLIB_MAP[iconlib];
    if (!href) {
      return;
    }

    var existing = head.querySelector('link[data-json-editor-iconlib="' + iconlib + '"]');
    if (existing) {
      return;
    }

    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.type = 'text/css';
    link.href = href;
    link.setAttribute('data-json-editor-iconlib', iconlib);
    head.appendChild(link);
  }

  Drupal.behaviors.jsonEditor = {
    attach: function (context) {
      if (typeof JSONEditor === 'undefined') {
        console.error('JSONEditor global not found. Check json_editor/editor library.');
        return;
      }

      const instances = (drupalSettings.jsonEditor || {});
      const ALLOWED_THEMES = new Set([
        'html',
        'bootstrap3',
        'bootstrap4',
        'bootstrap5',
        'spectre',
        'tailwind',
        'barebones'
      ]);

      Object.keys(instances).forEach(function (instanceId) {
        const selector = '[data-json-editor-instance="' + instanceId + '"]';
        const container = context.querySelector(selector);

        if (!container) {
          return;
        }

        if (container.getAttribute('data-json-editor-attached') === '1') {
          return;
        }
        container.setAttribute('data-json-editor-attached', '1');

        const cfg = instances[instanceId];
        const options = {};

        // Parse schema
        try {
          options.schema = cfg.schema ? JSON.parse(cfg.schema) : {};
        } catch (e) {
          console.error('Invalid JSON Editor schema JSON for', instanceId, e);
          options.schema = {};
        }

        // Parse initial value
        try {
          if (cfg.startval) {
            options.startval = JSON.parse(cfg.startval);
          }
        } catch (e) {
          console.error('Invalid JSON Editor startval JSON for', instanceId, e);
        }

        // Parse extra options
        if (cfg.options) {
          try {
            const extra = JSON.parse(cfg.options);
            Object.assign(options, extra);
          } catch (e) {
            console.error('Invalid JSON Editor options JSON for', instanceId, e);
          }
        }

        // Theme normalization
        let theme = cfg.theme || '';
        if (theme === 'bootstrap') {
          // Backward compatibility with old config
          theme = 'bootstrap5';
        }
        if (theme && !ALLOWED_THEMES.has(theme)) {
          console.warn('Unknown JSONEditor theme "' + theme + '", falling back to "html".');
          theme = 'html';
        }
        if (theme) {
          options.theme = theme;
          ensureThemeCss(theme);
        }

        // Iconlib
        if (cfg.iconlib) {
          options.iconlib = cfg.iconlib;
          ensureIconlibCss(cfg.iconlib);
        }

        if (cfg.object_layout) {
          options.object_layout = cfg.object_layout;
        }
        if (cfg.show_errors) {
          options.show_errors = cfg.show_errors;
        }

        // Initialize the JSON Editor instance (defensive)
        let editor;
        try {
          editor = new JSONEditor(container, options);
        } catch (e) {
          console.error('Failed to initialize JSONEditor for', instanceId, e);
          return;
        }

        container.jsonEditor = editor;
      });
    }
  };
})(Drupal, drupalSettings);
