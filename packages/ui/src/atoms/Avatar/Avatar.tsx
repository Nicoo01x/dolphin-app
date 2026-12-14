import { cva, type VariantProps } from "class-variance-authority";
import {
	Avatar as AvatarBase,
	AvatarFallback as AvatarFallbackBase,
	AvatarImage as AvatarImageBase,
} from "../../components/ui/avatar";
import { cn } from "../../lib/utils";
import { GeneratedAvatar } from "../GeneratedAvatar";

const avatarVariants = cva("", {
	variants: {
		size: {
			xs: "size-5",
			sm: "size-6",
			md: "size-8",
			lg: "size-10",
			xl: "size-12",
		},
	},
	defaultVariants: {
		size: "md",
	},
});

interface AvatarProps extends VariantProps<typeof avatarVariants> {
	fullName?: string | null;
	image?: string | null;
	alt?: string;
	className?: string;
}

function Avatar({
	className,
	size = "md",
	fullName,
	image,
	alt = "",
}: AvatarProps) {
	return (
		<AvatarBase
			className={cn(avatarVariants({ size }), className)}
			role={alt ? "img" : undefined}
			aria-label={alt || undefined}
			aria-hidden={alt ? undefined : true}
		>
			{image && <AvatarImageBase src={image} alt="" />}
			<AvatarFallbackBase>
				<GeneratedAvatar seed={fullName ?? ""} />
			</AvatarFallbackBase>
		</AvatarBase>
	);
}

export { Avatar };
export type { AvatarProps };
