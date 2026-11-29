import { createApp } from '../src/app.js';

export async function startServer() {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;

  const request = async (method, path, body) => {
    const init = { method, headers: {} };
    if (body !== undefined) {
      init.headers['content-type'] = 'application/json';
      init.body = typeof body === 'string' ? body : JSON.stringify(body);
    }
    const res = await fetch(base + path, init);
    return { status: res.status, headers: res.headers, body: await res.json() };
  };

  return {
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body),
    close: () => new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections();
    }),
  };
}

export const validPatient = () => ({
  firstName: 'Ada',
  lastName: 'Lovelace',
  dateOfBirth: '1985-12-10',
});

export const validVitals = () => ({
  heartRate: 72,
  bloodPressure: { systolic: 120, diastolic: 80 },
  temperature: 36.8,
  notes: 'Routine check-up',
});
