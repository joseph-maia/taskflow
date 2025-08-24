import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { microsoftOAuth } from "@/lib/oauth/microsoft-oauth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");
    const errorDescription = searchParams.get("error_description");

    // Handle OAuth errors
    if (error) {
      console.error("Microsoft OAuth error:", error, errorDescription);
      return NextResponse.redirect("/settings?error=oauth_denied");
    }

    if (!code || !state) {
      return NextResponse.redirect("/settings?error=invalid_oauth_response");
    }

    // Decode and validate state
    let stateData;
    try {
      stateData = JSON.parse(Buffer.from(state, 'base64').toString());
    } catch (e) {
      return NextResponse.redirect("/settings?error=invalid_state");
    }

    const { userId } = stateData;
    if (!userId) {
      return NextResponse.redirect("/settings?error=invalid_state");
    }

    // Exchange code for tokens
    const tokenResponse = await microsoftOAuth.getTokensFromCode(code);
    
    if (!tokenResponse.accessToken) {
      return NextResponse.redirect("/settings?error=no_access_token");
    }

    // Get user profile
    const profile = await microsoftOAuth.getUserProfile(tokenResponse.accessToken);
    
    const email = profile.mail || profile.userPrincipalName;
    if (!email) {
      return NextResponse.redirect("/settings?error=no_email");
    }

    // Check if email account already exists for this user
    const existingAccount = await prisma.emailAccount.findUnique({
      where: {
        userId_email: {
          userId,
          email,
        },
      },
    });

    if (existingAccount) {
      // Update existing account
      await prisma.emailAccount.update({
        where: { id: existingAccount.id },
        data: {
          accessToken: tokenResponse.accessToken,
          refreshToken: tokenResponse.refreshToken || existingAccount.refreshToken,
          expiresAt: tokenResponse.expiresOn || null,
          displayName: profile.displayName || existingAccount.displayName,
        },
      });
    } else {
      // Create new email account
      await prisma.emailAccount.create({
        data: {
          userId,
          provider: "OUTLOOK",
          email,
          displayName: profile.displayName || email,
          accessToken: tokenResponse.accessToken,
          refreshToken: tokenResponse.refreshToken || null,
          expiresAt: tokenResponse.expiresOn || null,
          syncEnabled: true,
        },
      });

      // If this is the first email account, set it as default
      const emailAccountCount = await prisma.emailAccount.count({
        where: { userId },
      });

      if (emailAccountCount === 1) {
        await prisma.emailAccount.update({
          where: {
            userId_email: {
              userId,
              email,
            },
          },
          data: { isDefault: true },
        });
      }
    }

    // Trigger initial sync (in background)
    await prisma.emailAccount.update({
      where: {
        userId_email: {
          userId,
          email,
        },
      },
      data: {
        lastSyncAt: new Date(),
      },
    });

    return NextResponse.redirect("/settings?success=microsoft_connected");
  } catch (error) {
    console.error("Error in Microsoft OAuth callback:", error);
    return NextResponse.redirect("/settings?error=oauth_callback_failed");
  }
}