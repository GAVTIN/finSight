export const calculateHealthScore = (assets) => {
  if (!assets || assets.length === 0) {
    return { score: 0, breakdown: { diversification: 0, risk: 0, performance: 0 } };
  }

  const categoryMap = {};
  assets.forEach((a) => {
    categoryMap[a.category] = (categoryMap[a.category] || 0) + 1;
  });
  const categories = Object.keys(categoryMap).length;
  const diversificationScore = Math.min(
    100,
    categories * 20 + (assets.length > 5 ? 20 : assets.length * 4)
  );

  const totalInvested = assets.reduce((sum, a) => sum + a.quantity * a.buyPrice, 0);
  let maxConcentration = 0;
  if (totalInvested > 0) {
    assets.forEach((a) => {
      const weight = (a.quantity * a.buyPrice) / totalInvested;
      if (weight > maxConcentration) maxConcentration = weight;
    });
  }
  const riskScore = maxConcentration > 0.6
    ? Math.max(0, 100 - (maxConcentration - 0.6) * 250)
    : 100;

  const totalCurrent = assets.reduce((sum, a) => sum + a.quantity * a.currentPrice, 0);
  const pnlPercent = totalInvested > 0
    ? ((totalCurrent - totalInvested) / totalInvested) * 100
    : 0;
  const performanceScore = Math.max(0, Math.min(100, 50 + pnlPercent * 5));

  const score = Math.round(
    diversificationScore * 0.4 + riskScore * 0.3 + performanceScore * 0.3
  );

  return {
    score,
    breakdown: {
      diversification: Math.round(diversificationScore),
      risk: Math.round(riskScore),
      performance: Math.round(performanceScore),
    },
  };
};
