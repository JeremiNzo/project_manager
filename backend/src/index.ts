import 'reflect-metadata';
import 'tsconfig-paths/register';
import dotenv from 'dotenv';
import { AppDataSource } from './infrastructure/database/data-source';
import { createApp } from './app';

dotenv.config();

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    // Inicializar conexión a la base de datos
    await AppDataSource.initialize();
    console.log('Base de datos conectada exitosamente');

    // Crear aplicación Express
    const app = createApp();

    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
      console.log(`Documentación API disponible en http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error('Error al iniciar la aplicación:', error);
    process.exit(1);
  }
}

// Manejo de cierre graceful
process.on('SIGTERM', async () => {
  console.log('SIGTERM recibido, cerrando servidor...');
  await AppDataSource.destroy();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT recibido, cerrando servidor...');
  await AppDataSource.destroy();
  process.exit(0);
});

bootstrap();

