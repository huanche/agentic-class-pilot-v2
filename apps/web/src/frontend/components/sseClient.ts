import type { SseEvent, SseEventType } from '@acp/contracts/sse';

/**
 * AI 对话流式响应（SSE）通用客户端
 * 支持 POST 请求的 SSE 流解析，统一对接 @acp/contracts/sse 的 6 种事件名。
 */

export interface StreamSseOptions {
  url: string;
  body?: unknown;
  signal?: AbortSignal;
  onEvent: (event: SseEvent) => void;
}

export async function streamSse({
  url,
  body,
  signal,
  onEvent,
}: StreamSseOptions): Promise<void> {
  const response = await fetch(url, {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!response.ok || !response.body) {
    throw new Error(`流式连接失败（HTTP ${response.status}）`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  const dispatchBlock = (block: string) => {
    let eventName: string | undefined;
    const dataLines: string[] = [];

    for (const rawLine of block.split('\n')) {
      const line = rawLine.trimEnd();
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (!eventName || dataLines.length === 0) return;
    try {
      const data = JSON.parse(dataLines.join('\n')) as unknown;
      onEvent({ event: eventName as SseEventType, data } as SseEvent);
    } catch {
      // 忽略单条解析异常，避免中断整条流
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let sepIndex = buffer.indexOf('\n\n');
    while (sepIndex !== -1) {
      const block = buffer.slice(0, sepIndex);
      buffer = buffer.slice(sepIndex + 2);
      dispatchBlock(block);
      sepIndex = buffer.indexOf('\n\n');
    }
  }

  if (buffer.trim()) {
    dispatchBlock(buffer);
  }
}
