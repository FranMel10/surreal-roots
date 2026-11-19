export const GRAMS_PER_POUND = 453.59237;

export function formatBaseQuantity(quantityBase: number, baseUnit: string) {
  if (baseUnit === "g") {
    const pounds = Math.round((quantityBase / GRAMS_PER_POUND) * 100) / 100;
    const amount = Number.isInteger(pounds) ? String(pounds) : pounds.toFixed(2);
    return { amount, suffix: "lb" };
  }
  const units = Math.round(quantityBase);
  return { amount: String(units), suffix: units === 1 ? "bolsa" : "bolsas" };
}

export function inputStep(baseUnit: string) {
  return baseUnit === "g" ? "0.01" : "1";
}
