import { Zap } from '@teable/icons';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@teable/ui-lib/shadcn';
import { useTranslation } from 'next-i18next';
import { useState } from 'react';

// 尝试导入企业版自动化组件
let EnterpriseAutomationPage: React.ComponentType | null = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  EnterpriseAutomationPage = require('@ee/features/automation').AutomationPage;
} catch {
  EnterpriseAutomationPage = null;
}

interface AutomationModalProps {
  children?: React.ReactNode;
}

export const AutomationModal: React.FC<AutomationModalProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation('common');

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="flex h-[calc(100vh-80px)] !w-[calc(100vw-80px)] max-w-none flex-col gap-0 p-0">
        <DialogHeader className="border-b p-4">
          <DialogTitle className="flex items-center gap-2">
            <Zap className="size-5" />
            {t('noun.automation')}
          </DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-hidden">
          {EnterpriseAutomationPage && <EnterpriseAutomationPage />}
        </div>
      </DialogContent>
    </Dialog>
  );
};
