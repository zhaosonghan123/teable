import { useCallback, useEffect, useRef, useState } from 'react';
export const useTextTruncation = <T extends HTMLElement = HTMLSpanElement>() => {
  const [isTruncated, setIsTruncated] = useState(false);
  const textRef = useRef<T>(null);

  const checkTruncation = useCallback(() => {
    if (textRef.current) {
      const element = textRef.current;

      requestAnimationFrame(() => {
        if (!element) return;

        try {
          // 使用 Range API 来精确测量文本宽度
          const range = document.createRange();
          range.selectNodeContents(element);
          const textWidth = range.getBoundingClientRect().width;
          const containerWidth = element.getBoundingClientRect().width;

          setIsTruncated(textWidth > containerWidth);
        } catch (error) {
          // 降级到传统的 scrollWidth 方法
          setIsTruncated(element.scrollWidth > element.clientWidth + 1);
        }
      });
    }
  }, []);

  useEffect(() => {
    checkTruncation();
    window.addEventListener('resize', checkTruncation);
    return () => window.removeEventListener('resize', checkTruncation);
  }, [checkTruncation]);

  return { textRef, isTruncated, checkTruncation };
};
