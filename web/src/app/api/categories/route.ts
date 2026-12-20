import type { NextRequest } from "next/server";
import { proxyCatalogRequest } from "@/lib/api/proxy";
async function handler(request: NextRequest) {
  return proxyCatalogRequest(request, "categories");
}
export { handler as GET, handler as POST };
