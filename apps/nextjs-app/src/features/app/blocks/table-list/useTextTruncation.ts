import { useCallback, useEffect, useRef, useState } from 'react';
export const useTextTruncation = <T extends HTMLElement = HTMLSpanElement>() => {
  const [isTruncated, setIsTruncated] = useState(false);
  const textRef = useRef<T>(null);

  const checkTruncation = useCallback(() => {
    if (textRef.current) {
      const element = textRef.current;
      setIsTruncated(element.scrollWidth > element.clientWidth);
    }
  }, []);

  useEffect(() => {
    checkTruncation();
    window.addEventListener('resize', checkTruncation);
    return () => window.removeEventListener('resize', checkTruncation);
  }, [checkTruncation]);

  return { textRef, isTruncated, checkTruncation };
};
