import type { Table } from '@teable/sdk/model';
import {
  Button,
  cn,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@teable/ui-lib/shadcn';
import { Input } from '@teable/ui-lib/shadcn/ui/input';
import { useRouter } from 'next/router';
import React, { useEffect, useRef, useState } from 'react';
import { useClickAway } from 'react-use';
import { Emoji } from '../../components/emoji/Emoji';
import { EmojiPicker } from '../../components/emoji/EmojiPicker';
import TableIcon from './assets/table.svg';
import { TableOperation } from './TableOperation';
import { useTextTruncation } from './useTextTruncation';

interface IProps {
  table: Table;
  isActive: boolean;
  isDragging?: boolean;
  className?: string;
  open?: boolean;
  href: string;
}

export const TableListItem: React.FC<IProps> = ({
  table,
  isActive,
  className,
  isDragging,
  href,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [open, setOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const viewId = router.query.viewId;

  const { textRef, isTruncated, checkTruncation } = useTextTruncation<HTMLParagraphElement>();

  useEffect(() => {
    checkTruncation();
  }, [table.name, checkTruncation, isHovered]);

  const navigateHandler = async () => {
    router.push(href, undefined, { shallow: Boolean(viewId) });
  };

  useEffect(() => {
    if (isEditing) {
      setTimeout(() => inputRef.current?.focus());
    }
  }, [isEditing]);

  useClickAway(inputRef, () => {
    if (isEditing && inputRef.current?.value && inputRef.current.value !== table.name) {
      table.updateName(inputRef.current.value);
    }
    setIsEditing(false);
  });

  return (
    <>
      <Button
        variant={'ghost'}
        asChild
        className={cn(
          'w-full px-[10px] justify-start text-sm font-normal gap-0 group bg-popover shrink-0 hover:bg-[#F3F3F3] text-[#1F1F1F]',
          className,
          {
            '!bg-[#F0F5FF] !text-[#2266FF]': isActive,
          }
        )}
        onClick={navigateHandler}
        onContextMenu={() => setOpen(true)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div>
          {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
          <div className="mr-[5px]" onClick={(e) => e.stopPropagation()}>
            <EmojiPicker
              className="flex size-5 items-center justify-center hover:bg-muted-foreground/60"
              onChange={(icon: string) => table.updateIcon(icon)}
              disabled={!table.permission?.['table|update']}
            >
              {table.icon ? (
                <Emoji emoji={table.icon} size={'1rem'} />
              ) : (
                <div
                  className={cn('flex size-5 items-center justify-center text-[#7A818D]', {
                    '!text-[#2266FF]': isActive,
                  })}
                >
                  <TableIcon />
                </div>
              )}
            </EmojiPicker>
          </div>
          {isTruncated ? (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <p
                    ref={textRef}
                    className="grow truncate"
                    onDoubleClick={() => {
                      table.permission?.['table|update'] && setIsEditing(true);
                    }}
                  >
                    {' ' + table.name}
                  </p>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{table.name}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            <p
              ref={textRef}
              className="grow truncate"
              onDoubleClick={() => {
                table.permission?.['table|update'] && setIsEditing(true);
              }}
            >
              {' ' + table.name}
            </p>
          )}
          {!isDragging && (isHovered || open) && (
            <TableOperation
              table={table}
              className="size-4 shrink-0"
              onRename={() => setIsEditing(true)}
              open={open}
              setOpen={setOpen}
              isActive={isActive}
            />
          )}
        </div>
      </Button>
      {isEditing && (
        <Input
          ref={inputRef}
          type="text"
          placeholder="name"
          defaultValue={table.name}
          style={{
            boxShadow: 'none',
          }}
          className="round-none absolute left-0 top-0 size-full cursor-text bg-background px-4 outline-none"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (e.currentTarget.value && e.currentTarget.value !== table.name) {
                table.updateName(e.currentTarget.value);
              }
              setIsEditing(false);
            }
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
        />
      )}
    </>
  );
};
