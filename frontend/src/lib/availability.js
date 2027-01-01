export function reportUnavailable() {
  window.dispatchEvent(new CustomEvent("museum-unavailable"));
}
