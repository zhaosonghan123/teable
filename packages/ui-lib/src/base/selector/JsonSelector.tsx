import { ChevronRight, Check } from '@teable/icons';
import { useMemo, useRef, useState } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  Button,
  cn,
  Command,
  CommandEmpty,
  CommandItem,
  CommandList,
  CommandGroup,
} from '../../shadcn';

interface JsonNode {
  key: string;
  value: unknown;
  path: string;
  isObject: boolean;
  children?: JsonNode[];
}

interface JsonSelectorProps {
  className?: string;
  contentClassName?: string;
  readonly?: boolean;
  placeholder?: string;
  searchTip?: string;
  emptyTip?: string;
  data: Record<string, unknown>;
  multiple?: boolean;
  selectedPaths?: string[];
  onChange?: (keys: string[], paths: string[]) => void;
}

export const JsonSelector: React.FC<JsonSelectorProps> = ({
  className,
  contentClassName,
  readonly = false,
  placeholder = ' 请选择',
  emptyTip = 'No found.',
  data,
  multiple = false,
  selectedPaths = [],
  onChange,
}) => {
  const [open, setOpen] = useState(false);

  // 初始化展开状态，确保选中的项目可见
  const getInitialExpandedPaths = () => {
    const paths = new Set<string>();
    selectedPaths.forEach((path) => {
      // 为选中项目的所有父级路径添加到展开集合
      const parts = path.split('.');
      for (let i = 0; i < parts.length - 1; i++) {
        const parentPath = parts.slice(0, i + 1).join('.');
        paths.add(parentPath);
      }
    });
    return paths;
  };

  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(getInitialExpandedPaths());
  const ref = useRef<HTMLButtonElement>(null);

  // 将 JSON 数据转换为树形结构
  const jsonTree = useMemo(() => {
    const buildTree = (obj: Record<string, unknown>, parentPath = ''): JsonNode[] => {
      if (!obj || typeof obj !== 'object') return [];

      return Object.entries(obj).map(([key, value]) => {
        const currentPath = parentPath ? `${parentPath}.${key}` : key;
        const isObject = Boolean(value && typeof value === 'object' && !Array.isArray(value));

        return {
          key,
          value,
          path: currentPath,
          isObject,
          children: isObject ? buildTree(value as Record<string, unknown>, currentPath) : undefined,
        };
      });
    };

    return buildTree(data);
  }, [data]);

  // 从路径中提取 keys
  const selectedKeys = useMemo(() => {
    return selectedPaths.map((path) => path.split('.').pop() || '');
  }, [selectedPaths]);

  // 获取选中项的显示文本
  const selectedText = useMemo(() => {
    if (selectedKeys.length === 0) return <span className="text-gray-400">{placeholder}</span>;
    if (selectedKeys.length === 1) return selectedKeys[0];
    return `${selectedKeys.length} items selected`;
  }, [selectedKeys, placeholder]);

  // 处理选择
  const handleSelect = (key: string, path: string, isObject: boolean) => {
    // 只允许选择叶子节点（非对象节点）
    if (isObject) {
      return;
    }

    if (multiple) {
      const keyIndex = selectedKeys.indexOf(key);
      const pathIndex = selectedPaths.indexOf(path);

      let newKeys: string[];
      let newPaths: string[];

      if (keyIndex > -1) {
        // 取消选择
        newKeys = selectedKeys.filter((_, index) => index !== keyIndex);
        newPaths = selectedPaths.filter((_, index) => index !== pathIndex);
      } else {
        // 添加选择
        newKeys = [...selectedKeys, key];
        newPaths = [...selectedPaths, path];
      }

      onChange?.(newKeys, newPaths);
    } else {
      // 单选
      onChange?.([key], [path]);
      setOpen(false);
      // 重置展开状态
      setExpandedPaths(new Set());
    }
  };

  // 检查是否选中
  const isSelected = (key: string, path: string) => {
    return selectedPaths.includes(path);
  };

  // 处理展开（只展开，不收起）
  const handleMouseEnter = (path: string) => {
    setExpandedPaths((prev) => new Set(prev).add(path));
  };

  // 渲染树节点
  const renderTreeNode = (node: JsonNode, level = 0): React.ReactNode => {
    const isExpanded = expandedPaths.has(node.path);
    const selected = isSelected(node.key, node.path);

    if (node.isObject && node.children) {
      // 有子级的节点
      return (
        <div key={node.path} onMouseEnter={() => handleMouseEnter(node.path)}>
          <CommandItem
            value={node.key}
            onSelect={() => handleSelect(node.key, node.path, node.isObject)}
            className="flex items-center justify-between"
          >
            <div className="flex items-center flex-1 min-w-0">
              <div style={{ paddingLeft: `${level * 12}px` }} className="flex items-center">
                <div className="w-3 h-3 flex items-center justify-center">
                  <ChevronRight
                    className={cn('h-3 w-3 transition-transform', isExpanded ? 'rotate-90' : '')}
                  />
                </div>
                <span className="truncate ml-2">{node.key}</span>
              </div>
            </div>
            {selected && <Check className="h-4 w-4 text-green-600" />}
          </CommandItem>

          {/* 子节点在同一个 hover 容器内 */}
          {isExpanded && (
            <div className="ml-2">
              {node.children.map((child) => renderTreeNode(child, level + 1))}
            </div>
          )}
        </div>
      );
    } else {
      // 叶子节点
      return (
        <CommandItem
          key={node.path}
          value={node.key}
          onSelect={() => handleSelect(node.key, node.path, node.isObject)}
          className="flex items-center justify-between"
        >
          <div className="flex items-center flex-1 min-w-0">
            <div style={{ paddingLeft: `${level * 12}px` }} className="flex items-center">
              <div className="w-3 h-3"></div>
              <span className="truncate ml-2">{node.key}</span>
            </div>
          </div>
          {selected && <Check className="h-4 w-4 text-green-600" />}
        </CommandItem>
      );
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (newOpen) {
          // 打开时设置初始展开状态
          setExpandedPaths(getInitialExpandedPaths());
        } else {
          // 关闭时重置展开状态
          setExpandedPaths(new Set());
        }
      }}
      modal={true}
    >
      <PopoverTrigger asChild>
        <Button
          ref={ref}
          disabled={readonly}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn('flex gap-2 font-normal px-4', className)}
        >
          <span className="text-ellipsis whitespace-nowrap overflow-hidden">{selectedText}</span>
          <div className="grow"></div>
          <ChevronRight className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn('w-full max-w-[300px] p-0', contentClassName)}
        style={{ minWidth: ref.current?.offsetWidth }}
      >
        <Command shouldFilter={false}>
          <CommandEmpty>{emptyTip}</CommandEmpty>
          <CommandList className="max-h-[250px] overflow-y-auto">
            <CommandGroup>{jsonTree.map((node) => renderTreeNode(node))}</CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
