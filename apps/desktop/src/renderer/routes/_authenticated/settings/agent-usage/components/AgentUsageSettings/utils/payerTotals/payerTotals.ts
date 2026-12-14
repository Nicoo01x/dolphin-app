export interface PayerTotals {
	own: number;
	company: number;
	dolphin: number;
}

export function payerTotals(byPaidBy: Record<string, number>): PayerTotals {
	const value = (key: string) => byPaidBy[key] ?? 0;
	return {
		own: value("subscription") + value("personal_key"),
		company: value("byok"),
		dolphin: value("router"),
	};
}
