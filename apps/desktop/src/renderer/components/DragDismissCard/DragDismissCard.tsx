import { cn } from "@dolphin/ui/utils";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import {
	type ReactNode,
	type Ref,
	useImperativeHandle,
	useLayoutEffect,
	useRef,
} from "react";
import { blurAt, opacityAt, scaleAt, shouldDismiss } from "./utils/dragPhysics";

gsap.registerPlugin(Draggable, InertiaPlugin);

/** The card Dolphin uses to recommend something, in the top right corner. */
export const CORNER_CARD_CLASSNAME =
	"fixed top-14 right-4 z-40 flex max-h-[calc(100dvh-72px)] w-[420px] max-w-[calc(100vw-32px)] flex-col rounded-[20px] bg-popover text-popover-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_4px_12px_rgb(0_0_0/0.06),0_24px_56px_-12px_rgb(0_0_0/0.22)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_24px_56px_-12px_rgb(0_0_0/0.7)]";

export interface DragDismissCardHandle {
	/** Plays the exit, then calls `onDismissed`. */
	dismiss: () => void;
}

export interface DragDismissCardProps {
	ref?: Ref<DragDismissCardHandle>;
	onDismissed: () => void;
	"aria-labelledby": string;
	className?: string;
	children: ReactNode;
}

/** A floating card you throw away. It shrinks from the point where you grab it. */
export function DragDismissCard({
	ref,
	onDismissed,
	className,
	children,
	...props
}: DragDismissCardProps) {
	const cardRef = useRef<HTMLElement>(null);
	const leavingRef = useRef(false);
	const onDismissedRef = useRef(onDismissed);
	onDismissedRef.current = onDismissed;

	const dismiss = () => {
		const card = cardRef.current;
		if (!card || leavingRef.current) return;
		leavingRef.current = true;
		gsap.killTweensOf(card);
		gsap.to(card, {
			scale: 0.94,
			opacity: 0,
			duration: 0.18,
			ease: "power2.in",
			onComplete: () => onDismissedRef.current(),
		});
	};
	useImperativeHandle(ref, () => ({ dismiss }));

	useLayoutEffect(() => {
		const card = cardRef.current;
		if (!card) return;
		const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const origin = { x: 50, y: 50 };
		leavingRef.current = false;
		gsap.fromTo(
			card,
			calm ? { opacity: 0 } : { scale: 0.94, opacity: 0, y: 16 },
			{ scale: 1, opacity: 1, y: 0, duration: 0.34, ease: "power3.out" },
		);

		const [drag] = Draggable.create(card, {
			type: "x,y",
			inertia: false,
			dragClickables: false,
			zIndexBoost: false,
			cursor: "grab",
			activeCursor: "grabbing",
			onPress(this: Draggable, event: PointerEvent) {
				if (leavingRef.current) return;
				gsap.killTweensOf(card);
				const rect = card.getBoundingClientRect();
				const x = ((event.clientX - rect.left) / rect.width) * 100;
				const y = ((event.clientY - rect.top) / rect.height) * 100;
				// Grabbed mid-rebound: moving the origin would make the card jump.
				const scale = Number(gsap.getProperty(card, "scale")) || 1;
				const shift = (from: number, to: number, size: number) =>
					((to - from) / 100) * (size / scale) * (1 - scale);
				const dx = shift(origin.x, x, rect.width);
				const dy = shift(origin.y, y, rect.height);
				origin.x = x;
				origin.y = y;
				gsap.set(card, {
					transformOrigin: `${x}% ${y}%`,
					x: this.x - dx,
					y: this.y - dy,
				});
				this.update();
			},
			onDrag(this: Draggable) {
				if (leavingRef.current) return;
				const distance = Math.hypot(this.x, this.y);
				gsap.set(card, {
					x: this.x,
					y: this.y,
					scale: scaleAt(distance),
					opacity: opacityAt(distance),
					filter: `blur(${blurAt(distance)}px)`,
				});
			},
			onRelease(this: Draggable) {
				if (leavingRef.current) return;
				const vx = InertiaPlugin.getVelocity(card, "x");
				const vy = InertiaPlugin.getVelocity(card, "y");
				if (shouldDismiss(Math.hypot(this.x, this.y), Math.hypot(vx, vy))) {
					leavingRef.current = true;
					gsap.to(card, {
						x: this.x + vx * 0.12,
						y: this.y + vy * 0.12,
						scale: 0.08,
						opacity: 0,
						duration: 0.18,
						ease: "power2.in",
						onComplete: () => onDismissedRef.current(),
					});
					return;
				}
				gsap.to(card, {
					x: 0,
					y: 0,
					scale: 1,
					opacity: 1,
					filter: "blur(0px)",
					duration: 0.58,
					ease: "elastic.out(0.75, 0.55)",
				});
			},
		});
		return () => {
			drag?.kill();
			gsap.killTweensOf(card);
		};
	}, []);

	return (
		<section
			{...props}
			ref={cardRef}
			role="dialog"
			tabIndex={-1}
			onKeyDown={(event) => {
				if (event.key !== "Escape" || event.defaultPrevented) return;
				event.stopPropagation();
				dismiss();
			}}
			className={cn("outline-none will-change-transform", className)}
		>
			{children}
		</section>
	);
}
