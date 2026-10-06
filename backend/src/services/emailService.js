import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporterPromise;

async function getTransporter() {
  if (env.nodeEnv === "production") {
    if (!env.smtpUser || !env.smtpAppPassword) {
      throw new Error("SMTP email configuration is missing.");
    }

    return nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: env.smtpUser,
        pass: env.smtpAppPassword
      }
    });
  }

  const testAccount = await nodemailer.createTestAccount();

  console.log("Ethereal test email account:", testAccount.user);

  return nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
}

async function getTransport() {
  if (!transporterPromise) {
    transporterPromise = getTransporter();
  }

  return transporterPromise;
}

export async function sendEmail({
  to,
  subject,
  text,
  html
}) {
  const transporter = await getTransport();

  const fromAddress =
    env.nodeEnv === "production"
      ? env.smtpUser
      : "carbonchain@ethereal.email";

  const info = await transporter.sendMail({
    from: `"CarbonChain" <${fromAddress}>`,
    to,
    subject,
    text,
    html
  });

  if (env.nodeEnv !== "production") {
    const previewUrl = nodemailer.getTestMessageUrl(info);

    console.log("========================================");
    console.log("ETHEREAL EMAIL PREVIEW");
    console.log(previewUrl);
    console.log("========================================");
  }

  return info;
}

export async function verifyEmailTransport() {
  const transporter = await getTransport();
  return transporter.verify();
}