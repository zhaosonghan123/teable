import { LRUCache } from 'lru-cache';
import type { IGridTheme } from '../../configs';
import { GRID_DEFAULT } from '../../configs';
import type { IRectangle } from '../../interface';
import type { SpriteManager } from '../../managers';
import { GridInnerIcon } from '../../managers';
import { isPointInsideRectangle } from '../../utils';
import { drawRect, drawSingleLineText, drawRoundPoly } from '../base-renderer/baseRenderer';
import { CellRegionType, CellType } from './interface';
import type {
  IInternalCellRenderer,
  ICellRenderProps,
  ISelectCell,
  ICellMeasureProps,
  ICellClickProps,
  ICellClickCallback,
} from './interface';

// 添加全局状态存储省略号信息
const cellEllipsisState = new Map<string, boolean>();

// 生成唯一的单元格标识
const getCellKey = (cell: ISelectCell, rect: IRectangle) => {
  const { displayData } = cell;
  return `${Math.floor(rect.x)}-${Math.floor(rect.y)}-${Math.floor(rect.width)}-${displayData.join(',')}`;
};

enum ISelectRegionType {
  Content = 'Content',
  DeleteBtn = 'DeleteBtn',
}

interface ISelectRegion extends IRectangle {
  type: ISelectRegionType;
}

const positionCache: LRUCache<string, ISelectRegion[]> = new LRUCache({
  max: 10,
});

const OPTION_RADIUS = 6;
const OPTION_GAP_SIZE = 6;
const OPTION_PADDING_HORIZONTAL = 8;
const SELECT_CELL_PADDING_TOP = 6;

const { cellHorizontalPadding, maxRowCount } = GRID_DEFAULT;

const drawLabel = (
  ctx: CanvasRenderingContext2D,
  props: {
    x: number;
    y: number;
    width: number;
    text: string;
    maxTextWidth: number;
    textColor: string;
    bgColor: string;
    editable?: boolean;
    theme: IGridTheme;
    spriteManager: SpriteManager;
  }
) => {
  const { x, y, width, text, maxTextWidth, textColor, bgColor, editable, theme, spriteManager } =
    props;
  const { fontSizeXS, iconSizeSM, iconSizeXS } = theme;

  drawRect(ctx, {
    x,
    y,
    width,
    height: iconSizeSM,
    radius: OPTION_RADIUS,
    fill: bgColor,
  });
  drawSingleLineText(ctx, {
    text,
    x: x + OPTION_PADDING_HORIZONTAL,
    y: y + (iconSizeSM - fontSizeXS) / 2 + 0.5,
    fill: textColor,
    maxWidth: maxTextWidth,
    fontSize: fontSizeXS,
  });

  if (editable) {
    // 使用更小的图标尺寸
    const deleteIconSize = iconSizeXS * 0.75; // 缩小到原来的 75%

    spriteManager.drawSprite(ctx, {
      sprite: GridInnerIcon.Close,
      x: x + width - deleteIconSize - OPTION_PADDING_HORIZONTAL + 2,
      y: y + (iconSizeSM - deleteIconSize) / 2, // 垂直居中
      size: deleteIconSize, // 使用缩小后的尺寸
      theme,
      colors: [textColor, textColor],
    });
  }
};

