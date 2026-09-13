import { ApiError } from "../utils/ApiError.js";
import { verifyToken } from "../utils/jwt.js";
import { User } from "../models/User.js";

export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
      throw new ApiError(401, "Authentication is required", "UNAUTHORIZED");
    }

    const payload = verifyToken(token);
    const user = await User.findById(payload.sub).select("-passwordHash").populate("companyId");
    if (!user) {
      throw new ApiError(401, "Authenticated user no longer exists", "UNAUTHORIZED");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have permission to access this resource", "FORBIDDEN"));
    }
    return next();
  };
}

export function requireVerifiedCompany(req, _res, next) {
  if (req.user.role !== "company") {
    return next(new ApiError(403, "Only companies can perform this action", "FORBIDDEN"));
  }
  if (req.user.companyId?.verificationStatus !== "VERIFIED") {
    return next(new ApiError(403, "Company verification is required for trading", "COMPANY_NOT_VERIFIED"));
  }
  return next();
}
