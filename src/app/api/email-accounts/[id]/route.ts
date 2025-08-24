import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      displayName,
      syncEnabled,
      isDefault,
    } = body;

    // Verify the email account belongs to the user
    const existingAccount = await prisma.emailAccount.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingAccount) {
      return NextResponse.json(
        { error: "Email account not found" },
        { status: 404 }
      );
    }

    // If setting as default, unset other defaults
    if (isDefault && !existingAccount.isDefault) {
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

    const updatedAccount = await prisma.emailAccount.update({
      where: { id: params.id },
      data: {
        ...(displayName !== undefined && { displayName }),
        ...(syncEnabled !== undefined && { syncEnabled }),
        ...(isDefault !== undefined && { isDefault }),
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(updatedAccount);
  } catch (error) {
    console.error("Error updating email account:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify the email account belongs to the user
    const existingAccount = await prisma.emailAccount.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingAccount) {
      return NextResponse.json(
        { error: "Email account not found" },
        { status: 404 }
      );
    }

    // Delete the email account (this will cascade delete related emails)
    await prisma.emailAccount.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Email account disconnected successfully" });
  } catch (error) {
    console.error("Error deleting email account:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}