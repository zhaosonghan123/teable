import { useMutation } from '@tanstack/react-query';
import type { IAiAppConfig, IAttachmentCellValue } from '@teable/core';
import {
  FieldType,
  FieldAIActionType,
  DateFormattingPreset,
  formatDateToString,
} from '@teable/core';
import type { IDifyAppVo } from '@teable/openapi';
import { runDifyApp } from '@teable/openapi';
import { useRecords, useLanDayjs } from '@teable/sdk/hooks';
import { JsonSelector } from '@teable/ui-lib/base/selector/JsonSelector';
import { Button, useToast } from '@teable/ui-lib/shadcn';
import type { IFieldEditorRo } from '../type';
import { FieldSelectForDifyApp } from './components/field-select';

interface IFieldDifyAppProps {
  field: Partial<IFieldEditorRo>;
  onChange?: (partialField: Partial<IFieldEditorRo>) => void;
  difyAppList: IDifyAppVo[];
}

export const FieldDifyAppConfig = (props: IFieldDifyAppProps) => {
  const { field, onChange, difyAppList } = props;
  const { aiConfig } = field;
  const isAiApp = aiConfig?.type === FieldAIActionType.AIApp;
  const aiAppId = isAiApp ? (aiConfig as IAiAppConfig).aiAppId : undefined;
  const appInputConfig = isAiApp ? (aiConfig as IAiAppConfig).appInputConfig : undefined;
  const appOutputConfig = isAiApp ? (aiConfig as IAiAppConfig).appOutputConfig : undefined;
  const testResult = isAiApp ? (aiConfig as IAiAppConfig).testResult : undefined;

  const { toast } = useToast();
  const dayjs = useLanDayjs();
  const onVariableChange = (variable: string, value: string) => {
    // console.log(variable, value);
    onChange?.({
      aiConfig: {
        ...aiConfig,
        appInputConfig: {
          ...(isAiApp ? (aiConfig as IAiAppConfig).appInputConfig : {}),
          [variable]: value,
        },
        appVariables: difyApp?.variables,
        testResult: undefined,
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

  const { records } = useRecords();
  const firstRecord = records?.[0];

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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getFieldVauleByFieldId = (record: any, fieldId: string) => {
    // 根据 fieldId 获取 record 中的值
    const field = record.fields?.[fieldId];
    const fieldType = record.fieldMap?.[fieldId]?.type;
    const fieldInfo = record.fieldMap?.[fieldId];
    switch (fieldType) {
      case FieldType.User:
        return field?.map((item: { title: string }) => item.title).join(',');
      case FieldType.Attachment:
        return getAttachmentValue(field);
      case FieldType.LastModifiedBy:
      case FieldType.CreatedBy:
        return field?.title;
      case FieldType.Rating:
        if (Number.isNaN(Number(field))) {
          return 0;
        }
        return Number(field) || 0;
      default:
        if (fieldInfo.cellValueType === 'dateTime') {
          return formatDateToString(
            field,
            fieldInfo?.options?.formatting || DateFormattingPreset.ISO
          );
        }
        return field;
    }
  };

  const getAttachmentValue = (field: IAttachmentCellValue) => {
    if (!field?.length) {
      return;
    }
    return field.map((item) => ({
      type: getFileTypeByUrl(item.name, item.mimetype),
      url: item?.headPreviewUrl,
      transfer_method: 'remote_url',
    }));
  };

  const getFileTypeByUrl = (name: string, mimetype: string) => {
    const extension = name.split('.').pop() || '';
    const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
    const documentExts = ['pdf', 'doc', 'docx', 'txt', 'md', 'xlsx', 'xls', 'ppt', 'pptx'];
    const audioExts = ['mp3', 'm4a', 'wav', 'amr'];
    const videoExts = ['mp4', 'mov', 'mpeg', 'webm'];

    if (imageExts.includes(extension)) return 'image';
    if (documentExts.includes(extension)) return 'document';
    if (audioExts.includes(extension)) return 'audio';
    if (videoExts.includes(extension)) return 'video';
    const type = mimetype.toLowerCase();
    if (type.startsWith('image/')) return 'image';
    if (type.startsWith('video/')) return 'video';
    if (type.startsWith('audio/')) return 'audio';
    if (type.startsWith('text/') || type.includes('pdf')) return 'document';
    return 'custom';
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getInputValueByType = (value: any, type: string) => {
    if (value === undefined || value === null) {
      return '';
    }
    if (type === 'file-list') {
      return value;
    }
    if (type === 'file') {
      return value?.[0];
    }

    if (type === 'number') {
      if (Number.isNaN(Number(value))) {
        return 0;
      }
      return Number(value) || 0;
    }
    return value?.toString() || '';
  };

  const { mutate: runDifyAppMutation, isLoading: isRunning } = useMutation({
    mutationFn: async () => {
      // 根据 appInputConfig 中的字段映射，构建输入数据
      const inputs: Record<string, string> = {};
      if (firstRecord && appInputConfig) {
        Object.entries(appInputConfig).forEach(([variable, fieldId]) => {
          const value = getFieldVauleByFieldId(firstRecord, fieldId);
          const variableObject = difyApp?.variables?.find((v) => v.variable === variable);

          inputs[variable] = getInputValueByType(value, variableObject?.type as string);
        });
      }
      return runDifyApp({
        appId: aiAppId!,
        inputs,
        context: null,
      });
    },
    onSuccess: (data) => {
      if (data.data.status) {
        toast({
          title: data.data.message,
        });
        return;
      }
      onChange?.({
        aiConfig: {
          ...aiConfig,
          testResult: data.data.data?.outputs as unknown as Record<string, string>,
        } as IAiAppConfig,
      });
    },
  });

  const onTestResultChange = () => {
    if (!records?.length) {
      console.log('没有记录数据');
      return;
    }

    // 检查必填字段是否都已选择
    const requiredVariables = difyApp?.variables?.filter((v) => v.required) || [];
    const missingRequiredFields: string[] = [];

    requiredVariables.forEach((variable) => {
      const fieldId = appInputConfig?.[variable.variable];
      if (!fieldId) {
        missingRequiredFields.push(variable.label);
      }
    });

    if (missingRequiredFields.length > 0) {
      toast({
        title: `请先选择以下必填字段：${missingRequiredFields.join('、')}`,
      });
      return;
    }

    runDifyAppMutation();
  };

  return (
    <div style={{ marginTop: '16px' }} className="flex flex-col gap-y-2">
      {/* <span className="text-sm">来源信息配置</span> */}
      {difyApp?.variables?.map((variable) => (
        <div key={variable.label} className="mb-2">
          <div className="relative mb-2 pl-2">
            <span>{variable.label}</span>
            <span className="ml-1 text-xs text-gray-400">
              （字段类型：{getTypeText(variable.type)}）
            </span>
            {variable.required && (
              <span
                style={{ left: '-5px', top: '15%' }}
                className="absolute text-lg font-bold text-red-500"
              >
                *
              </span>
            )}
          </div>
          <FieldSelectForDifyApp
            selectedId={isAiApp ? appInputConfig?.[variable.variable] : undefined}
            onChange={(fieldId) => onVariableChange(variable.variable, fieldId)}
            activeTypes={getActiveTypes(variable.type)}
            excludeFieldId={field?.id}
          />
        </div>
      ))}
      {!testResult && (
        <Button onClick={() => onTestResultChange()} disabled={isRunning}>
          {isRunning ? '运行中...' : '测试运行'}
        </Button>
      )}
      {testResult && (
        <>
          <span>输出信息配置</span>
          <JsonSelector
            data={testResult}
            selectedPaths={appOutputConfig}
            multiple={false}
            onChange={(keys, paths) => onOutputConfigChange(paths)}
          />
        </>
      )}
    </div>
  );
};
