import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOtpEmail(email: string, otp: string) {
  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
      to: email,
      subject: "Your Admin Login OTP - AdeEmma AgricStore",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
          <h2 style="color: #111;">Ade<span style="color: #dc2626;">Emma</span> AgricStore</h2>
          <p style="font-size: 16px; color: #333;">Your one-time password (OTP) is:</p>
          <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 24px 0; color: #dc2626;">
            ${otp}
          </div>
          <p style="font-size: 14px; color: #666;">
            This code expires in <strong>10 minutes</strong>.<br/>
            If you did not request this, you can safely ignore this email.
          </p>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error("Failed to send OTP email:", error);
    return { success: false, error };
  }
}