import type { IAiAppConfig } from '@teable/core';
import { FieldType, FieldAIActionType } from '@teable/core';
import { JsonSelector } from '@teable/ui-lib/base/selector/JsonSelector';
import { useState } from 'react';
import type { IFieldEditorRo } from '../type';
import { FieldSelectForDifyApp } from './components/field-select';
import type { IDifyApp } from './TextFieldAiConfig';

interface IFieldDifyAppProps {
  field: Partial<IFieldEditorRo>;
  onChange?: (partialField: Partial<IFieldEditorRo>) => void;
  difyAppList: IDifyApp[];
}

export const FieldDifyAppConfig = (props: IFieldDifyAppProps) => {
  const { field, onChange, difyAppList } = props;
  const { aiConfig } = field;
  const isAiApp = aiConfig?.type === FieldAIActionType.AIApp;
  const aiAppId = isAiApp ? (aiConfig as IAiAppConfig).aiAppId : undefined;
  const appInputConfig = isAiApp ? (aiConfig as IAiAppConfig).appInputConfig : undefined;
  const appOutputConfig = isAiApp ? (aiConfig as IAiAppConfig).appOutputConfig : undefined;

  const onVariableChange = (variable: string, value: string) => {
    // console.log(variable, value);
    onChange?.({
      aiConfig: {
        ...aiConfig,
        appInputConfig: {
          ...(isAiApp ? (aiConfig as IAiAppConfig).appInputConfig : {}),
          [variable]: value,
        },
      } as IAiAppConfig,
    });
  };

  const onOutputConfigChange = (paths: string[]) => {
    onChange?.({
      aiConfig: {
        ...aiConfig,
        appOutputConfig: paths,
      } as IAiAppConfig,
    });
  };

  const getActiveTypes = (type: string) => {
    if (type === 'select') {
      return [FieldType.SingleSelect, FieldType.Number, FieldType.SingleLineText];
    }
    if (type === 'number') {
      return [FieldType.Number, FieldType.Rating, FieldType.Formula, FieldType.Rollup];
    }
    if (type === 'text-input') {
      return [
        FieldType.SingleLineText,
        FieldType.Number,
        FieldType.SingleSelect,
        FieldType.MultipleSelect,
        FieldType.Date,
        FieldType.User,
        FieldType.Rating,
        FieldType.Checkbox,
        FieldType.Formula,
        FieldType.Rollup,
        FieldType.Link,
        FieldType.CreatedTime,
        FieldType.LastModifiedTime,
        FieldType.CreatedBy,
        FieldType.LastModifiedBy,
      ];
    }
    if (type === 'paragraph') {
      return [
        FieldType.LongText,
        FieldType.SingleLineText,
        FieldType.Number,
        FieldType.SingleSelect,
        FieldType.MultipleSelect,
        FieldType.Date,
        FieldType.User,
        FieldType.Rating,
        FieldType.Checkbox,
        FieldType.Formula,
        FieldType.Rollup,
        FieldType.Link,
        FieldType.CreatedTime,
        FieldType.LastModifiedTime,
        FieldType.CreatedBy,
        FieldType.LastModifiedBy,
      ];
    }
    if (type === 'file') {
      return [FieldType.Attachment];
    }
    if (type === 'file-list') {
      return [FieldType.Attachment];
    }
    return [];
  };

  const getTypeText = (type: string) => {
    if (type === 'select') {
      return '单选';
    }
    if (type === 'number') {
      return '数字';
    }
    if (type === 'text-input') {
      return '单行文本';
    }
    if (type === 'paragraph') {
      return '多行文本';
    }

    if (type === 'file') {
      return '单个文件';
    }
    if (type === 'file-list') {
      return '多个文件';
    }
    return '';
  };

  const difyApp = difyAppList.find((app) => app.id === aiAppId);

  const jsonSelectorData = {
    user: {
      name: '张三',
      age: 25,
      address: {
        city: '北京',
        street: '长安街',
      },
    },
    settings: {
      theme: 'dark',
      language: 'zh-CN',
    },
  };

  return (
    <div className="flex flex-col gap-y-2">
      <span className="text-sm">来源信息配置</span>
      {difyApp?.variables.map((variable) => (
        <div key={variable.label}>
          <div className="mb-2">
            {variable.label}（字段类型：{getTypeText(variable.type)}）
          </div>
          <FieldSelectForDifyApp
            selectedId={isAiApp ? appInputConfig?.[variable.variable] : undefined}
            onChange={(fieldId) => onVariableChange(variable.variable, fieldId)}
            activeTypes={getActiveTypes(variable.type)}
          />
        </div>
      ))}
      <span>输出信息配置</span>
      <JsonSelector
        data={jsonSelectorData}
        selectedPaths={appOutputConfig}
        multiple={false}
        onChange={(keys, paths) => onOutputConfigChange(paths)}
      />
    </div>
  );
};
