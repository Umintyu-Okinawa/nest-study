import { JwtModuleOptions } from '@nestjs/jwt';

/**
 * JWT設定
 * 環境変数からJWTの設定を読み込む
 */
export const getJwtConfig = (): JwtModuleOptions => ({
  secret: process.env.JWT_SECRET || 'your-secret-key-change-this-in-production',
  signOptions: {
    expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as any, // 有効期限（例: '1d', '1h', '30m'）
  },
});

