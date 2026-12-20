import type { NextRequest } from "next/server";
import { proxyCatalogRequest } from "@/lib/api/proxy";
async function handler(request: NextRequest) {
  return proxyCatalogRequest(request, "devices");
}
export { handler as GET, handler as POST };
