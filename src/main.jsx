import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { GameProvider } from "./store/GameContext.jsx";
import "./index.css";
import { unlockAudio, sfx } from "./lib/sound.js";

// Glow burst wherever you touch a button or glass card
// Unlock sound on every gesture (needed on iPhone/Chrome), and give every button a tap sound
["pointerdown", "keydown", "touchstart"].forEach((ev) => document.addEventListener(ev, unlockAudio, { passive: true }));

// Spring bounce when a button is released
document.addEventListener("pointerup", (e) => {
  const b = e.target.closest?.("button:not(:disabled), a, .hex");
  if (!b || b.closest(".arena")) return;
  b.classList.remove("spring-pop");
  void b.offsetWidth;
  b.classList.add("spring-pop");
  setTimeout(() => b.classList.remove("spring-pop"), 500);
}, { passive: true });

document.addEventListener("pointerdown", (e) => {
  const btn = e.target.closest?.("button:not(:disabled), a");
  if (btn && !btn.closest(".arena")) sfx.tap();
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
