import { hash as argon2Hash, verify as argon2Verify } from '@node-rs/argon2';
import bcrypt from 'bcryptjs';

/**
 * 密码哈希与校验（对照旧项目 platform/backend/app/core/security.py）
 * - 新密码统一使用 Argon2id
 * - 校验时同时兼容旧库 pwdlib 的 $argon2id$ 与 $2b$/$2a$（bcrypt）
 * - 老用户用 bcrypt 登录成功时返回 needsRehash: true，由登录接口自动升级为 Argon2id
 */

export interface VerifyPasswordResult {
  valid: boolean;
  needsRehash: boolean;
}

export async function hashPassword(plainPassword: string): Promise<string> {
  return argon2Hash(plainPassword);
}

export async function verifyPassword(
  plainPassword: string,
  hashedPassword: string,
): Promise<VerifyPasswordResult> {
  if (!plainPassword || !hashedPassword) {
    return { valid: false, needsRehash: false };
  }

  if (hashedPassword.startsWith('$argon2')) {
    try {
      const valid = await argon2Verify(hashedPassword, plainPassword);
      return { valid, needsRehash: false };
    } catch {
      return { valid: false, needsRehash: false };
    }
  }

  if (
    hashedPassword.startsWith('$2a$') ||
    hashedPassword.startsWith('$2b$') ||
    hashedPassword.startsWith('$2y$')
  ) {
    try {
      const valid = await bcrypt.compare(plainPassword, hashedPassword);
      return { valid, needsRehash: valid };
    } catch {
      return { valid: false, needsRehash: false };
    }
  }

  return { valid: false, needsRehash: false };
}
