export interface EmiInput {
  propertyPriceLakhs: number;
  downPaymentPercent?: number; // default 20%
  annualInterestRate?: number; // default 8.75%
  tenureYears?: number; // default 20 years
}

export interface EmiResult {
  loanAmountLakhs: number;
  monthlyEmiInr: number;
  totalInterestLakhs: number;
  downPaymentLakhs: number;
  annualInterestRate: number;
  tenureYears: number;
  spokenSummary: string;
}

export function calculateHomeLoanEmi(input: EmiInput): EmiResult {
  const priceLakhs = Math.max(1, input.propertyPriceLakhs);
  const downPct = Math.min(90, Math.max(0, input.downPaymentPercent ?? 20));
  const rate = Math.min(24, Math.max(1, input.annualInterestRate ?? 8.75));
  const years = Math.min(35, Math.max(1, input.tenureYears ?? 20));

  const downPaymentLakhs = Number(((priceLakhs * downPct) / 100).toFixed(2));
  const loanAmountLakhs = Number((priceLakhs - downPaymentLakhs).toFixed(2));
  const principal = loanAmountLakhs * 100_000;
  const monthlyRate = rate / 12 / 100;
  const months = years * 12;

  const factor = (1 + monthlyRate) ** months;
  const monthlyEmiInr = Math.round((principal * monthlyRate * factor) / (factor - 1));
  const totalPayment = monthlyEmiInr * months;
  const totalInterestLakhs = Number(((totalPayment - principal) / 100_000).toFixed(2));

  const emiFormatted = new Intl.NumberFormat("en-IN").format(monthlyEmiInr);

  return {
    loanAmountLakhs,
    monthlyEmiInr,
    totalInterestLakhs,
    downPaymentLakhs,
    annualInterestRate: rate,
    tenureYears: years,
    spokenSummary: `Approx EMI ${years} saal ke loan par lagbhag ${emiFormatted} rupaye per month hoga (${downPct}% down payment aur ${rate}% indicative interest rate ke saath). Final rate bank approve karega.`,
  };
}
