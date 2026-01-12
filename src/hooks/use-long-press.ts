"use client";

import { useCallback, useRef } from 'react';

export const useLongPress = (
  onLongPress: (event: React.MouseEvent | React.TouchEvent) => void,
  {
    shouldPreventDefault = true,
    delay = 300,
  } = {}
) => {
  const timeout = useRef<NodeJS.Timeout>();
  const target = useRef<EventTarget>();

  const start = useCallback(
    (event: React.MouseEvent | React.TouchEvent) => {
      if (shouldPreventDefault && event.target) {
        event.target.addEventListener("contextmenu", (e) => e.preventDefault(), {
          once: true,
        });
      }
      target.current = event.target;
      timeout.current = setTimeout(() => onLongPress(event), delay);
    },
    [onLongPress, delay, shouldPreventDefault]
  );

  const clear = useCallback(() => {
    timeout.current && clearTimeout(timeout.current);
  }, []);

  return {
    onMouseDown: (e: React.MouseEvent) => start(e),
    onTouchStart: (e: React.TouchEvent) => start(e),
    onMouseUp: clear,
    onMouseLeave: clear,
    onTouchEnd: clear,
  };
};
