import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { microsoftOAuth } from "@/lib/oauth/microsoft-oauth";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Generate state parameter for CSRF protection
    const state = Buffer.from(
      JSON.stringify({
        userId: session.user.id,
        timestamp: Date.now(),
      })
    ).toString('base64');

    // Get authorization URL
    const authUrl = await microsoftOAuth.getAuthorizationUrl(state);

    // Redirect to Microsoft OAuth
    return NextResponse.redirect(authUrl);
  } catch (error) {
    console.error("Error initiating Microsoft OAuth:", error);
    return NextResponse.redirect("/settings?error=oauth_init_failed");
  }
}