import { NextResponse } from "next/server";
import { signIn } from "@/auth"; // adjust path if your auth.ts is elsewhere
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json(
        { error: "Email and OTP are required" },
        { status: 400 }
      );
    }

    const record = await prisma.adminOtp.findFirst({
      where: { email },
      orderBy: { createdAt: "desc" },
    });

    if (!record) {
      return NextResponse.json(
        { error: "OTP not found or expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (record.expiresAt < new Date()) {
      await prisma.adminOtp.delete({ where: { id: record.id } });
      return NextResponse.json(
        { error: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (record.otp !== otp) {
      return NextResponse.json(
        { error: "Invalid OTP" },
        { status: 400 }
      );
    }

    // OTP is valid → delete it
    await prisma.adminOtp.delete({ where: { id: record.id } });

    // Now create the real session using NextAuth
    const result = await signIn("credentials", {
      email,
      password: "otp-verified", // special flag
      redirect: false,
    });

    if (result?.error) {
      return NextResponse.json(
        { error: "Failed to create session" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}