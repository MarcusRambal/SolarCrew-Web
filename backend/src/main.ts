import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from '@nestjs/common'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('SolarCrew API')
    .setDescription('API del backend de SolarCrew')
    .setVersion('1.0')
    .addBearerAuth() // Probar Endpoints Protegidos en Auth
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);

  if (process.env.NODE_ENV !== 'production') {
    SwaggerModule.setup('api', app, documentFactory)
  }
  await app.listen(3000);
}

void bootstrap();
