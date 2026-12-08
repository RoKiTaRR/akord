import { NextResponse } from 'next/server';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function errorResponse(error: unknown) {
  const status =
    error instanceof ApiError
      ? error.status
      : error instanceof SyntaxError
        ? 400
        : 500;
  const message = error instanceof Error ? error.message : 'Unexpected error';

  return NextResponse.json({ error: message }, { status });
}
