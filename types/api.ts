import { NextRequest, NextResponse } from 'next/server';

export interface ApiResponse<T = unknown> {
  data: T | null;
  error?: string;
  status: 'success' | 'error';
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
}

export interface QueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
  filter?: string;
}

export interface RouteContext {
  params: Promise<Record<string, string | string[]>>;
  searchParams?: Record<string, string | string[]>;
}

export type HandlerArgs = [context: RouteContext];
export type RouteHandler = (
  req: NextRequest,
  context: RouteContext
) => Promise<NextResponse>;

// Define the Product type
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}

export interface ApiHandlerResponse<T = unknown> {
  status: 'success' | 'error';
  data?: T;
  error?: string;
}

export interface SyncResult {
  success: boolean;
  error?: string;
  data?: Product[];
}

export interface ProductResponse {
  success: boolean;
  error?: string;
  data?: Product[];
}
