module.exports = (consultationFee, visitType) =>
  visitType === 'video' ? Math.round(consultationFee * 0.8) : consultationFee;