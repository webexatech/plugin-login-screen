import { ArrowLeftOutlined, ExportOutlined } from '@ant-design/icons';
import {
  Alert,
  App,
  Button,
  Card,
  Col,
  Collapse,
  Drawer,
  Empty,
  Form,
  Input,
  Popconfirm,
  Row,
  Segmented,
  Space,
  Spin,
  Switch,
  Tag,
  Typography,
} from 'antd';
import type { CollapseProps } from 'antd';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { LoginScreenConfig, TemplateValues } from '../../common/constants';
import { MAX_CSS_LENGTH } from '../../common/constants';
import { useT } from '../locale';
import { withDefaults } from '../runtime/LoginScreenView';
import { LoginScreenEnv, LoginScreenEnvContext, resolveImageUrl } from '../templates/kit';
import { listTemplates, TemplateRegistry } from '../templates/registry';
import type { FieldGroup, LoginTemplate } from '../templates/types';
import { FieldEditor } from './FieldEditor';
import { Device, ScaledPreview } from './Preview';
import { errorMessage, fetchConfig, saveConfig, SettingsServices } from './services';
import { fieldLabel, lowContrastPairs, missingRequiredFields } from './validate';

const GROUPS: Array<{ key: FieldGroup; title: string }> = [
  { key: 'content', title: 'Content' },
  { key: 'images', title: 'Images' },
  { key: 'colors', title: 'Colours' },
  { key: 'layout', title: 'Layout' },
  { key: 'footer', title: 'Footer' },
  { key: 'display', title: 'Display' },
];

const CSS_HOOKS = [
  '.nb-login-screen',
  '.nb-login-<template>',
  '.nb-login-screen__panel',
  '.nb-login-screen__heading',
  '.nb-login-screen__logo',
  '.nb-login-screen__form',
  '.nb-login-screen__footer',
  '.nb-login-screen__language',
];

function DeviceSwitch(props: { value: Device; onChange: (value: Device) => void }) {
  const t = useT();
  return (
    <Segmented<Device>
      value={props.value}
      onChange={props.onChange}
      options={[
        { value: 'desktop', label: t('Desktop') },
        { value: 'tablet', label: t('Tablet') },
        { value: 'mobile', label: t('Mobile') },
      ]}
      aria-label={t('Preview size')}
    />
  );
}

function TemplateDetail(props: {
  template: LoginTemplate;
  values: TemplateValues;
  env: LoginScreenEnv;
  open: boolean;
  onClose: () => void;
  onUse: () => void;
}) {
  const t = useT();
  const [device, setDevice] = useState<Device>('desktop');
  const { template } = props;
  const required = template.fields.filter((field) => field.required);
  const optional = template.fields.filter((field) => !field.required);
  return (
    <Drawer
      open={props.open}
      onClose={props.onClose}
      width="min(1180px, 94vw)"
      title={t(template.title)}
      extra={
        <Button type="primary" onClick={props.onUse}>
          {t('Use this template')}
        </Button>
      }
    >
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Space direction="vertical" size={16} style={{ display: 'flex' }}>
            <DeviceSwitch value={device} onChange={setDevice} />
            <ScaledPreview
              template={template}
              values={props.values}
              env={props.env}
              device={device}
              maxHeight={620}
              label={t('Preview of {{template}}', { template: t(template.title) })}
            />
          </Space>
        </Col>
        <Col xs={24} lg={8}>
          <Typography.Title level={5}>{t('About')}</Typography.Title>
          <Typography.Paragraph>{t(template.description)}</Typography.Paragraph>
          <Typography.Paragraph type="secondary">
            {t('Best for')}: {t(template.bestFor)}
          </Typography.Paragraph>
          <Typography.Title level={5}>{t('Required fields')}</Typography.Title>
          {required.length ? (
            <ul>
              {required.map((field) => (
                <li key={field.name}>{t(field.label)}</li>
              ))}
            </ul>
          ) : (
            <Typography.Paragraph type="secondary">
              {t('None. Every field has a sensible default.')}
            </Typography.Paragraph>
          )}
          <Typography.Title level={5}>{t('Optional fields')}</Typography.Title>
          <ul>
            {optional.map((field) => (
              <li key={field.name}>
                {t(field.label)}
                {field.help ? <Typography.Text type="secondary"> ({t(field.help)})</Typography.Text> : null}
              </li>
            ))}
            <li>{t('Custom CSS')}</li>
          </ul>
        </Col>
      </Row>
    </Drawer>
  );
}

