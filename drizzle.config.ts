import { defineConfig } from 'drizzle-kit';

const LOCAL_DEV_URL = 'postgres://auc:auc_dev_password@127.0.0.1:5544/auc';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? LOCAL_DEV_URL,
  },
});
