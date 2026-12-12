import { getSessionUser } from "@/server/services/auth.service";
import { getWelcomeMessage } from "@/server/services/welcome.service";

// GET /api/welcome: any signed-in user.
export async function GET() {
  if (!(await getSessionUser())) {
    return Response.json({ error: "signed_out" }, { status: 401 });
  }
  return Response.json(getWelcomeMessage());
}
