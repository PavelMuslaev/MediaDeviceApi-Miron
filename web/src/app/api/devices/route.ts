import type { NextRequest } from "next/server";
import { proxyDeviceRequest } from "@/lib/api/proxy";
async function handler(request: NextRequest) {
  return proxyDeviceRequest(request);
}
export { handler as GET, handler as POST };
