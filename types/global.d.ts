// types/global.d.ts

interface GTagEvent {
  event: string;
  [key: string]: string | number | undefined;
}

declare global {
  interface Window {
      dataLayer: GTagEvent[];
  }
}

export {}; // This line is important!  It tells TypeScript to treat this as a module declaration.