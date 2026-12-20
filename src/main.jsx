import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { GameProvider } from "./store/GameContext.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <div className="aurora"><span /></div>
    <GameProvider>
      <App />
    </GameProvider>
  </BrowserRouter>
);
