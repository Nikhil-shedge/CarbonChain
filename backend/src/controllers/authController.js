import bcrypt from "bcryptjs";
import crypto from "crypto";
import { Company } from "../models/Company.js";
import { OtpVerification } from "../models/OtpVerification.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/jwt.js";
import { env } from "../config/env.js";
import { sendEmail } from "../services/emailService.js";

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletAddress: user.walletAddress,
    company: user.companyId || null
  };
}

function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

function hashOtp(otp) {
  return crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");
}

function maskEmail(email) {
  const [local, domain] = email.split("@");

  if (!local || !domain) {
    return email;
  }

  if (local.length <= 2) {
    return `${local[0]}***@${domain}`;
  }

  return `${local[0]}${"*".repeat(Math.min(local.length - 2, 4))}${local.at(-1)}@${domain}`;
}

async function createOtpChallenge({ user, purpose }) {
  const existing = await OtpVerification.findOne({
    userId: user._id,
    purpose,
    usedAt: null
  }).sort({ createdAt: -1 });

  if (existing) {
    const elapsedSeconds =
      (Date.now() - existing.createdAt.getTime()) / 1000;

    if (elapsedSeconds < env.otpResendCooldownSeconds) {
      const remaining = Math.ceil(
        env.otpResendCooldownSeconds - elapsedSeconds
      );

      throw new ApiError(
        429,
        `Please wait ${remaining} seconds before requesting another OTP.`,
        "OTP_COOLDOWN"
      );
    }

    await OtpVerification.deleteOne({
      _id: existing._id
    });
  }

  const otp = generateOtp();

  const challengeId = crypto.randomUUID();

  const otpRecord = await OtpVerification.create({
    challengeId,
    userId: user._id,
    email: user.email,
    purpose,
    otpHash: hashOtp(otp),
    expiresAt: new Date(
      Date.now() + env.otpExpiryMinutes * 60 * 1000
    )
  });

  try {
    await sendEmail({
      to: user.email,
      subject: "CarbonChain Verification Code",
      text: [
        "Your CarbonChain verification code is:",
        "",
        otp,
        "",
        `This code expires in ${env.otpExpiryMinutes} minutes.`,
        "Do not share this code with anyone.",
        "",
        "If you did not request this code, you can ignore this email."
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto;">
          <h2 style="color: #198754;">CarbonChain</h2>
          <p>Your verification code is:</p>

          <div style="
            font-size: 32px;
            font-weight: bold;
            letter-spacing: 8px;
            padding: 16px;
            background: #f5f5f5;
            text-align: center;
            margin: 20px 0;
          ">
            ${otp}
          </div>

          <p>This code expires in ${env.otpExpiryMinutes} minutes.</p>
          <p><strong>Do not share this code with anyone.</strong></p>

          <p style="color: #666; font-size: 13px;">
            If you did not request this code, you can safely ignore this email.
          </p>
        </div>
      `
    });
  } catch (error) {
    await OtpVerification.deleteOne({
      _id: otpRecord._id
    });

    throw new ApiError(
      503,
      "Unable to send verification email. Please try again later.",
      "OTP_EMAIL_FAILED"
    );
  }

  return {
    challengeId,
    email: maskEmail(user.email),
    expiresInSeconds: env.otpExpiryMinutes * 60
  };
}

async function verifyOtpChallenge({
  challengeId,
  otp,
  purpose
}) {
  const record = await OtpVerification.findOne({
    challengeId,
    purpose,
    usedAt: null
  }).populate("userId");

  if (!record) {
    throw new ApiError(
      400,
      "Invalid or expired OTP.",
      "INVALID_OTP"
    );
  }

  if (record.expiresAt.getTime() < Date.now()) {
    await OtpVerification.deleteOne({
      _id: record._id
    });

    throw new ApiError(
      400,
      "OTP has expired. Please request a new OTP.",
      "OTP_EXPIRED"
    );
  }

  if (record.attempts >= env.otpMaxAttempts) {
    await OtpVerification.deleteOne({
      _id: record._id
    });

    throw new ApiError(
      429,
      "Too many incorrect OTP attempts. Please request a new OTP.",
      "OTP_ATTEMPTS_EXCEEDED"
    );
  }

  const incomingHash = hashOtp(otp);

  if (incomingHash !== record.otpHash) {
    record.attempts += 1;
    await record.save();

    const remainingAttempts =
      env.otpMaxAttempts - record.attempts;

    throw new ApiError(
      401,
      remainingAttempts > 0
        ? `Invalid OTP. ${remainingAttempts} attempt(s) remaining.`
        : "Invalid OTP. Please request a new OTP.",
      "INVALID_OTP"
    );
  }

  record.usedAt = new Date();
  await record.save();

  const user = record.userId;

  await user.populate("companyId");

  const token = signToken(user);

  await OtpVerification.deleteOne({
    _id: record._id
  });

  return {
    token,
    user: publicUser(user)
  };
}

export const register = asyncHandler(async (req, res) => {
  const {
    companyName,
    email,
    password,
    industry,
    contactEmail,
    contactPhone,
    address,
    walletAddress
  } = req.body;

  const normalizedEmail = email.toLowerCase();
  const normalizedWallet = walletAddress.toLowerCase();

  const existingUser = await User.findOne({
    email: normalizedEmail
  });

  if (existingUser) {
    throw new ApiError(
      409,
      "Email is already registered",
      "DUPLICATE_EMAIL"
    );
  }

  const existingCompany = await Company.findOne({
    walletAddress: normalizedWallet
  });

  if (existingCompany) {
    throw new ApiError(
      409,
      "Wallet address is already registered",
      "DUPLICATE_WALLET"
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const company = await Company.create({
    companyName,
    industry,
    contactEmail,
    contactPhone,
    address,
    walletAddress: normalizedWallet
  });

  const user = await User.create({
    name: companyName,
    email: normalizedEmail,
    passwordHash,
    role: "company",
    companyId: company._id,
    walletAddress: normalizedWallet
  });

  await user.populate("companyId");

  const token = signToken(user);

  res.status(201).json({
    success: true,
    token,
    user: publicUser(user)
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({
    email: email.toLowerCase()
  })
    .select("+passwordHash")
    .populate("companyId");

  if (
    !user ||
    !(await bcrypt.compare(password, user.passwordHash))
  ) {
    throw new ApiError(
      401,
      "Invalid email or password",
      "INVALID_CREDENTIALS"
    );
  }

  if (user.role !== "admin") {
    throw new ApiError(
      400,
      "Company login uses email OTP. Please request an OTP.",
      "COMPANY_USE_OTP"
    );
  }

  const otp = await createOtpChallenge({
    user,
    purpose: "ADMIN_LOGIN"
  });

  res.json({
    success: true,
    requiresOtp: true,
    purpose: "ADMIN_LOGIN",
    challengeId: otp.challengeId,
    email: otp.email,
    expiresInSeconds: otp.expiresInSeconds
  });
});

export const sendCompanyOtp = asyncHandler(async (req, res) => {
  const email = req.body.email.toLowerCase();

  const user = await User.findOne({
    email,
    role: "company"
  }).populate("companyId");

  if (!user) {
    throw new ApiError(
      404,
      "No registered company account was found with this email.",
      "COMPANY_NOT_FOUND"
    );
  }

  const result = await createOtpChallenge({
    user,
    purpose: "COMPANY_LOGIN"
  });

  res.json({
    success: true,
    requiresOtp: true,
    purpose: "COMPANY_LOGIN",
    ...result
  });
});

export const verifyAdminOtp = asyncHandler(async (req, res) => {
  const { challengeId, otp } = req.body;

  const result = await verifyOtpChallenge({
    challengeId,
    otp,
    purpose: "ADMIN_LOGIN"
  });

  res.json({
    success: true,
    ...result
  });
});

export const verifyCompanyOtp = asyncHandler(async (req, res) => {
  const { challengeId, otp } = req.body;

  const result = await verifyOtpChallenge({
    challengeId,
    otp,
    purpose: "COMPANY_LOGIN"
  });

  res.json({
    success: true,
    ...result
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: publicUser(req.user)
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: "Logged out locally. Remove the token on the client."
  });
});