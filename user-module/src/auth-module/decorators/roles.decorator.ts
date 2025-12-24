import { SetMetadata } from '@nestjs/common';

/**
 * ロールを定義するためのメタデータキー
 */
export const ROLES_KEY = 'roles';

/**
 * @Roles()デコレータ
 * コントローラーのメソッドに必要なロールを指定する
 * 
 * @example
 * @Roles('ADMIN')
 * @Delete(':id')
 * async remove() { ... }
 */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

