import 'dotenv/config';
import app from './src/app';
import { prisma } from './src/db/prisma';

const port = Number(process.env.PORT ?? 5000);

async function startServer(): Promise<void> {
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;

  const server = app.listen(port);

  server.once('listening', () => {
    console.log(`PostgreSQL conectado. ControlLabs en http://localhost:${port}`);
  });

  server.once('error', (error) => {
    console.error('No se pudo abrir el puerto:', error);
    process.exitCode = 1;
    void prisma.$disconnect().catch(console.error);
  });

  const shutdown = (): void => {
    server.close(() => {
      void prisma.$disconnect()
        .then(() => console.log('Servidor y conexión a PostgreSQL cerrados.'))
        .catch((error) => {
          console.error('Error al cerrar Prisma:', error);
          process.exitCode = 1;
        });
    });
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

void startServer().catch(async (error) => {
  console.error('No se pudo iniciar ControlLabs:', error);
  process.exitCode = 1;
  await prisma.$disconnect().catch(console.error);
});