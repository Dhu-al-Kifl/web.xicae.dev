import { dev } from 'astro';

async function start() {
  console.log('Starting Astro dev server...');
  const port = parseInt(process.env.PORT || '4322', 10);
  const server = await dev({
    root: '.',
    server: {
      port: port,
      host: true
    }
  });
  console.log(`Miqat Dev Server is running at http://localhost:${server.address.port}`);
}

start().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
