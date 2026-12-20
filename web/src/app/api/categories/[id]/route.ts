import type { NextRequest } from "next/server";
import { proxyCatalogRequest } from "@/lib/api/proxy";
async function handler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return proxyCatalogRequest(request, "categories", (await params).id);
}
export { handler as GET, handler as PATCH, handler as DELETE };
