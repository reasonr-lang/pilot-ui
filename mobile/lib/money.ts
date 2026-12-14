/** money formats an amount as dollars: $27.96. */
export const money = (amount: string | number | null | undefined) =>
  amount === null || amount === undefined || amount === "" ? "" : `$${Number(amount).toFixed(2)}`;
