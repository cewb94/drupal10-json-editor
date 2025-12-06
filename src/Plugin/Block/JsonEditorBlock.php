<?php

namespace Drupal\json_editor\Plugin\Block;

use Drupal\Core\Block\Annotation\Block;
use Drupal\Core\Block\BlockBase;
use Drupal\Core\Form\FormStateInterface;

/**
 * Provides a JSON Editor block.
 *
 * @Block(
 *   id = "json_editor_block",
 *   admin_label = @Translation("JSON Editor"),
 *   category = @Translation("JSON & Forms")
 * )
 */
class JsonEditorBlock extends BlockBase
{

  /**
   * {@inheritdoc}
   */
  public function defaultConfiguration()
  {
    return [
      'schema' => "{\n  \"title\": \"Example\",\n  \"type\": \"object\",\n  \"properties\": {\n    \"name\": {\"type\": \"string\"},\n    \"age\": {\"type\": \"integer\"}\n  }\n}",
      'startval' => "{\n  \"name\": \"Yaqoub\",\n  \"age\": 30\n}",
      'options' => "{\n  \"disable_collapse\": false,\n  \"disable_edit_json\": false,\n  \"disable_properties\": false\n}",
      'theme' => 'html',
      'iconlib' => '',
      'object_layout' => 'normal',
      'show_errors' => 'interaction',
    ] + parent::defaultConfiguration();
  }

  /**
   * {@inheritdoc}
   */
  public function blockForm($form, FormStateInterface $form_state)
  {
    $config = $this->getConfiguration();

    $form['schema'] = [
      '#type' => 'textarea',
      '#title' => $this->t('JSON Schema'),
      '#description' => $this->t('Paste JSON Schema for the form (draft-07 style).'),
      '#default_value' => $config['schema'],
      '#rows' => 15,
    ];

    $form['startval'] = [
      '#type' => 'textarea',
      '#title' => $this->t('Initial value (JSON)'),
      '#description' => $this->t('Optional JSON start value to load into the form.'),
      '#default_value' => $config['startval'],
      '#rows' => 8,
    ];

    $form['options'] = [
      '#type' => 'textarea',
      '#title' => $this->t('Extra JSON Editor options'),
      '#description' => $this->t('Optional JSON object. For example: { "required_by_default": true, "no_additional_properties": true }.'),
      '#default_value' => $config['options'],
      '#rows' => 8,
    ];

    $form['theme'] = [
      '#type' => 'select',
      '#title' => $this->t('Theme'),
      '#options' => [
        ''           => $this->t('- Default -'),
        'bootstrap3' => 'bootstrap3',
        'bootstrap4' => 'bootstrap4',
        'bootstrap5' => 'bootstrap5',
        'html'       => 'html',
        'spectre'    => 'spectre',
        'tailwind'   => 'tailwind',
        'barebones'  => 'barebones',
      ],
      '#default_value' => $config['theme'],
    ];

    $form['iconlib'] = [
      '#type' => 'select',
      '#title' => $this->t('Icon library'),
      '#options' => [
        '' => $this->t('- None -'),
        'fontawesome3' => 'fontawesome3',
        'fontawesome4' => 'fontawesome4',
        'fontawesome5' => 'fontawesome5',
        'bootstrap' => 'bootstrap',
        'jqueryui' => 'jqueryui',
        'spectre' => 'spectre',
        'openiconic' => 'openiconic',
      ],
      '#default_value' => $config['iconlib'],
    ];

    $form['object_layout'] = [
      '#type' => 'select',
      '#title' => $this->t('Object layout'),
      '#options' => [
        'normal' => 'normal',
        'grid' => 'grid',
      ],
      '#default_value' => $config['object_layout'],
    ];

    $form['show_errors'] = [
      '#type' => 'select',
      '#title' => $this->t('Show errors'),
      '#options' => [
        'interaction' => $this->t('On interaction'),
        'change' => $this->t('On change'),
        'always' => $this->t('Always'),
        'never' => $this->t('Never'),
      ],
      '#default_value' => $config['show_errors'],
    ];

    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function blockSubmit($form, FormStateInterface $form_state)
  {
    $values = $form_state->getValues();

    $this->setConfigurationValue('schema', $values['schema']);
    $this->setConfigurationValue('startval', $values['startval']);
    $this->setConfigurationValue('options', $values['options']);
    $this->setConfigurationValue('theme', $values['theme']);
    $this->setConfigurationValue('iconlib', $values['iconlib']);
    $this->setConfigurationValue('object_layout', $values['object_layout']);
    $this->setConfigurationValue('show_errors', $values['show_errors']);
  }

  /**
   * {@inheritdoc}
   */
  public function build()
  {
    $config = $this->getConfiguration();

    // Create a unique-ish instance key so multiple blocks can coexist.
    $instance_id = $this->getPluginId() . '__' . substr(hash('sha256', serialize($config) . uniqid('', true)), 0, 8);

    $build = [];

    $build['container'] = [
      '#type' => 'container',
      '#attributes' => [
        'class' => ['json-editor-container'],
        'data-json-editor-instance' => $instance_id,
      ],
    ];

    $build['#attached']['library'][] = 'json_editor/editor';

    $build['#attached']['drupalSettings']['jsonEditor'][$instance_id] = [
      'schema' => $config['schema'] ?? '{}',
      'startval' => $config['startval'] ?? '{}',
      'options' => $config['options'] ?? '{}',
      'theme' => $config['theme'] ?? '',
      'iconlib' => $config['iconlib'] ?? '',
      'object_layout' => $config['object_layout'] ?? 'normal',
      'show_errors' => $config['show_errors'] ?? 'interaction',
    ];

    return $build;
  }
}
