import mongoose from "mongoose";

const emissionSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
    reportingPeriod: { type: String, required: true, trim: true },
    electricityUsage: { type: Number, required: true, min: 0 },
    fuelUsage: { type: Number, required: true, min: 0 },
    estimatedCO2: { type: Number, required: true, min: 0 }
  },
  { timestamps: true }
);

export const Emission = mongoose.model("Emission", emissionSchema);
