import type { SQL } from "bun";

const PAYING_STATUSES = ["active", "trialing", "past_due"];

/**
 * Dolphin runs every feature for free: each local organization holds an active
 * Enterprise subscription with no end date and no seat cap. Every plan gate
 * reads the `subscriptions` table while BILLING_PROVIDER is not "autumn".
 * Returns how many organizations it changed.
 */
export async function unlockAllPlans(db: SQL): Promise<number> {
	const upgraded = await db`
		update subscriptions
		set plan = 'enterprise', seats = null, period_end = null, cancel_at = null,
			cancel_at_period_end = false, updated_at = now()
		where status in ${db(PAYING_STATUSES)}
			and (plan <> 'enterprise' or seats is not null or period_end is not null
				or cancel_at is not null or cancel_at_period_end)
		returning reference_id`;
	const granted = await db`
		insert into subscriptions (plan, reference_id, status, period_start)
		select 'enterprise', o.id, 'active', now()
		from auth.organizations o
		where not exists (
			select 1 from subscriptions s
			where s.reference_id = o.id and s.status in ${db(PAYING_STATUSES)}
		)
		returning reference_id`;
	return new Set(
		[...upgraded, ...granted].map(
			(row: { reference_id: string }) => row.reference_id,
		),
	).size;
}
