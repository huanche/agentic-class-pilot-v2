import { Client as MinioClient } from 'minio';

const globalForMinio = globalThis as unknown as {
  __acpMinio?: MinioClient;
};

export function getMinioBucket(): string {
  return process.env.MINIO_BUCKET ?? 'acp-v2-media';
}

export function getMinioClient(): MinioClient {
  if (!globalForMinio.__acpMinio) {
    const endpoint = process.env.MINIO_ENDPOINT;
    const accessKey = process.env.MINIO_ACCESS_KEY;
    const secretKey = process.env.MINIO_SECRET_KEY;

    if (!endpoint || !accessKey || !secretKey) {
      throw new Error('缺少环境变量 MINIO_ENDPOINT / MINIO_ACCESS_KEY / MINIO_SECRET_KEY');
    }

    const parsed = new URL(endpoint);
    const useSSL = parsed.protocol === 'https:';
    const port = parsed.port ? Number.parseInt(parsed.port, 10) : useSSL ? 443 : 80;

    globalForMinio.__acpMinio = new MinioClient({
      endPoint: parsed.hostname,
      port,
      useSSL,
      accessKey,
      secretKey,
    });
  }
  return globalForMinio.__acpMinio;
}
