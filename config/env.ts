import path from 'node:path';
import dotenv from 'dotenv'; // Reads .env files
import { z } from 'zod'; // Checks that values are present and valid

// Which environment? Uses TEST_ENV if it is set, otherwise "local"
const name = process.env.TEST_ENV ?? 'local';

// Load the matching file from the repo root, e.g. .env.local
// Values that are already set (such as GitHub Secrets in CI) are not overwritten
dotenv.config({ path: path.resolve(__dirname, `../.env.${name}`), quiet: true });

// The settings we need, and what each one must look like
const schema = z.object({
  UI_URL: z.url(),
  API_URL: z.url(),
  CUSTOMER_A_EMAIL: z.email(),
  CUSTOMER_A_PASSWORD: z.string().min(1), // Must not be empty
});

// Check everything once, before any test starts
const result = schema.safeParse(process.env);
if (!result.success) {
  throw new Error(`Invalid settings for "${name}":\n${z.prettifyError(result.error)}`);
}

// Tests and config import this instead of using process.env directly
export const env = result.data;