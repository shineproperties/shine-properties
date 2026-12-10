/** Shared form checks so every form gives the same, specific messages. */
export const cleanPhone = (v: string) => v.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
export const validName = (v: string) => (v.trim().length < 2 ? "Enter your name so we know who to ask for." : undefined);
export const validPhone = (v: string) =>
  !v ? "Enter your mobile number." : !/^[6-9]\d{9}$/.test(v) ? "Enter a 10-digit Indian mobile number, like 98330 10000." : undefined;
