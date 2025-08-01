import { useQuery } from '@tanstack/react-query';
import type {
  IAiAppConfig,
  ISingleSelectFieldClassifyAIConfig,
  ISingleSelectFieldCustomizeAIConfig,
  ISingleSelectFieldAIConfig,
  ITextFieldAIConfig,
} from '@teable/core';
import { FieldAIActionType } from '@teable/core';
import { ListChecks, Pencil } from '@teable/icons';
import { getAvailableApps } from '@teable/openapi';
import { useBaseId } from '@teable/sdk/hooks';
import { SelectorGroup } from '@teable/ui-lib/base/selector/SelectorGroup';
import { Textarea } from '@teable/ui-lib/shadcn';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import { Fragment, useMemo } from 'react';
import { tableConfig } from '@/features/i18n/table.config';
import type { IFieldEditorRo } from '../type';
import { AttachmentSelect, FieldSelect, PromptEditorContainer } from './components';
import { FieldDifyAppConfig } from './FieldDifyAppConfig';

interface ISingleSelectFieldAiConfigProps {
  field: Partial<IFieldEditorRo>;
  onChange?: (partialField: Partial<IFieldEditorRo>) => void;
}

export const SingleSelectFieldAiConfig = (props: ISingleSelectFieldAiConfigProps) => {
  const { field, onChange } = props;
  const { aiConfig } = field;
  const { type, aiAppId } = (aiConfig as IAiAppConfig) ?? {};

  const { t } = useTranslation(tableConfig.i18nNamespaces);

  const baseId = useBaseId() as string;
  const { data: difyAppList = [] } = useQuery({
    queryKey: ['available-apps', baseId],
    queryFn: () =>
      getAvailableApps({ baseId }).then((res) => {
        console.log('res', res);
        console.log('res.data', res.data);
        return res.data.data;
      }),
    enabled: !!baseId,
  });

  const candidates = useMemo(
    () => [
      {
        label: '基础',
        groupType: 'base',
        children: [
          {
            id: FieldAIActionType.Classification,
            icon: <ListChecks className="size-4" />,
            name: t('table:field.aiConfig.type.classification'),
          },
          {
            id: FieldAIActionType.Customization,
            icon: <Pencil className="size-4" />,
            name: t('table:field.aiConfig.type.customization'),
          },
        ],
      },
      {
        label: '智能应用',
        groupType: 'aiApp',
        children: difyAppList?.map((app) => {
          const icon =
            app.icon_type === 'emoji' ? (
              // @ts-expect-error emoji-mart 类型定义不正确
              <em-emoji id={app.icon} size={14} />
            ) : (
              <Image src={app.icon_url || ''} width={16} height={16} alt={app.name} />
            );
          return {
            ...app,
            icon,
          };
        }),
      },
    ],
    [t, difyAppList]
  );

  const onConfigChange = (
    key: keyof ISingleSelectFieldClassifyAIConfig | keyof ISingleSelectFieldCustomizeAIConfig,
    value: unknown,
    groupType?: string
  ) => {
    switch (key) {
      case 'type':
        // 当类型改变时，重置整个配置，只保留type和groupType
        if (groupType === 'aiApp') {
          return onChange?.({
            aiConfig: {
              type: FieldAIActionType.AIApp,
              aiAppId: value as string,
              modelKey: '',
              appInputConfig: {},
              appOutputConfig: [],
            } as IAiAppConfig,
          });
        }
        return onChange?.({ aiConfig: { type: value } as ITextFieldAIConfig });
      case 'sourceFieldId':
        return onChange?.({
          aiConfig: { ...aiConfig, sourceFieldId: value as string } as ISingleSelectFieldAIConfig,
        });
      case 'attachPrompt':
        return onChange?.({
          aiConfig: {
            ...aiConfig,
            attachPrompt: value as string,
          } as ISingleSelectFieldClassifyAIConfig,
        });
      case 'prompt':
        return onChange?.({
          aiConfig: { ...aiConfig, prompt: value as string } as ISingleSelectFieldCustomizeAIConfig,
        });
      case 'attachmentFieldIds':
        return onChange?.({
          aiConfig: {
            ...aiConfig,
            attachmentFieldIds: value as string[],
          } as ISingleSelectFieldCustomizeAIConfig,
        });
      default:
        throw new Error(`Unsupported key: ${key}`);
    }
  };

  return (
    <Fragment>
      <div className="flex flex-col gap-y-2">
        {/* <span>{t('table:field.aiConfig.label.type')}</span>  */}
        <SelectorGroup
          className="w-full"
          placeholder={t('table:field.aiConfig.placeholder.type')}
          selectedId={type === FieldAIActionType.AIApp ? aiAppId : type}
          onChange={(id, groupType) => {
            onConfigChange('type', id, groupType);
          }}
          candidates={candidates}
        />
      </div>
      {type && type === FieldAIActionType.AIApp && (
        <FieldDifyAppConfig field={field} onChange={onChange} difyAppList={difyAppList} />
      )}
      {type && type !== FieldAIActionType.AIApp && (
        <>
          {type !== FieldAIActionType.Customization && (
            <Fragment>
              <div className="flex flex-col gap-y-2">
                <span>{t('table:field.aiConfig.label.sourceFieldForClassify')}</span>
                <FieldSelect
                  selectedId={(aiConfig as ISingleSelectFieldClassifyAIConfig)?.sourceFieldId}
                  onChange={(fieldId) => onConfigChange('sourceFieldId', fieldId)}
                />
              </div>
              <div className="flex flex-col gap-y-2">
                <span>{t('table:field.aiConfig.label.attachPrompt')}</span>
                <Textarea
                  placeholder={t('table:field.aiConfig.placeholder.attachPromptForClassify')}
                  className="w-full"
                  value={(aiConfig as ISingleSelectFieldClassifyAIConfig)?.attachPrompt || ''}
                  onChange={(e) => {
                    onConfigChange('attachPrompt', e.target.value);
                  }}
                />
              </div>
            </Fragment>
          )}
          {type === FieldAIActionType.Customization && (
            <Fragment>
              <div className="flex flex-col gap-y-2">
                <PromptEditorContainer
                  value={(aiConfig as ISingleSelectFieldCustomizeAIConfig)?.prompt || ''}
                  onChange={(value) => onConfigChange('prompt', value)}
                  label={t('table:field.aiConfig.label.prompt')}
                  placeholder={t('table:field.aiConfig.placeholder.prompt')}
                />
              </div>
              <div className="flex flex-col gap-y-2">
                <span>{t('table:field.default.attachment.title')}</span>
                <AttachmentSelect
                  value={
                    (aiConfig as ISingleSelectFieldCustomizeAIConfig)?.attachmentFieldIds || []
                  }
                  onChange={(value) => onConfigChange('attachmentFieldIds', value)}
                />
              </div>
            </Fragment>
          )}
        </>
      )}
    </Fragment>
  );
};
