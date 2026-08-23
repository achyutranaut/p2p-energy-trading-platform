/**
 * Dynamic Pricing Recommendation Engine
 * Computes market-clearing recommendations based on Time-of-Day and Supply/Demand pressure.
 */

const BASE_GRID_TARIFF = 8.50; // Reference utility grid tariff (Rs/kWh)

function calculatePriceRecommendation(activeBuyOrders = 10, activeSellOrders = 8, hour = new Date().getHours()) {
  // Time-of-day solar factor (cheaper during peak solar hours 11:00 - 15:00)
  let todFactor = 1.0;
  if (hour >= 11 && hour <= 15) {
    todFactor = 0.88; // 12% solar surplus discount
  } else if ((hour >= 7 && hour <= 9) || (hour >= 18 && hour <= 22)) {
    todFactor = 1.08; // 8% peak demand surcharge
  }

  // Supply / Demand ratio
  const ratio = activeSellOrders > 0 ? activeBuyOrders / activeSellOrders : 1.0;
  const demandPressure = ratio > 1.2 ? 0.05 : ratio < 0.8 ? -0.05 : 0;

  const baseP2PPrice = BASE_GRID_TARIFF * todFactor * (1 + demandPressure);

  const recommendedSellPrice = +(baseP2PPrice * 0.98).toFixed(2);
  const recommendedBuyPrice = +(baseP2PPrice * 1.02).toFixed(2);

  return {
    baseGridTariff: BASE_GRID_TARIFF,
    timeOfDayFactor: todFactor,
    demandSupplyRatio: +ratio.toFixed(2),
    recommendedSellPrice,
    recommendedBuyPrice,
    explanation: ratio > 1.2
      ? 'High buyer demand relative to available supply — sellers can price at a premium while still undercutting the utility grid.'
      : 'Solar surplus period — competitive pricing recommended to maximize order execution speed.',
  };
}

module.exports = { calculatePriceRecommendation };
