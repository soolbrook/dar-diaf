import 'dotenv/config';
import { createApp } from './app.ts';

const app = createApp();
const PORT = Number(process.env.API_PORT || process.env.PORT || 3001);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Hotel Dar Diaf PMS API] running on http://localhost:${PORT}`);
});
