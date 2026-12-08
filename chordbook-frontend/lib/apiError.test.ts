import { describe, expect, it } from 'vitest';
import { ApiError, errorResponse } from './apiError';

describe('API error responses', () => {
  it.each([400, 403, 404, 500])('preserves upstream status %i', (status) => {
    const response = errorResponse(new ApiError(status, 'Upstream error'));
    expect(response.status).toBe(status);
  });

  it('uses 400 for malformed request JSON and 500 for unexpected errors', () => {
    expect(errorResponse(new SyntaxError('Invalid JSON')).status).toBe(400);
    expect(errorResponse(new Error('Unexpected')).status).toBe(500);
  });
});
