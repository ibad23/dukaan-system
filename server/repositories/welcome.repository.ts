// Data access only: no business rules. Will query `db` from "@/server/db" once Prisma is set up.
export function findWelcomeMessage(): string {
  return "Welcome to Dukaan!";
}
