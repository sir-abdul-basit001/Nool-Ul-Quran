import nodemailer from "nodemailer"
import { env } from "../config/env.js"

let transporter

function getTransporter() {
  if (!env.MAIL_HOST || !env.MAIL_USER || !env.MAIL_PASS) {
    return null
  }

  if (!transporter) {
    const port = Number(env.MAIL_PORT || 587)

    transporter = nodemailer.createTransport({
      host: env.MAIL_HOST,
      port,
      secure: port === 465,
      auth: {
        user: env.MAIL_USER,
        pass: env.MAIL_PASS,
      },
    })
  }

  return transporter
}

export async function sendEmail({ to, subject, html, text }) {
  const mailer = getTransporter()

  if (!mailer) {
    if (env.NODE_ENV === "production") {
      throw new Error("Email service is not configured.")
    }

    console.log("\n========== DEVELOPMENT EMAIL ==========")
    console.log("To:", to)
    console.log("Subject:", subject)
    console.log("Text:", text)
    console.log("=======================================\n")

    return {
      preview: true,
      message: "Email preview printed in development terminal.",
    }
  }

  const info = await mailer.sendMail({
    from: env.MAIL_FROM,
    to,
    subject,
    html,
    text,
  })

  console.log("Email sent:", {
    messageId: info.messageId,
    recipient: to,
  })

  return info
}

export async function sendVerificationEmail(user, token) {
  const link = `${env.FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`

  await sendEmail({
    to: user.email,
    subject: "Verify your Noor ul Quran account",
    text: [
      `Hello ${user.name},`,
      "",
      "Welcome to Noor ul Quran.",
      "",
      "Verify your account using this link:",
      link,
      "",
      "If you did not create this account, you can ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px">
        <h2>Welcome to Noor ul Quran</h2>
        <p>Hello ${user.name},</p>
        <p>Please verify your email address using the button below.</p>
        <p>
          <a
            href="${link}"
            style="display:inline-block;background:#065f46;color:white;padding:12px 24px;text-decoration:none;border-radius:8px"
          >
            Verify Email
          </a>
        </p>
        <p>If you did not create this account, you can ignore this email.</p>
      </div>
    `,
  })
}

export async function sendPasswordResetEmail(user, token) {
  const link = `${env.FRONTEND_URL}/reset/${encodeURIComponent(token)}`

  await sendEmail({
    to: user.email,
    subject: "Reset your Noor ul Quran password",
    text: [
      `Hello ${user.name},`,
      "",
      "Reset your password using this link:",
      link,
      "",
      "This link expires in 30 minutes.",
      "If you did not request this, ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px">
        <h2>Password Reset</h2>
        <p>Hello ${user.name},</p>
        <p>Use the link below to reset your password.</p>
        <p>
          <a
            href="${link}"
            style="display:inline-block;background:#065f46;color:white;padding:12px 24px;text-decoration:none;border-radius:8px"
          >
            Reset Password
          </a>
        </p>
        <p>This link expires in 30 minutes.</p>
        <p>If you did not request this, ignore this email.</p>
      </div>
    `,
  })
}
