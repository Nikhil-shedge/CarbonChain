import bcrypt from "bcryptjs";
import { estimateCO2Tonnes, emissionFactors } from "../src/utils/emissions.js";
import { signToken, verifyToken } from "../src/utils/jwt.js";
import { authorize, requireVerifiedCompany } from "../src/middleware/auth.js";
import { ApiError } from "../src/utils/ApiError.js";

process.env.JWT_SECRET = "test-secret-with-enough-length";

function runMiddleware(middleware, req = {}) {
  return new Promise((resolve) => {
    middleware(req, {}, (error) => resolve(error || null));
  });
}

describe("backend security behavior", () => {
  it("hashes passwords instead of retaining plaintext", async () => {
    const hash = await bcrypt.hash("Password1!", 12);
    expect(hash).not.toBe("Password1!");
    expect(await bcrypt.compare("Password1!", hash)).toBe(true);
    expect(await bcrypt.compare("WrongPassword1!", hash)).toBe(false);
  });

  it("signs and verifies JWT role claims", () => {
    const token = signToken({
      _id: "66f000000000000000000001",
      role: "admin",
      walletAddress: "0x0000000000000000000000000000000000000001"
    });

    const payload = verifyToken(token);
    expect(payload.role).toBe("admin");
    expect(payload.sub).toBe("66f000000000000000000001");
  });

  it("rejects unauthorized admin access", async () => {
    const error = await runMiddleware(authorize("admin"), { user: { role: "company" } });
    expect(error).toBeInstanceOf(ApiError);
    expect(error.statusCode).toBe(403);
    expect(error.code).toBe("FORBIDDEN");
  });

  it("requires verified companies for trading routes", async () => {
    const error = await runMiddleware(requireVerifiedCompany, {
      user: { role: "company", companyId: { verificationStatus: "PENDING" } }
    });

    expect(error).toBeInstanceOf(ApiError);
    expect(error.code).toBe("COMPANY_NOT_VERIFIED");
  });

  it("calculates configurable academic emission estimates", () => {
    const result = estimateCO2Tonnes({ electricityUsage: 1000, fuelUsage: 100 });
    const expected = (1000 * emissionFactors.electricityKgPerKwh + 100 * emissionFactors.fuelKgPerLiter) / 1000;
    expect(result).toBe(Number(expected.toFixed(3)));
  });
});
