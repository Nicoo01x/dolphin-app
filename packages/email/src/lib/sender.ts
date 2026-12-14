import { BRAND } from "@dolphin/shared/brand";
import { env } from "./env";

export const NOREPLY_FROM = `${BRAND.NAME} <noreply@${env.EMAIL_SENDING_DOMAIN}>`;
