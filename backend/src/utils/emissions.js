export const emissionFactors = {
  electricityKgPerKwh: Number(process.env.ELECTRICITY_KG_CO2_PER_KWH || 0.82),
  fuelKgPerLiter: Number(process.env.FUEL_KG_CO2_PER_LITER || 2.68)
};

export function estimateCO2Tonnes({ electricityUsage = 0, fuelUsage = 0 }) {
  const kg =
    Number(electricityUsage) * emissionFactors.electricityKgPerKwh +
    Number(fuelUsage) * emissionFactors.fuelKgPerLiter;
  return Number((kg / 1000).toFixed(3));
}