export const selectCellRenderer: IInternalCellRenderer<ISelectCell> = {
  type: CellType.Select,
  needsHoverPositionWhenActive: true,
  measure: (cell: ISelectCell, props: ICellMeasureProps) => {
    const { displayData, readonly, isMultiple } = cell;
    const { ctx, theme, width, height, isActive } = props;
    const { cellTextColor, fontSizeXS, iconSizeSM, iconSizeXS } = theme;

    if (!displayData.length) return { width, height, totalHeight: height };

    // 计算下拉图标占用的空间
    const dropdownIconSpace = isActive && !isMultiple && !readonly ? iconSizeXS : 0;

    const drawArea: IRectangle = {
      x: cellHorizontalPadding,
      y: SELECT_CELL_PADDING_TOP,
      width: width - 2 * cellHorizontalPadding + iconSizeXS * 0.25 - dropdownIconSpace,
      height: height - SELECT_CELL_PADDING_TOP,
    };

    let lineCount = 1;
    let x = drawArea.x;
    let y = drawArea.y;

    // 更新删除按钮宽度计算
    const deleteIconSize = iconSizeXS * 0.75; // 与 drawLabel 中保持一致
    const deleteBtnWidth = !readonly ? deleteIconSize : 0;
    const maxTextWidth = drawArea.width - OPTION_GAP_SIZE * 2 - deleteBtnWidth;
    const totalOptionPadding = OPTION_PADDING_HORIZONTAL * 2 + deleteBtnWidth;
    const rightEdgeOfDrawArea = drawArea.x + drawArea.width;
    const lineHeight = iconSizeSM + OPTION_GAP_SIZE;

    // 修复缓存键，包含状态信息
    const cacheKey = `${String(width)}-${displayData.join(',')}-${Boolean(isActive)}-${Boolean(isMultiple)}-${Boolean(readonly)}`;
    const positions: ISelectRegion[] = [];

    for (const text of displayData) {
      const { width: displayWidth } = drawSingleLineText(ctx, {
        text,
        fill: cellTextColor,
        maxWidth: maxTextWidth,
        needRender: false,
        fontSize: fontSizeXS,
      });

      const labelWidth = displayWidth + totalOptionPadding;

      if (x !== drawArea.x && x + labelWidth > rightEdgeOfDrawArea) {
        lineCount++;
        x = drawArea.x;
        y += lineHeight;
      }

      positions.push({
        type: ISelectRegionType.Content,
        x,
        y: y + 2,
        width: displayWidth + OPTION_PADDING_HORIZONTAL + 2,
        height: lineHeight,
      });

      if (!readonly) {
        positions.push({
          type: ISelectRegionType.DeleteBtn,
          x: x + labelWidth - deleteIconSize - OPTION_PADDING_HORIZONTAL + 2,
          y: y + 2,
          width: deleteIconSize,
          height: lineHeight,
        });
      }

      x += labelWidth + OPTION_PADDING_HORIZONTAL;
    }

    positionCache.set(cacheKey, positions);

    const totalHeight = SELECT_CELL_PADDING_TOP + lineCount * lineHeight;
    const displayRowCount = Math.min(maxRowCount, lineCount);

    return {
      width,
      height: Math.max(height, SELECT_CELL_PADDING_TOP + displayRowCount * lineHeight),
      totalHeight,
    };
  },
  // eslint-disable-next-line sonarjs/cognitive-complexity
  draw: (cell: ISelectCell, props: ICellRenderProps) => {
    const { ctx, rect, theme, isActive, spriteManager } = props;
    const { displayData, choiceMap, readonly, isMultiple } = cell;
    const { x: _x, y: _y, width: cellWidth, height } = rect; // 重命名避免冲突
    const clipEnable = !isActive && displayData.length;
    const { fontSizeXS, fontFamily, iconSizeXS, iconSizeSM, cellOptionBg, cellOptionTextColor } =
      theme;

    // 计算下拉图标占用的空间
    const dropdownIconSpace = isActive && !isMultiple && !readonly ? iconSizeXS : 0;

    const drawArea: IRectangle = {
      x: _x + cellHorizontalPadding,
      y: _y + SELECT_CELL_PADDING_TOP,
      width: cellWidth - 2 * cellHorizontalPadding + iconSizeXS * 0.25 - dropdownIconSpace,
      height: height - SELECT_CELL_PADDING_TOP,
    };
    const combinedHeight = iconSizeSM + OPTION_GAP_SIZE;
    const rows = isActive
      ? Infinity
      : Math.max(1, Math.floor((drawArea.height - iconSizeSM) / combinedHeight) + 1);
    const editable = !readonly && isActive;

    // 更新删除按钮宽度计算
    const deleteIconSize = iconSizeXS * 0.75;
    const deleteBtnWidth = editable ? deleteIconSize : 0;
    const maxTextWidth = drawArea.width - OPTION_GAP_SIZE * 2 - deleteBtnWidth;
    const totalOptionPadding = OPTION_PADDING_HORIZONTAL * 2 + deleteBtnWidth;
    const rightEdgeOfDrawArea = drawArea.x + drawArea.width;

    let row = 1;
    let x = drawArea.x;
    let y = drawArea.y;
    let hasEllipsis = false; // 添加省略号标识
    const cellKey = getCellKey(cell, rect); // 生成单元格标识

    ctx.save();
    ctx.beginPath();

    if (clipEnable) {
      ctx.rect(_x, _y, cellWidth, height);
      ctx.clip();
    }

    ctx.font = `${fontSizeXS}px ${fontFamily}`;

    for (const text of displayData) {
      const choice = choiceMap?.[text];
      const bgColor = choice?.backgroundColor || cellOptionBg;
      const textColor = choice?.color || cellOptionTextColor;

      const { width: displayWidth, text: displayText } = drawSingleLineText(ctx, {
        text,
        fill: textColor,
        maxWidth: maxTextWidth,
        fontSize: fontSizeXS,
        needRender: false, // 先测量，不渲染
      });

      // 在这里判断是否有省略号 - 这是真实的判断结果
      if (displayText !== text && displayText.includes('...')) {
        hasEllipsis = true;
      }

      const labelWidth = Math.min(displayWidth + totalOptionPadding, drawArea.width);

      if (x !== drawArea.x && x + labelWidth > rightEdgeOfDrawArea && row < rows) {
        row++;
        y += combinedHeight;
        x = drawArea.x;
      }

      drawLabel(ctx, {
        x,
        y,
        width: labelWidth,
        text: displayText, // 使用处理后的文本
        maxTextWidth,
        textColor,
        bgColor,
        editable,
        theme,
        spriteManager,
      });

      x += labelWidth + OPTION_PADDING_HORIZONTAL;
      if (x > rightEdgeOfDrawArea && row >= rows) break;
    }

    // 在单元格选中且为单选时绘制下拉图标
    if (isActive && !isMultiple && !readonly) {
      const columnHeadPadding = 8;
      const menuSize = 12;
      // 使用与列头完全相同的定位方式
      const menuLeft = _x + cellWidth - columnHeadPadding - menuSize;
      const menuRight = _x + cellWidth - columnHeadPadding;
      const menuCenterX = _x + cellWidth - columnHeadPadding - menuSize / 2;
      const menuCenterY = _y + height / 2;

      // 绘制与列头完全一致的三角形下拉图标
      drawRoundPoly(ctx, {
        points: [
          {
            x: menuLeft,
            y: menuCenterY - menuSize / 4,
          },
          {
            x: menuRight,
            y: menuCenterY - menuSize / 4,
          },
          {
            x: menuCenterX,
            y: menuCenterY + menuSize / 4,
          },
        ],
        radiusAll: 1,
        fill: theme.iconFgCommon,
      });
    }

    // 将判断结果存储到全局状态
    cellEllipsisState.set(cellKey, hasEllipsis);

    ctx.restore();
  },
  // eslint-disable-next-line sonarjs/cognitive-complexity
  checkRegion: (cell: ISelectCell, props: ICellClickProps, shouldCalculate?: boolean) => {
    const { data, displayData, readonly, isMultiple } = cell;
    const { width, isActive, hoverCellPosition, activeCellBound } = props;
    const editable = !readonly && isActive && activeCellBound;
    if (!editable) return { type: CellRegionType.Blank };

    const { scrollTop } = activeCellBound;
    const [hoverX, hoverY] = hoverCellPosition;

    // 修复缓存键，与 measure 方法保持一致
    const cacheKey = `${String(width)}-${displayData.join(',')}-${Boolean(isActive)}-${Boolean(isMultiple)}-${Boolean(readonly)}`;
    const positions = positionCache.get(cacheKey);

    if (!positions) return { type: CellRegionType.Blank };

    for (let i = 0; i < positions.length; i++) {
      const { type, x, y, width, height } = positions[i];

      if (isPointInsideRectangle([hoverX, scrollTop + hoverY], [x, y], [x + width, y + height])) {
        if (!shouldCalculate) {
          return {
            type:
              type === ISelectRegionType.DeleteBtn ? CellRegionType.Update : CellRegionType.Preview,
            data: null,
          };
        }

        const realIndex = Math.floor(i / 2);

        if (type === ISelectRegionType.DeleteBtn) {
          const result = data.filter((_, index) => index !== realIndex);
          return {
            type: CellRegionType.Update,
            data: result.length ? result : null,
          };
        }
        return {
          type: CellRegionType.Preview,
          data: (data[realIndex] as { id: string; title: string })?.id,
        };
      }
    }

    return { type: CellRegionType.Blank };
  },
  onClick: (cell: ISelectCell, props: ICellClickProps, callback: ICellClickCallback) => {
    const { readonly, isEditingOnClick } = cell;
    const { isActive } = props;
    const cellRegion = selectCellRenderer.checkRegion?.(cell, props, true);
    if (!cellRegion) return;
    if (cellRegion.type === CellRegionType.Blank || cellRegion.type === CellRegionType.Preview) {
      const editable = !readonly && isActive;
      if (editable && isEditingOnClick) {
        return callback({ type: CellRegionType.ToggleEditing, data: null });
      }
      return;
    }
    // if (cellRegion.type === CellRegionType.Preview) {
    //   return cell?.onPreview?.(cellRegion.data as string);
    // }
    callback(cellRegion);
  },
};

// 添加获取省略号状态的方法
export const getSelectCellEllipsisState = (cell: ISelectCell, rect: IRectangle): boolean => {
  const cellKey = getCellKey(cell, rect);
  return cellEllipsisState.get(cellKey) ?? false;
};
