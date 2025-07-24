import type { FieldType } from '@teable/core';
import { useFields, useFieldStaticGetter } from '@teable/sdk/hooks';
import { SelectorActive } from '@teable/ui-lib/base/selector/SelectorActive';
import { useTranslation } from 'next-i18next';
import { tableConfig } from '@/features/i18n/table.config';

interface IFieldSelectForDifyAppProps {
  selectedId?: string;
  activeTypes?: FieldType[];
  onChange: (fieldId: string) => void;
  excludeFieldId?: string;
}

export const FieldSelectForDifyApp: React.FC<IFieldSelectForDifyAppProps> = (props) => {
  const { selectedId, activeTypes = [], onChange, excludeFieldId } = props;
  let fields = useFields({ withHidden: true, withDenied: true });
  // 如果是编辑，需要过滤掉正在编辑的字段
  if (excludeFieldId) {
    fields = fields.filter((f) => f.id !== excludeFieldId);
  }
  const { t } = useTranslation(tableConfig.i18nNamespaces);
  const getFieldStatic = useFieldStaticGetter();
  const disabledHoverText = '该字段类型与应用输入字段类型不匹配';

  return (
    <SelectorActive
      className="w-full"
      placeholder={t('table:field.editor.selectField')}
      selectedId={selectedId}
      onChange={onChange}
      candidates={fields.map((f) => {
        const Icon = getFieldStatic(f.type, {
          isLookup: f.isLookup,
          hasAiConfig: Boolean(f.aiConfig),
          deniedReadRecord: !f.canReadFieldRecord,
        }).Icon;
        const disabled = !activeTypes.includes(f.type);
        return {
          id: f.id,
          name: f.name,
          icon: <Icon className="size-4 shrink-0" />,
          disabled,
          disabledHoverText,
        };
      })}
    />
  );
};
