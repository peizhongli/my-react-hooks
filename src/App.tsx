import { Divider } from "antd";
import "./App.css";
import OverflowPage from "@/pages/overflowPage";

function App() {
  return (
    <div className="container">
      <OverflowPage />
      <Divider dashed />
    </div>
  );
}

export default App;
