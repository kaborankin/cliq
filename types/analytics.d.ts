interface GtagEvent {
  action: string;
  category: string;
  label: string;
  value?: number;
}

interface WindowWithGtag extends Window {
  gtag: (
    command: 'event' | 'config' | 'set' | 'js',
    targetId: string,
    options?: {
      [key: string]: any;
      page_path?: string;
      page_title?: string;
      page_location?: string;
      send_to?: string;
    }
  ) => void;
  dataLayer: any[];
}

declare global {
  interface Window extends WindowWithGtag {}
}

// Maintain module format
export {};
