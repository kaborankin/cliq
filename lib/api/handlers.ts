import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { ZodError } from 'zod';

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export type ApiHandler<T> = (params: Record<string, unknown>) => Promise<T>;

export const withErrorHandling = <T>(handler: ApiHandler<T>) => 
  async (params: Record<string, unknown>): Promise<T> => {
    try {
      return await handler(params);
    } catch (error) {
      if (error instanceof Error) {
        throw new ApiError(error.message);
      }
      throw new ApiError('Unknown error occurred');
    }
  };

export const createApiHandler = <T>(handler: () => Promise<T>) => {
  return async (): Promise<NextResponse> => {
    try {
      const data = await handler();
      return NextResponse.json({ data, status: 'success' });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json(
          { error: 'Validation error', details: error.errors, status: 'error' },
          { status: 400 }
        );
      }

      console.error('API Error:', error);
      return NextResponse.json(
        { error: 'Internal server error', status: 'error' },
        { status: 500 }
      );
    }
  };
};

type RequestHandler = (req: Request, ...args: unknown[]) => Promise<NextResponse>;

export const withAuth = (handler: RequestHandler) => {
  return async (req: Request, ...args: unknown[]) => {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized', status: 'error' },
        { status: 401 }
      );
    }
    return handler(req, ...args);
  };
};
