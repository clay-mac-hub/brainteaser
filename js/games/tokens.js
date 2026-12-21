// Colored tokens shared by Code Breaker and Water Sort.
// Each color also has its own shape, so the game never depends on telling colors apart.
export const TOKENS = [
  { name: "red circle", color: "#ff7b6b", shape: '<circle cx="12" cy="12" r="9"/>' },
  { name: "blue square", color: "#7db7ff", shape: '<rect x="4" y="4" width="16" height="16"/>' },
  { name: "yellow triangle", color: "#ffe066", shape: '<path d="M12 2 23 21H1z"/>' },
  { name: "green diamond", color: "#7ed97a", shape: '<path d="M12 1 23 12 12 23 1 12z"/>' },
  { name: "purple star", color: "#c39bff", shape: '<path d="m12 1 3.2 7.6 8.2.7-6.2 5.4 1.9 8L12 18.4l-7.1 4.3 1.9-8L.6 9.3l8.2-.7z"/>' },
  { name: "orange plus", color: "#ffab4a", shape: '<path d="M8.5 2h7v6.5H22v7h-6.5V22h-7v-6.5H2v-7h6.5z"/>' },
  { name: "pink heart", color: "#ff9ed8", shape: '<path d="M12 22C5 16 1 12 1 7.500a5.500 5.500 0 0 1 11-1.500 5.500 5.500 0 0 1 11 1.500C23 12 19 16 12 22z"/>' },
  { name: "teal moon", color: "#55d6c9", shape: '<path d="M15 1.500A11 11 0 1 0 22.500 16 9.500 9.500 0 0 1 15 1.500z"/>' },
];

// Draws a token on an element, or an empty spot if there is no such token.
export function paint(el, id) {
  const token = TOKENS[id];
  el.classList.add("token");
  el.classList.toggle("empty", !token);
  el.style.setProperty("--c", token ? token.color : "");
  el.innerHTML = token ? `<svg viewBox="0 0 24 24" aria-hidden="true">${token.shape}</svg>` : "";
}
