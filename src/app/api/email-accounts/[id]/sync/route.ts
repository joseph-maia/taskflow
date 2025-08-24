import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { emailSyncService } from "@/lib/email-sync-service";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify the email account belongs to the user
    const emailAccount = await prisma.emailAccount.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!emailAccount) {
      return NextResponse.json(
        { error: "Email account not found" },
        { status: 404 }
      );
    }

    if (!emailAccount.syncEnabled) {
      return NextResponse.json(
        { error: "Sync is disabled for this account" },
        { status: 400 }
      );
    }

    // Perform actual email sync
    await emailSyncService.syncEmailAccount(params.id);

    // Get updated account and email count
    const updatedAccount = await prisma.emailAccount.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            sentEmails: true,
            receivedEmails: true,
          },
        },
      },
    });

    if (!updatedAccount) {
      return NextResponse.json(
        { error: "Failed to retrieve updated account" },
        { status: 500 }
      );
    }

    const totalEmails = updatedAccount._count.sentEmails + updatedAccount._count.receivedEmails;

    return NextResponse.json({
      message: "Email sync completed successfully",
      lastSyncAt: updatedAccount.lastSyncAt,
      totalEmails,
    });
  } catch (error) {
    console.error("Error syncing emails:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}