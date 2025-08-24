import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const emailAccounts = await prisma.emailAccount.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'asc' }
      ],
    });

    return NextResponse.json(emailAccounts);
  } catch (error) {
    console.error("Error fetching email accounts:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      provider,
      email,
      displayName,
      accessToken,
      refreshToken,
      expiresAt,
      isDefault = false,
    } = body;

    if (!provider || !email) {
      return NextResponse.json(
        { error: "Provider and email are required" },
        { status: 400 }
      );
    }

    // Check if email account already exists
    const existingAccount = await prisma.emailAccount.findFirst({
      where: {
        userId: session.user.id,
        email: email,
      },
    });

    if (existingAccount) {
      return NextResponse.json(
        { error: "Email account already connected" },
        { status: 400 }
      );
    }

    // If this is set as default, unset other defaults
    if (isDefault) {
      await prisma.emailAccount.updateMany({
        where: {
          userId: session.user.id,
          isDefault: true,
        },
        data: {
          isDefault: false,
        },
      });
    }

    const emailAccount = await prisma.emailAccount.create({
      data: {
        userId: session.user.id,
        provider,
        email,
        displayName,
        accessToken,
        refreshToken,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isDefault,
      },
    });

    return NextResponse.json(emailAccount, { status: 201 });
  } catch (error) {
    console.error("Error creating email account:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}