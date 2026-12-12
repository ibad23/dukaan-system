// Creates an admin user, for the very first login (every other user is added by an admin
// from the Users page). Usage:
//
//   npm run auth:create-admin -- <user name> <password>
//
// It does what createUser in server/services/user.service.ts does: makes the Supabase
// Auth user, then the row in our users table with the same id. Keep the two in step if
// either changes (the email domain and the user name rule are repeated here because a
// plain Node script cannot import the app's TypeScript).
import "dotenv/config";

import { createClient } from "@supabase/supabase-js";
import pg from "pg";

const AUTH_EMAIL_DOMAIN = "dukaan.local";
const USER_NAME_PATTERN = /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/;
const MAX_USER_NAME_LENGTH = 64;
const MIN_PASSWORD_LENGTH = 8;

function fail(message) {
  console.error(message);
  process.exit(1);
}

const [rawUserName, password] = process.argv.slice(2);
const userName = (rawUserName ?? "").trim().toLowerCase();

if (
  !USER_NAME_PATTERN.test(userName) ||
  userName.length > MAX_USER_NAME_LENGTH
) {
  fail(
    "Usage: npm run auth:create-admin -- <user name> <password>\n" +
      "User name: letters, numbers, dots, dashes and underscores. No spaces.",
  );
}
if (!password || password.length < MIN_PASSWORD_LENGTH) {
  fail(`The password needs at least ${MIN_PASSWORD_LENGTH} characters.`);
}
for (const name of ["SUPABASE_URL", "SUPABASE_SECRET_KEY", "DIRECT_URL"]) {
  if (!process.env[name]) {
    fail(`${name} is not set in .env. See .env.example.`);
  }
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const { data, error } = await supabase.auth.admin.createUser({
  email: `${userName}@${AUTH_EMAIL_DOMAIN}`,
  password,
  email_confirm: true,
});
if (error) {
  fail(`Supabase could not create the user: ${error.message}`);
}
const authUserId = data.user.id;

const database = new pg.Client({ connectionString: process.env.DIRECT_URL });
try {
  await database.connect();
  await database.query(
    `INSERT INTO users (id, user_name, role) VALUES ($1, $2, 'admin')`,
    [authUserId, userName],
  );
  console.log(`Admin "${userName}" created. Log in at /login.`);
} catch (insertError) {
  // Undo the auth user so the two stores stay in step.
  await supabase.auth.admin.deleteUser(authUserId);
  fail(`Could not save the user in the users table: ${insertError.message}`);
} finally {
  await database.end();
}
