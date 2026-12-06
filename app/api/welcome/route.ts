import { getWelcomeMessage } from "@/server/services/welcome.service";

// GET /api/welcome
export async function GET() {
  return Response.json(getWelcomeMessage());
}
