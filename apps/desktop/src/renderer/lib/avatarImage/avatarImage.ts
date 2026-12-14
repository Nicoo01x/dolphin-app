import { apiTrpcClient } from "renderer/lib/api-trpc-client";
import { authClient } from "renderer/lib/auth-client";

export const AVATAR_MAX_SIZE = 256;

export interface SquareCrop {
	sourceX: number;
	sourceY: number;
	sourceSize: number;
	outputSize: number;
}

export function squareCrop(
	width: number,
	height: number,
	maxSize: number = AVATAR_MAX_SIZE,
): SquareCrop {
	const sourceSize = Math.min(width, height);
	return {
		sourceX: Math.floor((width - sourceSize) / 2),
		sourceY: Math.floor((height - sourceSize) / 2),
		sourceSize,
		outputSize: Math.max(1, Math.min(maxSize, sourceSize)),
	};
}

/** Center-crops an image to a square and shrinks it to at most 256px, as WebP. */
export async function cropAvatarImage(file: Blob): Promise<string> {
	const bitmap = await createImageBitmap(file);
	try {
		const crop = squareCrop(bitmap.width, bitmap.height);
		const canvas = document.createElement("canvas");
		canvas.width = crop.outputSize;
		canvas.height = crop.outputSize;
		const context = canvas.getContext("2d");
		if (!context) throw new Error("Canvas 2D context is not available");
		context.imageSmoothingQuality = "high";
		context.drawImage(
			bitmap,
			crop.sourceX,
			crop.sourceY,
			crop.sourceSize,
			crop.sourceSize,
			0,
			0,
			crop.outputSize,
			crop.outputSize,
		);
		return canvas.toDataURL("image/webp", 0.85);
	} finally {
		bitmap.close();
	}
}

/**
 * Stores the avatar where every avatar goes (the public bucket). A guest on a
 * local stack without object storage gets refused there, so with `allowInline`
 * the small image is kept inline on the user row instead.
 */
export async function saveAvatarImage(
	dataUrl: string,
	{ allowInline }: { allowInline: boolean },
): Promise<string> {
	try {
		const result = await apiTrpcClient.user.uploadAvatar.mutate({
			fileData: dataUrl,
			fileName: "avatar.webp",
			mimeType: "image/webp",
		});
		return result.url;
	} catch (uploadError) {
		if (!allowInline) throw uploadError;
		const { error } = await authClient.updateUser({ image: dataUrl });
		if (error) {
			throw uploadError instanceof Error
				? uploadError
				: new Error("Failed to save avatar");
		}
		return dataUrl;
	}
}
