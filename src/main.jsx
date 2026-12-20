import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { GameProvider } from "./store/GameContext.jsx";
import "./index.css";

// Glow burst wherever you touch a button or glass card
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest?.("button, a, .glass, .panel, .hex, .target")) return;
  const g = document.createElement("span");
  g.className = "touch-glow";
  g.style.left = e.clientX + "px";
  g.style.top = e.clientY + "px";
  document.body.appendChild(g);
  setTimeout(() => g.remove(), 650);
}, { passive: true });

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <div className="aurora"><span /></div>
    <GameProvider>
      <App />
    </GameProvider>
  </BrowserRouter>
);
