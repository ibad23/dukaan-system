import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";

import type { Role } from "@/generated/prisma/client";
import {
  findLiveUsers,
  insertUserUnlessNameExists,
  updateLiveUserPassword,
} from "@/server/repositories/user.repository";

import type { CreateUserResult, UserSummary } from "./user.types";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keyLength: number,
) => Promise<Buffer>;

const KEY_LENGTH = 64;

/**
 * Stored as "scrypt$<salt hex>$<hash hex>". Passwords are never stored in plain text.
 * ponytail: no verify yet; add verifyPassword (timingSafeEqual) with the login check
 * once an auth approach is picked, or replace this if that provider hashes for us.
 */
async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function listUsers(): Promise<UserSummary[]> {
  return findLiveUsers();
}

export async function createUser({
  userName,
  password,
  role,
}: {
  userName: string;
  password: string;
  role: Role;
}): Promise<CreateUserResult> {
  const user = await insertUserUnlessNameExists({
    userName,
    password: await hashPassword(password),
    role,
  });
  return user ? { outcome: "created", user } : { outcome: "name_taken" };
}

/** Returns false when the user no longer exists. */
export async function resetUserPassword({
  id,
  password,
}: {
  id: string;
  password: string;
}): Promise<boolean> {
  return updateLiveUserPassword({ id, password: await hashPassword(password) });
}
