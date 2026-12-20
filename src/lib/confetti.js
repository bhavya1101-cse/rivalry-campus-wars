import confetti from "canvas-confetti";

export function celebrate(color = "#22d3ee") {
  const colors = [color, "#ffffff", "#facc15"];
  confetti({ particleCount: 90, spread: 75, origin: { y: 0.65 }, colors });
  setTimeout(() => confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0 }, colors }), 200);
  setTimeout(() => confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1 }, colors }), 350);
}
