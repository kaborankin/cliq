import { SVGProps } from "react";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

export interface APIError {
  message: string;
  status?: number;
}

// Explicitly re-export members to avoid ambiguity
export type { Product, SyncVariant, SyncProduct } from './Product';
export type { Category } from './Category';
// ...other exports...