// Business logic. Called by route handlers and Server Actions; calls repositories for data.
import { findWelcomeMessage } from "@/server/repositories/welcome.repository";

export function getWelcomeMessage() {
  return { message: findWelcomeMessage() };
}
