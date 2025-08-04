import { Check, ChevronDown } from '@teable/icons';
import { useMemo, useRef, useState } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  Button,
  cn,
  CommandInput,
  Command,
  CommandEmpty,
  CommandItem,
  CommandList,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../shadcn';

export interface ISelectorActiveItem {
  id: string;
  name: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  disabledHoverText?: string;
}

export type ISelectorActiveProps<T = ISelectorActiveItem> = {
  className?: string;
  contentClassName?: string;
  readonly?: boolean;
  selectedId?: string;
  placeholder?: string;
  searchTip?: string;
  emptyTip?: string;
  defaultName?: string;
  candidates?: T[];
  onChange?: (id: string) => void;
};

const CommandItemActive: React.FC<{
  id: string;
  name: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  disabledHoverText?: string;
  selectedId: string;
  defaultName: string;
  onSelect: (id: string) => void;
}> = ({
  id,
  name,
  icon,
  disabled = false,
  disabledHoverText,
  selectedId,
  defaultName,
  onSelect,
}) => {
  const handleSelect = () => {
    if (!disabled) {
      onSelect(id);
    }
  };

  if (disabled && disabledHoverText) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div>
            <CommandItem
              key={id}
              value={id}
              disabled={disabled}
              onSelect={handleSelect}
              className={cn(
                disabled ? 'opacity-50 cursor-not-allowed data-[selected]:bg-transparent' : ''
              )}
            >
              <Check
                className={cn(
                  'mr-2 h-4 w-4 flex-shrink-0',
                  id === selectedId ? 'opacity-100' : 'opacity-0'
                )}
              />
              {icon}{' '}
              <span className={cn('ml-2 truncate', name ? '' : 'text-primary/60')}>
                {name ? name : defaultName}
              </span>
            </CommandItem>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{disabledHoverText}</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <CommandItem
      key={id}
      value={id}
      disabled={disabled}
      onSelect={handleSelect}
      className={cn(disabled ? 'opacity-50 cursor-not-allowed data-[selected]:bg-transparent' : '')}
    >
      <Check
        className={cn(
          'mr-2 h-4 w-4 flex-shrink-0',
          id === selectedId ? 'opacity-100' : 'opacity-0'
        )}
      />
      {icon}{' '}
      <span className={cn('ml-2 truncate', name ? '' : 'text-primary/60')}>
        {name ? name : defaultName}
      </span>
    </CommandItem>
  );
};

export const SelectorActive: React.FC<ISelectorActiveProps> = ({
  onChange,
  readonly,
  selectedId = '',
  placeholder,
  searchTip = 'Search...',
  emptyTip = 'No found.',
  defaultName = 'Untitled',
  className,
  contentClassName,
  candidates = [],
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  const candidatesMap = useMemo(
    () =>
      candidates.reduce(
        (pre, cur) => {
          pre[cur.id] = cur;
          return pre;
        },
        {} as Record<string, ISelectorActiveItem>
      ),
    [candidates]
  );
  const selected = candidatesMap[selectedId];

  const handleSelect = (id: string) => {
    onChange?.(id);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger asChild>
        <Button
          ref={ref}
          disabled={readonly || !candidates.length}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn('flex gap-2 font-normal px-4', className)}
        >
          {selected ? (
            <>
              {selected.icon}
              <span className="text-ellipsis whitespace-nowrap overflow-hidden">
                {selected.name}
              </span>
            </>
          ) : (
            <span className="shrink-0 text-gray-400">{placeholder}</span>
          )}
          <div className="grow"></div>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn('w-full max-w-[200px] p-0', contentClassName)}
        style={{ minWidth: ref.current?.offsetWidth }}
      >
        <TooltipProvider>
          <Command
            filter={(value, search) => {
              if (!search) return 1;
              const item = candidatesMap[value];
              const text = item?.name || item?.id;
              if (text?.toLocaleLowerCase().includes(search.toLocaleLowerCase())) return 1;
              return 0;
            }}
          >
            <CommandInput placeholder={searchTip} />
            <CommandEmpty>{emptyTip}</CommandEmpty>
            <CommandList>
              {candidates.map(({ id, name, icon, disabled = false, disabledHoverText }) => (
                <CommandItemActive
                  key={id}
                  id={id}
                  name={name}
                  icon={icon}
                  disabled={disabled}
                  disabledHoverText={disabledHoverText}
                  selectedId={selectedId}
                  defaultName={defaultName}
                  onSelect={handleSelect}
                />
              ))}
            </CommandList>
          </Command>
        </TooltipProvider>
      </PopoverContent>
    </Popover>
  );
};
