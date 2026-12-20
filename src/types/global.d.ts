export {};

declare global {
  interface Window {
    /** Set once the cinematic title card has lifted (or has been skipped). */
    __hpIntroDone?: boolean;
  }
}
