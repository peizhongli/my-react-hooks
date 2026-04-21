import { Divider } from "antd";
import "./App.css";
import OverflowPage from "@/pages/overflowPage";
import TimerPage from "@/pages/timerPage";

function App() {
  return (
    <div className="container">
      <OverflowPage />
      <Divider dashed />
      <TimerPage />
      <Divider dashed />
    </div>
  );
}

export default App;
