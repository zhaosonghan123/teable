import {
  Button,
  cn,
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipTrigger,
} from '@teable/ui-lib/shadcn';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import { useChatEnabled } from '../hooks/useChatEnabled';
import { useChatPanelStore } from '../store/useChatPanelStore';

interface ChatTriggerProps {
  buttonClassName?: string;
  children?: React.ReactNode;
}

export const ChatTriggerButton = ({ buttonClassName }: ChatTriggerProps) => {
  const chatEnabled = useChatEnabled();
  const { toggleVisible: toggleChatPanel } = useChatPanelStore();

  return (
    <TooltipWrapper>
      <Button
        variant="ghost"
        size="sm"
        className={cn('size-[26px] p-0', buttonClassName, 'hover:bg-[#DCE3EF]')}
        onClick={toggleChatPanel}
      >
        <Image
          src="https://gh-fe.oss-cn-beijing.aliyuncs.com/ai-base/svg/ai-chat.svg"
          alt="AI对话"
          width={16}
          height={16}
        />
      </Button>
    </TooltipWrapper>
  );
};

const TooltipWrapper = ({ children }: ChatTriggerProps) => {
  const chatEnabled = useChatEnabled();
  const { t } = useTranslation(['common']);
  if (chatEnabled) return children;

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger>{children}</TooltipTrigger>
        <TooltipPortal>
          <TooltipContent>
            <p>{t('common:billing.unavailableInPlanTips')}</p>
          </TooltipContent>
        </TooltipPortal>
      </Tooltip>
    </TooltipProvider>
  );
};
