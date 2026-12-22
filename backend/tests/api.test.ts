import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'fs/promises';
import { AddressInfo } from 'net';
import os from 'os';
import path from 'path';
import test from 'node:test';

test('SAQRCAR API: health, cars, booking, service and disabled OTP auth', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'saqrcar-test-'));
  const tempDbPath = path.join(tempDir, 'db.json');
  const sourceDbPath = path.resolve(__dirname, '../src/data/db.json');
  const sourceDb = JSON.parse(await readFile(sourceDbPath, 'utf-8'));
  sourceDb.bookings = [];
  sourceDb.services = [];
  sourceDb.users = [];
  await writeFile(tempDbPath, JSON.stringify(sourceDb, null, 2));
  process.env.DB_FILE_PATH = tempDbPath;

  const { createApp } = await import('../src/app');
  const { loadConfig } = await import('../src/config/env');

  assert.throws(
    () => loadConfig({ CORS_ORIGIN: '*' }),
    /explicit frontend origins/
  );
  assert.throws(
    () => loadConfig({ OTP_PROVIDER: 'example-provider' }),
    /JWT_SECRET is required/
  );

  const app = createApp({
    port: 0,
    corsOrigins: ['http://localhost:5173']
  });
  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const health = await fetch(`${baseUrl}/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json()).status, 'OK');

    const carsResponse = await fetch(`${baseUrl}/api/cars`);
    assert.equal(carsResponse.status, 200);
    const carsPayload = await carsResponse.json();
    assert.equal(carsPayload.success, true);
    assert.equal(carsPayload.count, 8);
    assert.equal(carsPayload.data.length, 8);

    const invalidQuery = await fetch(`${baseUrl}/api/cars?maxPrice=not-a-number`);
    assert.equal(invalidQuery.status, 400);

    const bookingResponse = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        carId: 'car-1',
        fullName: 'Test Customer',
        phone: '+972 59 123 4567',
        pickupLocation: 'رام الله · الفرع الرئيسي',
        notes: 'API test'
      })
    });
    assert.equal(bookingResponse.status, 201);
    assert.equal((await bookingResponse.json()).data.status, 'PENDING');

    const invalidBooking = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        carId: 'car-1',
        fullName: 'Test Customer',
        phone: '123',
        pickupLocation: 'رام الله · الفرع الرئيسي'
      })
    });
    assert.equal(invalidBooking.status, 400);

    const serviceResponse = await fetch(`${baseUrl}/api/services/inquire`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Test Customer',
        phone: '0591234567',
        location: 'غزة · فرع الجلاء',
        actionType: 'test-drive'
      })
    });
    assert.equal(serviceResponse.status, 201);

    const invalidService = await fetch(`${baseUrl}/api/services/inquire`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Test Customer',
        phone: '0591234567',
        location: 'غزة · فرع الجلاء',
        actionType: 'not-a-real-action'
      })
    });
    assert.equal(invalidService.status, 400);

    const authResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '0591234567' })
    });
    assert.equal(authResponse.status, 501);
    const authPayload = await authResponse.json();
    assert.equal(authPayload.code, 'OTP_NOT_CONFIGURED');
    assert.equal(authPayload.data, undefined);

    const savedDb = JSON.parse(await readFile(tempDbPath, 'utf-8'));
    assert.equal(savedDb.cars.length, 8);
    assert.equal(savedDb.bookings.length, 1);
    assert.equal(savedDb.services.length, 1);
    assert.equal(savedDb.users.length, 0);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve()))
    );
    delete process.env.DB_FILE_PATH;
    await rm(tempDir, { recursive: true, force: true });
  }
});