function Gallery(props: {
  templates: LoginTemplate[];
  config: LoginScreenConfig;
  env: LoginScreenEnv;
  onOpen: (key: string) => void;
}) {
  const t = useT();
  return (
    <Row gutter={[24, 24]}>
      {props.templates.map((template) => {
        const live = props.config.enabled && props.config.activeTemplate === template.key;
        const customised = !!props.config.values[template.key];
        const title = t(template.title);
        return (
          <Col key={template.key} xs={24} md={12} xl={8}>
            <Card
              hoverable
              role="button"
              tabIndex={0}
              aria-label={t('Open {{template}}', { template: title })}
              onClick={() => props.onOpen(template.key)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  props.onOpen(template.key);
                }
              }}
              cover={
                <div style={{ padding: 12, paddingBottom: 0 }}>
                  <ScaledPreview
                    template={template}
                    values={withDefaults(template, props.config.values[template.key])}
                    env={props.env}
                    device="desktop"
                    label={t('Preview of {{template}}', { template: title })}
                  />
                </div>
              }
            >
              <Card.Meta
                title={
                  <Space>
                    {title}
                    {live ? <Tag color="success">{t('Live')}</Tag> : customised ? <Tag>{t('Customised')}</Tag> : null}
                  </Space>
                }
                description={t(template.description)}
              />
            </Card>
          </Col>
        );
      })}
    </Row>
  );
}

