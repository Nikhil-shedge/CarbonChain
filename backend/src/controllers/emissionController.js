import { Emission } from "../models/Emission.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { emissionFactors, estimateCO2Tonnes } from "../utils/emissions.js";

function scopedCompanyId(req) {
  if (req.user.role === "admin") {
    return req.params.companyId || req.query.companyId || req.body.companyId || req.user.companyId?._id;
  }
  return req.user.companyId?._id;
}

export const createEmission = asyncHandler(async (req, res) => {
  const companyId = scopedCompanyId(req);
  if (!companyId) {
    throw new ApiError(400, "Company id is required", "COMPANY_REQUIRED");
  }

  const estimatedCO2 = estimateCO2Tonnes(req.body);
  const emission = await Emission.create({
    companyId,
    reportingPeriod: req.body.reportingPeriod,
    electricityUsage: req.body.electricityUsage,
    fuelUsage: req.body.fuelUsage,
    estimatedCO2
  });

  res.status(201).json({ success: true, emission, emissionFactors });
});

export const listEmissions = asyncHandler(async (req, res) => {
  const query = {};
  if (req.user.role === "company") {
    query.companyId = req.user.companyId?._id;
  } else if (req.query.companyId) {
    query.companyId = req.query.companyId;
  }

  const emissions = await Emission.find(query).sort({ createdAt: -1 }).populate("companyId");
  res.json({ success: true, emissions, emissionFactors });
});

export const emissionsForCompany = asyncHandler(async (req, res) => {
  if (req.user.role === "company" && req.user.companyId?._id.toString() !== req.params.companyId) {
    throw new ApiError(403, "You can only view your own emissions", "FORBIDDEN");
  }

  const emissions = await Emission.find({ companyId: req.params.companyId }).sort({ createdAt: -1 });
  res.json({ success: true, emissions, emissionFactors });
});
