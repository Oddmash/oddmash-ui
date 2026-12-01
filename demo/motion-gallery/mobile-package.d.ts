// Resolve the alpha workspace source before npm publication. Vite maps the same
// public import paths to the checked-in implementation for the preview.
declare module '@oddmash/mobile-interactions/swipe-action' {
  export const SwipeAction: typeof import('../../packages/mobile/src/swipe-action').SwipeAction;
}

declare module '@oddmash/mobile-interactions/styles.css';
