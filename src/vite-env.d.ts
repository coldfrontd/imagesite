/// <reference types="vite/client" />
declare const __SITE_URL__: string;

declare module 'upng-js' {
  const UPNG: {
    encode(frames: ArrayBuffer[], width: number, height: number, colors: number, delays?: number[]): ArrayBuffer;
  };
  export default UPNG;
}
