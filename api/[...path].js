import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const app = require('../dibiz-backend/server.js');

export default app;
