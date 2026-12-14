import { isStaffEmail } from "@dolphin/shared/constants";

function parseAdminEmails(list: string | undefined): string[] {
	return (list ?? "")
		.split(",")
		.map((email) => email.trim().toLowerCase())
		.filter(Boolean);
}

/**
 * Preview deployments allow email/password sign-up without verification, so
 * the domain alone proves nothing there. Local development skips the
 * verification step so test accounts can be created. `ADMIN_EMAILS` adds
 * named accounts, such as an owner whose sign-in email is not on our domain.
 */
export function hasAdminAccess(
	user: { email: string; emailVerified: boolean },
	nodeEnv = process.env.NODE_ENV,
	adminEmails = process.env.ADMIN_EMAILS,
): boolean {
	const isListed = parseAdminEmails(adminEmails).includes(
		user.email.toLowerCase(),
	);
	if (!isStaffEmail(user.email) && !isListed) return false;
	return user.emailVerified || nodeEnv === "development";
}
