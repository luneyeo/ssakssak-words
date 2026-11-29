import "@testing-library/jest-dom";

// jsdom에는 포인터 캡처가 없어, sonner 토스트를 누르면 스와이프 처리에서 멈춘다
if (typeof window !== "undefined" && !HTMLElement.prototype.setPointerCapture) {
  HTMLElement.prototype.setPointerCapture = () => {};
  HTMLElement.prototype.releasePointerCapture = () => {};
}
