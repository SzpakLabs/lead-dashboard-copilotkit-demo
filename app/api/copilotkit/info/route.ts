import { NextResponse } from "next/server";
import { getCopilotRuntimeInfo } from "@/lib/assistant/runtime-info";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(getCopilotRuntimeInfo());
}
