import { forwardRef, useImperativeHandle } from "react";
import useTimer from "@/hooks/useTimer";
import { Button } from "antd";

const Index = forwardRef((props, ref) => {
  useImperativeHandle(ref, () => ({}));
  const { elapsedTime, startTimer, pauseTimer, resetTimer } = useTimer();

  return (
    <div>
      <p>已进行 {elapsedTime} s</p>
      <Button onClick={() => startTimer()}>Start</Button>
      <Button onClick={() => pauseTimer()}>Pause</Button>
      <Button onClick={() => resetTimer()}>Reset</Button>
    </div>
  );
});

Index.displayName = "Index";
export default Index;
