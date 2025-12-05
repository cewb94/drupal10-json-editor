(function (Drupal, drupalSettings) {
  Drupal.behaviors.jsonEditor = {
    attach: function (context) {
      if (typeof JSONEditor === 'undefined') {
        console.error('JSONEditor global not found. Check json_editor/editor library.');
        return;
      }

      const instances = (drupalSettings.jsonEditor || {});

      Object.keys(instances).forEach(function (instanceId) {
        const selector = '[data-json-editor-instance="' + instanceId + '"]';
        const container = context.querySelector(selector);

        if (!container) {
          return;
        }

        // Prevent double-initialization on AJAX / re-attach.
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

        // Simple scalar options
        if (cfg.theme) {
          options.theme = cfg.theme;
        }
        if (cfg.iconlib) {
          options.iconlib = cfg.iconlib;
        }
        if (cfg.object_layout) {
          options.object_layout = cfg.object_layout;
        }
        if (cfg.show_errors) {
          options.show_errors = cfg.show_errors;
        }

        // Initialize the JSON Editor instance.
        const editor = new JSONEditor(container, options);

        // Optionally expose the instance on the DOM node for custom scripts.
        container.jsonEditor = editor;
      });
    }
  };
})(Drupal, drupalSettings);
