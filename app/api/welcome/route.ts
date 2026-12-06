import { getWelcomeMessage } from "@/server/services/welcome.service";

// GET /api/welcome
export function GET() {
  return Response.json(getWelcomeMessage());
}
