import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // グローバルバリデーションパイプを設定
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // DTOに定義されていないプロパティを除外
      forbidNonWhitelisted: true, // 定義されていないプロパティがある場合エラー
      transform: true, // リクエストボディをDTOの型に自動変換
    }),
  );
  
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
