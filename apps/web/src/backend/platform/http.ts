import { NextResponse } from 'next/server';
import { ERROR_STATUS_MAP, type ErrorCode, fail, ok } from '@acp/contracts/http';
import { ZodError } from 'zod';

/**
 * 平台统一业务异常
 * 在路由处理中抛出后，由 handleApiError 统一转成标准 { ok: false, error } JSON 响应
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly details?: unknown;

  constructor(code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.details = details;
  }

  get status(): number {
    return ERROR_STATUS_MAP[this.code];
  }
}

export function jsonOk<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(ok(data), {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof AppError) {
    return NextResponse.json(fail(err.code, err.message, err.details), {
      status: err.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    return NextResponse.json(
      fail('BAD_REQUEST', firstIssue?.message ?? '请求参数格式不正确', err.issues),
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  console.error('[API Error]', err);
  return NextResponse.json(fail('INTERNAL_ERROR', '服务器开小差了，请稍后再试'), {
    status: 500,
    headers: { 'Cache-Control': 'no-store' },
  });
}
