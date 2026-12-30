/**
 * AI 对话流式响应（SSE）事件格式
 * 教师端与学生端统一使用这 6 种事件名，便于前端 sseClient 复用
 */

import type { ErrorCode } from './http';

export type SseEvent =
  | {
      event: 'queue_status';
      data: { status: 'queued' | 'running'; position?: number; message?: string };
    }
  | {
      event: 'tool_status';
      data: { toolName: string; status: 'start' | 'success' | 'error'; label?: string };
    }
  | {
      event: 'tool_card';
      data: { toolName: string; cardType: string; payload: Record<string, unknown> };
    }
  | {
      event: 'delta';
      data: { text: string };
    }
  | {
      event: 'done';
      data: { messageId?: string; finishReason?: string };
    }
  | {
      event: 'error';
      data: { code: ErrorCode; message: string };
    };

export type SseEventType = SseEvent['event'];

/**
 * 将单条 SSE 事件序列化为标准文本块
 */
export function formatSseEvent(evt: SseEvent): string {
  return `event: ${evt.event}\ndata: ${JSON.stringify(evt.data)}\n\n`;
}
