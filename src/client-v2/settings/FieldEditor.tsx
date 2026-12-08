import { DeleteOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { App, Button, Card, ColorPicker, Form, Input, Select, Slider, Space, Switch, Typography, Upload } from 'antd';
import React, { useState } from 'react';
import type { ImageRef } from '../../common/constants';
import { isImageRef, MAX_IMAGE_BYTES } from '../../common/constants';
import { useT } from '../locale';
import { useLoginScreenEnv } from '../templates/kit';
import type { FieldDef } from '../templates/types';
import { ImageTooLargeError, prepareImage } from './prepareImage';
import { errorMessage, SettingsServices, uploadImage } from './services';

function ColorInput(props: { value?: string; onChange?: (value: string) => void; id?: string }) {
  const t = useT();
  return (
    <ColorPicker
      value={props.value || undefined}
      showText
      allowClear
      disabledAlpha
      format="hex"
      onChange={(color) => props.onChange?.(color.toHexString())}
      onClear={() => props.onChange?.('')}
      aria-label={t('Choose colour')}
    />
  );
}

function ImageInput(props: {
  value?: ImageRef | null;
  onChange?: (value: ImageRef | null) => void;
  kind: 'icon' | 'photo';
  services: SettingsServices;
  label: string;
}) {
  const t = useT();
  const { message } = App.useApp();
  const env = useLoginScreenEnv();
  const [busy, setBusy] = useState(false);
  const ref = isImageRef(props.value) ? props.value : undefined;
  const src = ref ? env.resolveImage(ref) : undefined;

  async function handleFile(file: File) {
    setBusy(true);
    try {
      const prepared = await prepareImage(file, props.kind);
      const uploaded = await uploadImage(props.services, prepared);
      props.onChange?.({ imageId: uploaded.imageId, hash: uploaded.hash, alt: ref?.alt || '' });
    } catch (error) {
      if (error instanceof ImageTooLargeError) {
        message.error(
          t('The image is larger than {{limit}} KB, even after resizing', {
            limit: Math.round(MAX_IMAGE_BYTES / 1024),
          }),
        );
      } else {
        message.error(errorMessage(error) || t('The image could not be uploaded'));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Space direction="vertical" style={{ display: 'flex' }}>
      <Space align="center" wrap>
        <div
          style={{
            width: props.kind === 'icon' ? 64 : 112,
            height: 64,
            borderRadius: 8,
            border: '1px dashed rgba(0,0,0,0.2)',
            background: src
              ? `center / ${props.kind === 'icon' ? 'contain' : 'cover'} no-repeat url("${src}")`
              : undefined,
            display: 'grid',
            placeItems: 'center',
            fontSize: 12,
            opacity: src ? 1 : 0.6,
          }}
        >
          {src ? null : t('None')}
        </div>
        <Upload
          accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
          showUploadList={false}
          beforeUpload={(file) => {
            handleFile(file);
            return false;
          }}
        >
          <Button icon={<UploadOutlined />} loading={busy} aria-label={`${t('Upload')}: ${props.label}`}>
            {ref ? t('Replace') : t('Upload')}
          </Button>
        </Upload>
        {ref ? (
          <Button
            icon={<DeleteOutlined />}
            onClick={() => props.onChange?.(null)}
            aria-label={`${t('Remove')}: ${props.label}`}
          >
            {t('Remove')}
          </Button>
        ) : null}
      </Space>
      {ref ? (
        <Input
          value={ref.alt || ''}
          maxLength={150}
          placeholder={t('Describe the image for screen readers (leave empty if decorative)')}
          aria-label={`${t('Alt text')}: ${props.label}`}
          onChange={(event) => props.onChange?.({ ...ref, alt: event.target.value })}
        />
      ) : null}
    </Space>
  );
}

/** One field, as an antd `Form.Item`. `name` is the path inside the form (nested for list items). */
export function FieldEditor(props: { field: FieldDef; name: (string | number)[]; services: SettingsServices }) {
  const t = useT();
  const { field } = props;
  const label = t(field.label);
  const common = {
    name: props.name,
    label,
    extra: field.help ? t(field.help) : undefined,
    required: field.required,
  };

  switch (field.type) {
    case 'text':
      return (
        <Form.Item {...common}>
          <Input
            maxLength={field.maxLength}
            placeholder={field.placeholder ? t(field.placeholder) : undefined}
            allowClear
          />
        </Form.Item>
      );
    case 'textarea':
      return (
        <Form.Item {...common}>
          <Input.TextArea
            maxLength={field.maxLength}
            showCount={!!field.maxLength}
            autoSize={{ minRows: 2, maxRows: 6 }}
          />
        </Form.Item>
      );
    case 'color':
      return (
        <Form.Item {...common}>
          <ColorInput />
        </Form.Item>
      );
    case 'select':
      return (
        <Form.Item {...common}>
          <Select options={(field.options || []).map((option) => ({ value: option.value, label: t(option.label) }))} />
        </Form.Item>
      );
    case 'switch':
      return (
        <Form.Item {...common} valuePropName="checked">
          <Switch />
        </Form.Item>
      );
    case 'slider':
      return (
        <Form.Item {...common}>
          <Slider
            min={field.min}
            max={field.max}
            step={field.step}
            tooltip={{ formatter: (value) => `${value}${field.unit || ''}` }}
            aria-label={label}
          />
        </Form.Item>
      );
    case 'image':
      return (
        <Form.Item {...common}>
          <ImageInput kind={field.imageKind || 'photo'} services={props.services} label={label} />
        </Form.Item>
      );
    case 'list':
      return (
        <Form.Item label={label} required={field.required} extra={field.help ? t(field.help) : undefined}>
          <Form.List name={props.name}>
            {(items, { add, remove }) => (
              <Space direction="vertical" style={{ display: 'flex' }}>
                {items.map((item, index) => (
                  <Card
                    key={item.key}
                    size="small"
                    title={`${t(field.itemLabel || 'Item')} ${index + 1}`}
                    extra={
                      <Button
                        type="text"
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={() => remove(item.name)}
                        aria-label={`${t('Remove')}: ${t(field.itemLabel || 'Item')} ${index + 1}`}
                      />
                    }
                  >
                    {(field.itemFields || []).map((child) => (
                      <FieldEditor
                        key={child.name}
                        field={child}
                        name={[item.name, child.name]}
                        services={props.services}
                      />
                    ))}
                  </Card>
                ))}
                {!field.maxItems || items.length < field.maxItems ? (
                  <Button type="dashed" icon={<PlusOutlined />} onClick={() => add({})} block>
                    {t('Add {{item}}', { item: t(field.itemLabel || 'Item').toLowerCase() })}
                  </Button>
                ) : (
                  <Typography.Text type="secondary">
                    {t('Up to {{count}} items', { count: field.maxItems })}
                  </Typography.Text>
                )}
              </Space>
            )}
          </Form.List>
        </Form.Item>
      );
    default:
      return null;
  }
}
