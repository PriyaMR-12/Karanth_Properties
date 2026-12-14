import { app } from '../src/app';

const server = app.listen(0, async () => {
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Could not start test server');
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`);
  const body = await response.json() as { success?: boolean };
  if (!response.ok || !body.success) throw new Error('Health endpoint failed');
  console.log('Smoke test passed');
  server.close();
});
