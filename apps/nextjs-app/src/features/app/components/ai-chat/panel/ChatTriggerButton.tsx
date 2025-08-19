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
// import { useChatEnabled } from '../hooks/useChatEnabled';
import { useChatPanelStore } from '../store/useChatPanelStore';

interface ChatTriggerProps {
  buttonClassName?: string;
  children?: React.ReactNode;
}

export const ChatTriggerButton = ({ buttonClassName }: ChatTriggerProps) => {
  // 订阅计划是否支持，无用
  // const chatEnabled = useChatEnabled();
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
          width={15}
          height={15}
        />
      </Button>
    </TooltipWrapper>
  );
};

const TooltipWrapper = ({ children }: ChatTriggerProps) => {
  // const chatEnabled = useChatEnabled();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>{children}</TooltipTrigger>
        <TooltipPortal>
          <TooltipContent>
            <p>AI对话</p>
          </TooltipContent>
        </TooltipPortal>
      </Tooltip>
    </TooltipProvider>
  );
};
