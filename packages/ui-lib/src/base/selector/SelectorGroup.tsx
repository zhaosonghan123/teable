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
  CommandGroup,
} from '../../shadcn';

interface ISelectorItem {
  id: string;
  name: string;
  icon?: React.ReactNode;
}

interface ISelectorGroup {
  label: string;
  groupType: string;
  children: ISelectorItem[];
}

export type ISelectorGroupProps<T = ISelectorGroup> = {
  className?: string;
  contentClassName?: string;
  readonly?: boolean;
  selectedId?: string;
  placeholder?: string;
  searchTip?: string;
  emptyTip?: string;
  defaultName?: string;
  candidates?: T[];
  onChange?: (id: string, groupType: string) => void;
};

export const SelectorGroup: React.FC<ISelectorGroupProps> = ({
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
  const [searchValue, setSearchValue] = useState('');
  const ref = useRef<HTMLButtonElement>(null);

  const { selected, itemToGroupTypeMap } = useMemo(() => {
    const map: Record<string, ISelectorItem> = {};
    const groupTypeMap: Record<string, string> = {};
    let selectedItem: ISelectorItem | undefined;

    candidates.forEach((group) => {
      group.children.forEach((item) => {
        map[item.id] = item;
        groupTypeMap[item.id] = group.groupType;
        if (item.id === selectedId) {
          selectedItem = item;
        }
      });
    });

    return {
      candidatesMap: map,
      selected: selectedItem,
      itemToGroupTypeMap: groupTypeMap,
    };
  }, [candidates, selectedId]);

  // 过滤分组，只显示有匹配结果的分组
  const filteredGroups = useMemo(() => {
    if (!searchValue) return candidates.filter((group) => group.children.length > 0);

    return candidates
      .map((group) => ({
        ...group,
        children: group.children.filter((item) => {
          const text = item.name || item.id;
          return text?.toLocaleLowerCase().includes(searchValue.toLocaleLowerCase());
        }),
      }))
      .filter((group) => group.children.length > 0);
  }, [candidates, searchValue]);

  const totalItems = useMemo(() => {
    return candidates.reduce((total, group) => total + group.children.length, 0);
  }, [candidates]);

  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger asChild>
        <Button
          ref={ref}
          disabled={readonly || !totalItems}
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
            <span className="shrink-0">{placeholder}</span>
          )}
          <div className="grow"></div>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn('w-full max-w-[200px] p-0', contentClassName)}
        style={{ minWidth: ref.current?.offsetWidth }}
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={searchTip}
            value={searchValue}
            onValueChange={setSearchValue}
          />
          <CommandEmpty>{emptyTip}</CommandEmpty>
          <CommandList>
            {filteredGroups.map((group) => (
              <div key={group.label}>
                <CommandGroup heading={group.label}>
                  {group.children.map(({ id, name, icon }) => (
                    <CommandItem
                      key={id}
                      value={id}
                      title={name}
                      onSelect={() => {
                        const groupType = itemToGroupTypeMap[id];
                        onChange?.(id, groupType);
                        setOpen(false);
                        setSearchValue('');
                      }}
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
                  ))}
                </CommandGroup>
              </div>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
