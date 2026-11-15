import type { NextRequest } from "next/server";
import { proxyDeviceRequest } from "@/lib/api/proxy";
async function handler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return proxyDeviceRequest(request, (await params).id);
}
export { handler as GET, handler as PATCH, handler as DELETE };
