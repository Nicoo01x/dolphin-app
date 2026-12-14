// The implementation lives in @dolphin/shared so a headless script (cloud
// sandbox setup, seeding a real session before the desktop ever launches) can
// produce a file this app can decrypt, without depending on apps/desktop.
export {
	decryptWithKeyInfo,
	encrypt,
} from "@dolphin/shared/auth-token-crypto";