function Customise(props: {
  template: LoginTemplate;
  config: LoginScreenConfig;
  env: LoginScreenEnv;
  services: SettingsServices;
  onBack: () => void;
  onSaved: (config: LoginScreenConfig) => void;
}) {
  const t = useT();
  const { message, modal } = App.useApp();
  const { template, config, services } = props;
  const [form] = Form.useForm<TemplateValues>();
  const initial = useMemo(() => withDefaults(template, config.values[template.key]), [template, config.values]);
  const [draft, setDraft] = useState<TemplateValues>(initial);
  const [customCss, setCustomCss] = useState(config.customCss || '');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<'draft' | 'apply' | null>(null);
  const [device, setDevice] = useState<Device>('desktop');

  const missing = missingRequiredFields(template, draft);
  const contrast = lowContrastPairs(template, draft);
  const isLive = config.enabled && config.activeTemplate === template.key;

  async function save(apply: boolean) {
    if (apply && missing.length) {
      message.error(
        t('Fill in the required fields: {{fields}}', { fields: missing.map((field) => t(field.label)).join(', ') }),
      );
      return;
    }
    setSaving(apply ? 'apply' : 'draft');
    try {
      const saved = await saveConfig(services, {
        ...config,
        enabled: apply ? true : config.enabled,
        activeTemplate: apply ? template.key : config.activeTemplate,
        values: { ...config.values, [template.key]: form.getFieldsValue(true) },
        customCss,
      });
      setDirty(false);
      props.onSaved(saved);
      message.success(apply ? t('Applied. The sign-in page now uses this design.') : t('Saved'));
    } catch (error) {
      message.error(errorMessage(error) || t('Could not save'));
    } finally {
      setSaving(null);
    }
  }

  function reset() {
    form.setFieldsValue(template.defaults);
    setDraft({ ...template.defaults });
    setDirty(true);
  }

  function back() {
    if (!dirty) {
      props.onBack();
      return;
    }
    modal.confirm({
      title: t('Discard unsaved changes?'),
      okText: t('Discard'),
      cancelText: t('Keep editing'),
      onOk: props.onBack,
    });
  }

  const groupItems: NonNullable<CollapseProps['items']> = [];
  GROUPS.forEach((group) => {
    const fields = template.fields.filter((field) => field.group === group.key);
    if (fields.length) {
      groupItems.push({
        key: group.key,
        label: t(group.title),
        forceRender: true,
        children: fields.map((field) => (
          <FieldEditor key={field.name} field={field} name={[field.name]} services={services} />
        )),
      });
    }
  });

  groupItems.push({
    key: 'advanced',
    label: t('Advanced'),
    forceRender: true,
    children: (
      <Form.Item
        label={t('Custom CSS')}
        extra={
          <span>
            {t('Applies only on the sign-in, sign-up and password pages, to every template. Useful selectors:')}{' '}
            <Typography.Text code>{CSS_HOOKS.join('  ')}</Typography.Text>
          </span>
        }
      >
        <Input.TextArea
          value={customCss}
          onChange={(event) => {
            setCustomCss(event.target.value);
            setDirty(true);
          }}
          maxLength={MAX_CSS_LENGTH}
          autoSize={{ minRows: 6, maxRows: 20 }}
          spellCheck={false}
          style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', fontSize: 12 }}
          placeholder={'.nb-login-screen__heading h1 {\n  letter-spacing: -0.02em;\n}'}
        />
      </Form.Item>
    ),
  });

  return (
    <Space direction="vertical" size={16} style={{ display: 'flex' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={back}>
          {t('All templates')}
        </Button>
        <Typography.Title level={4} style={{ margin: 0 }}>
          {t('Customise: {{template}}', { template: t(template.title) })}
        </Typography.Title>
        {isLive ? <Tag color="success">{t('Live')}</Tag> : null}
        {dirty ? <Tag color="warning">{t('Unsaved changes')}</Tag> : null}
        <div style={{ flex: 1 }} />
        <Popconfirm
          title={t('Reset every field of this template to its defaults?')}
          onConfirm={reset}
          okText={t('Reset')}
          cancelText={t('Cancel')}
        >
          <Button>{t('Reset')}</Button>
        </Popconfirm>
        <Button loading={saving === 'draft'} disabled={!!saving} onClick={() => save(false)}>
          {t('Save draft')}
        </Button>
        <Button type="primary" loading={saving === 'apply'} disabled={!!saving} onClick={() => save(true)}>
          {isLive ? t('Apply changes') : t('Apply')}
        </Button>
      </div>
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={10}>
          <Form
            form={form}
            layout="vertical"
            initialValues={initial}
            onValuesChange={() => {
              setDraft({ ...form.getFieldsValue(true) });
              setDirty(true);
            }}
          >
            <Collapse defaultActiveKey={['content']} items={groupItems} />
          </Form>
        </Col>
        <Col xs={24} lg={14}>
          <div style={{ position: 'sticky', top: 16 }}>
            <Space direction="vertical" size={12} style={{ display: 'flex' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <DeviceSwitch value={device} onChange={setDevice} />
                <Typography.Link href={services.signInPath} target="_blank" rel="noopener noreferrer">
                  {t('Open the sign-in page')} <ExportOutlined />
                </Typography.Link>
              </div>
              <ScaledPreview
                template={template}
                values={draft}
                env={props.env}
                device={device}
                customCss={customCss}
                maxHeight={640}
                label={t('Live preview')}
              />
              {missing.length ? (
                <Alert
                  type="error"
                  showIcon
                  message={t('Fill in the required fields: {{fields}}', {
                    fields: missing.map((field) => t(field.label)).join(', '),
                  })}
                />
              ) : null}
              {contrast.map((pair) => (
                <Alert
                  key={pair.foreground}
                  type="warning"
                  showIcon
                  message={t(
                    '"{{foreground}}" on "{{background}}" has a contrast of {{ratio}}:1; at least 4.5:1 is needed to be easy to read.',
                    {
                      foreground: t(fieldLabel(template, pair.foreground)),
                      background: t(fieldLabel(template, pair.background)),
                      ratio: pair.ratio.toFixed(1),
                    },
                  )}
                />
              ))}
              <Typography.Text type="secondary">
                {t(
                  'The sign-in page shows the published design. If you are signed in, open it in a private window to see it as visitors do.',
                )}
              </Typography.Text>
            </Space>
          </div>
        </Col>
      </Row>
    </Space>
  );
}

/** Settings › Login screen: template gallery → detail → customise → apply. Shared by the v1 and v2 settings pages. */
export function LoginScreenSettings(props: { services: SettingsServices; registry: TemplateRegistry }) {
  const t = useT();
  const { message } = App.useApp();
  const { services, registry } = props;
  const [config, setConfig] = useState<LoginScreenConfig | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [detailKey, setDetailKey] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [toggling, setToggling] = useState(false);
  const templates = useMemo(() => listTemplates(registry), [registry]);

  const load = useCallback(async () => {
    try {
      setConfig(await fetchConfig(services));
      setLoadError(null);
    } catch (error) {
      setLoadError(errorMessage(error) || t('Could not load the login screen settings'));
    }
  }, [services, t]);

  useEffect(() => {
    load();
  }, [load]);

  const env = useMemo<LoginScreenEnv>(
    () => ({
      resolveImage: (ref) => resolveImageUrl(ref, services.apiBase),
      systemLogoUrl: services.systemLogoUrl,
      systemTitle: services.systemTitle,
    }),
    [services],
  );

  async function toggleEnabled(enabled: boolean) {
    if (!config) {
      return;
    }
    setToggling(true);
    try {
      setConfig(await saveConfig(services, { ...config, enabled }));
      message.success(enabled ? t('The custom login screen is on') : t('The standard login screen is back'));
    } catch (error) {
      message.error(errorMessage(error) || t('Could not save'));
    } finally {
      setToggling(false);
    }
  }

  if (loadError) {
    return <Alert type="error" showIcon message={loadError} action={<Button onClick={load}>{t('Retry')}</Button>} />;
  }
  if (!config) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Spin />
      </div>
    );
  }

  const active = config.activeTemplate ? registry.get(config.activeTemplate) : undefined;
  const editing = editingKey ? registry.get(editingKey) : undefined;
  const detail = detailKey ? registry.get(detailKey) : undefined;

  return (
    <LoginScreenEnvContext.Provider value={env}>
      {editing ? (
        <Customise
          key={editing.key}
          template={editing}
          config={config}
          env={env}
          services={services}
          onBack={() => setEditingKey(null)}
          onSaved={setConfig}
        />
      ) : (
        <Space direction="vertical" size={24} style={{ display: 'flex' }}>
          <Card>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
              <div style={{ flex: 1, minWidth: 240 }}>
                <Typography.Text strong>{t('Custom login screen')}</Typography.Text>
                <br />
                <Typography.Text type="secondary">
                  {active
                    ? t('Published design: {{template}}', { template: t(active.title) })
                    : t('Pick a template below, customise it and apply it.')}
                </Typography.Text>
              </div>
              <Space>
                <Switch
                  checked={config.enabled}
                  loading={toggling}
                  disabled={!active}
                  onChange={toggleEnabled}
                  aria-label={t('Use the custom login screen')}
                />
                <Typography.Text>{config.enabled ? t('On') : t('Off (standard page)')}</Typography.Text>
              </Space>
              {active ? (
                <Button onClick={() => setEditingKey(active.key)}>{t('Customise published design')}</Button>
              ) : null}
            </div>
          </Card>
          {templates.length ? (
            <Gallery templates={templates} config={config} env={env} onOpen={setDetailKey} />
          ) : (
            <Empty description={t('No templates')} />
          )}
        </Space>
      )}
      {detail ? (
        <TemplateDetail
          template={detail}
          values={withDefaults(detail, config.values[detail.key])}
          env={env}
          open={!!detailKey}
          onClose={() => setDetailKey(null)}
          onUse={() => {
            setDetailKey(null);
            setEditingKey(detail.key);
          }}
        />
      ) : null}
    </LoginScreenEnvContext.Provider>
  );
}
