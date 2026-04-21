import { useState, useRef, useEffect } from "react";

// interface UseTimerOptions<T> {}

interface UseTimerReturn {
  elapsedTime: number;
  startTimer: (callback?: () => void) => void;
  pauseTimer: (callback?: () => void) => void;
  resetTimer: (callback?: () => void) => void;
}

export default function useTimer(): UseTimerReturn {
  const [elapsedTime, setElapsedTime] = useState(0);

  // 存储动画帧 ID
  const rafIdRef = useRef<number>(null);
  // 存储开始时间（毫秒）
  const startTimeRef = useRef(0);
  // 存储暂停时的累计时间（毫秒）
  const accumulatedTimeRef = useRef(0);
  const isRunningRef = useRef(false);

  // 更新函数，由 requestAnimationFrame 循环调用
  const updateTimer = (timestamp: number) => {
    if (!isRunningRef.current) return;

    // 如果还没有开始时间，记录开始时间
    if (startTimeRef.current === 0) {
      startTimeRef.current = timestamp;
      rafIdRef.current = requestAnimationFrame(updateTimer);
      return;
    }

    // 计算流逝的毫秒数
    const elapsed =
      accumulatedTimeRef.current + (timestamp - startTimeRef.current);
    setElapsedTime(Number((elapsed / 1000).toFixed(4)));

    // 继续下一帧
    rafIdRef.current = requestAnimationFrame(updateTimer);
  };

  // 启动计时器
  const startTimer = (callback?: () => void) => {
    resetTimer();
    if (isRunningRef.current) return;
    // 重置 startTime，让下一帧重新获取基准时间
    startTimeRef.current = 0;
    isRunningRef.current = true;
    rafIdRef.current = requestAnimationFrame(updateTimer);
    callback?.();
  };

  // 暂停计时器
  const pauseTimer = (callback?: (elapsedTime: number) => void) => {
    if (!isRunningRef.current) return;
    // 获取当前精确时间，累加到 accumulatedTime
    const now = performance.now();
    accumulatedTimeRef.current += now - startTimeRef.current;
    isRunningRef.current = false;
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    callback?.(elapsedTime);
  };

  // 重置计时器
  const resetTimer = (callback?: () => void) => {
    pauseTimer();
    accumulatedTimeRef.current = 0;
    setElapsedTime(0);
    callback?.();
  };

  // 组件卸载时清理动画帧
  useEffect(() => {
    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  return {
    elapsedTime,
    startTimer,
    pauseTimer,
    resetTimer,
  };
}
