import type { IAIAppConfig } from '@teable/core';
import { FieldType } from '@teable/core';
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
  const { aiConfig } = field as { aiConfig: IAIAppConfig };
  const { type, aiAppId, appInputConfig, appOutputConfig } = aiConfig ?? {};

  const onConfigChange = (variable: string, value: string) => {
    // console.log(variable, value);
    onChange?.({
      aiConfig: {
        ...aiConfig,
        appInputConfig: {
          ...aiConfig?.appInputConfig,
          [variable]: value,
        },
      } as typeof aiConfig,
    });
  };

  const getActiveTypes = (type: string) => {
    if (type === 'select') {
      return [FieldType.SingleSelect];
    }
    if (type === 'number') {
      return [FieldType.Number];
    }
    if (type === 'text') {
      return [FieldType.SingleLineText];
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
    if (type === 'text') {
      return '文本';
    }
    return '';
  };

  const difyApp = difyAppList.find((app) => app.id === aiAppId);

  return (
    <div className="flex flex-col gap-y-2">
      <span className="text-sm">来源信息配置</span>
      {difyApp?.variables.map((variable) => (
        <div key={variable.label}>
          <div className="mb-2">
            {variable.label}（字段类型：{getTypeText(variable.type)}）
          </div>
          <FieldSelectForDifyApp
            selectedId={aiConfig?.appInputConfig?.[variable.variable]}
            onChange={(fieldId) => onConfigChange(variable.variable, fieldId)}
            activeTypes={getActiveTypes(variable.type)}
          />
        </div>
      ))}
      <span>输出信息配置</span>
    </div>
  );
};
