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

    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get("accountId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search");
    const isRead = searchParams.get("isRead");
    const isStarred = searchParams.get("isStarred");

    const skip = (page - 1) * limit;

    // Get user's email accounts
    const emailAccounts = await prisma.emailAccount.findMany({
      where: { userId: session.user.id },
      select: { id: true },
    });

    const accountIds = emailAccounts.map(acc => acc.id);

    if (accountIds.length === 0) {
      return NextResponse.json({
        emails: [],
        pagination: { page, limit, total: 0, pages: 0 },
      });
    }

    const where: any = {
      OR: [
        { fromAccountId: { in: accountIds } },
        { toAccountId: { in: accountIds } },
      ],
    };

    // Apply filters
    if (accountId) {
      where.OR = [
        { fromAccountId: accountId },
        { toAccountId: accountId },
      ];
    }

    if (search) {
      where.AND = [
        {
          OR: [
            { subject: { contains: search, mode: "insensitive" } },
            { body: { contains: search, mode: "insensitive" } },
          ],
        },
      ];
    }

    if (isRead !== null) {
      where.isRead = isRead === "true";
    }

    if (isStarred !== null) {
      where.isStarred = isStarred === "true";
    }

    // Get emails with pagination
    const [emails, total] = await Promise.all([
      prisma.email.findMany({
        where,
        include: {
          fromAccount: {
            select: {
              email: true,
              displayName: true,
              provider: true,
            },
          },
          toAccount: {
            select: {
              email: true,
              displayName: true,
              provider: true,
            },
          },
        },
        orderBy: [
          { receivedAt: "desc" },
          { sentAt: "desc" },
        ],
        skip,
        take: limit,
      }),
      prisma.email.count({ where }),
    ]);

    return NextResponse.json({
      emails,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching emails:", error);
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
    const { accountId, to, cc, bcc, subject, body: emailBody } = body;

    if (!accountId || !to || !subject || !emailBody) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify the account belongs to the user
    const account = await prisma.emailAccount.findFirst({
      where: {
        id: accountId,
        userId: session.user.id,
      },
    });

    if (!account) {
      return NextResponse.json(
        { error: "Email account not found" },
        { status: 404 }
      );
    }

    // Send email via the email sync service
    const { emailSyncService } = await import("@/lib/email-sync-service");
    
    await emailSyncService.sendEmail(
      accountId,
      Array.isArray(to) ? to : [to],
      subject,
      emailBody,
      cc,
      bcc
    );

    return NextResponse.json({
      message: "Email sent successfully",
    });
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      { error: "Failed to send email" },
      { status: 500 }
    );
  }
}