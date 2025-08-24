import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { googleOAuth } from "@/lib/oauth/google-oauth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    // Handle OAuth errors
    if (error) {
      console.error("Google OAuth error:", error);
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
    const tokens = await googleOAuth.getTokensFromCode(code);
    
    if (!tokens.access_token) {
      return NextResponse.redirect("/settings?error=no_access_token");
    }

    // Get user profile
    const profile = await googleOAuth.getUserProfile(tokens.access_token);
    
    if (!profile.email) {
      return NextResponse.redirect("/settings?error=no_email");
    }

    // Check if email account already exists for this user
    const existingAccount = await prisma.emailAccount.findUnique({
      where: {
        userId_email: {
          userId,
          email: profile.email,
        },
      },
    });

    if (existingAccount) {
      // Update existing account
      await prisma.emailAccount.update({
        where: { id: existingAccount.id },
        data: {
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token || existingAccount.refreshToken,
          expiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
          displayName: profile.name || existingAccount.displayName,
        },
      });
    } else {
      // Create new email account
      await prisma.emailAccount.create({
        data: {
          userId,
          provider: "GMAIL",
          email: profile.email,
          displayName: profile.name || profile.email,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          expiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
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
              email: profile.email,
            },
          },
          data: { isDefault: true },
        });
      }
    }

    // Trigger initial sync (in background)
    // This would normally be handled by a queue system
    // For now, we'll just mark it for sync
    await prisma.emailAccount.update({
      where: {
        userId_email: {
          userId,
          email: profile.email,
        },
      },
      data: {
        lastSyncAt: new Date(),
      },
    });

    return NextResponse.redirect("/settings?success=google_connected");
  } catch (error) {
    console.error("Error in Google OAuth callback:", error);
    return NextResponse.redirect("/settings?error=oauth_callback_failed");
  }
}