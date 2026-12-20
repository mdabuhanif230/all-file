import "@testing-library/jest-dom/vitest";

// jsdom does not implement scrollIntoView; the widget scrolls via scrollTop,
// but framer-motion and anchors may still reach it.
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}
