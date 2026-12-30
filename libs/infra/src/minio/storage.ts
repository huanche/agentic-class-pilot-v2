import { createHash } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { getDb } from '../db/client';
import { mediaAssets } from '../db/schema/teacher';
import { getMinioBucket, getMinioClient } from './client';

export interface UploadMediaInput {
  buffer: Buffer;
  mimeType: string;
  extension: string; // 例如 ".mp4"、".pdf"、".docx"（不含也可）
  durationMs?: number;
}

export interface MediaAssetRecord {
  id: string;
  sha256: string;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  durationMs: number | null;
  deduplicated: boolean;
}

function normalizeExtension(ext: string): string {
  const cleaned = ext.trim().toLowerCase().replace(/[^a-z0-9.]/g, '');
  if (!cleaned) return '';
  return cleaned.startsWith('.') ? cleaned : `.${cleaned}`;
}

/**
 * 上传文件到 MinIO，并按 SHA-256 去重记录到 education.media_assets
 * 1. 先计算文件内容指纹（SHA-256）
 * 2. 若已存在则直接复用并原子 ref_count + 1，不重复上传
 * 3. 若不存在则先传 MinIO，再写数据库记录
 */
export async function uploadMediaAsset(input: UploadMediaInput): Promise<MediaAssetRecord> {
  const db = getDb();
  const sha256 = createHash('sha256').update(input.buffer).digest('hex');

  const existing = await db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.sha256, sha256))
    .limit(1);

  const hit = existing[0];
  if (hit) {
    await db
      .update(mediaAssets)
      .set({ refCount: sql`${mediaAssets.refCount} + 1` })
      .where(eq(mediaAssets.id, hit.id));

    return {
      id: hit.id,
      sha256: hit.sha256,
      storageKey: hit.storageKey,
      mimeType: hit.mimeType,
      sizeBytes: hit.sizeBytes,
      durationMs: hit.durationMs,
      deduplicated: true,
    };
  }

  const ext = normalizeExtension(input.extension);
  const storageKey = `sha256/${sha256.slice(0, 2)}/${sha256}${ext}`;
  const bucket = getMinioBucket();
  const client = getMinioClient();

  await client.putObject(bucket, storageKey, input.buffer, input.buffer.byteLength, {
    'Content-Type': input.mimeType,
  });

  const inserted = await db
    .insert(mediaAssets)
    .values({
      sha256,
      storageKey,
      mimeType: input.mimeType,
      sizeBytes: input.buffer.byteLength,
      durationMs: input.durationMs ?? null,
      refCount: 1,
    })
    .returning();

  const row = inserted[0];
  if (!row) {
    throw new Error('写入 media_assets 失败');
  }

  return {
    id: row.id,
    sha256: row.sha256,
    storageKey: row.storageKey,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    durationMs: row.durationMs,
    deduplicated: false,
  };
}

/**
 * 获取 1 小时有效的 MinIO 签名下载/播放直链（交给浏览器直接读取大文件）
 */
export async function getPresignedMediaUrl(
  storageKey: string,
  expiresSeconds: number = 3600,
): Promise<string> {
  const client = getMinioClient();
  const bucket = getMinioBucket();
  return client.presignedGetObject(bucket, storageKey, expiresSeconds);
}
