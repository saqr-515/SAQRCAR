import dotenv from 'dotenv';
import { createApp } from './app';
import { loadConfig } from './config/env';

dotenv.config();

const config = loadConfig();
const app = createApp(config);

app.listen(config.port, () => {
  console.log(`[Server] SAQR Cars backend running on port ${config.port}`);
});
