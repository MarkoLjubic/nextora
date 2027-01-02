import '@testing-library/jest-dom/vitest'

/**
 * Radix measures a control it renders a hidden form input beside — which is
 * every Checkbox and RadioGroup inside a `<form>` — and jsdom implements no
 * ResizeObserver at all, so rendering one throws before a single assertion
 * runs. Nothing in these tests reads a size, so observing is a no-op.
 */
class ResizeObserverStub implements ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverStub
