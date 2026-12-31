"use client";

import { gsap } from "gsap";
import {
	type RefObject,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import type { DictationStatus } from "../../hooks/useDictation";
import { createGlowPainter } from "./utils/glowShader";
import { createRipple, type Ripple } from "./utils/ripple";
import { SWEEP } from "./utils/sweep";

/** The light is a blur: half the pixels look the same. */
const RESOLUTION = 0.5;

export function prefersCalm(): boolean {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Whether the theme writes dark text, whatever its class is called. */
function isLightTheme(element: Element): boolean {
	const canvas = document.createElement("canvas");
	canvas.width = 1;
	canvas.height = 1;
	const context = canvas.getContext("2d");
	if (!context) return false;
	context.fillStyle = getComputedStyle(element).color;
	context.fillRect(0, 0, 1, 1);
	const [red = 0, green = 0, blue = 0] = context.getImageData(0, 0, 1, 1).data;
	return red * 0.3 + green * 0.59 + blue * 0.11 < 128;
}

interface Glow {
	setStatus(status: DictationStatus): void;
	stop(): void;
}

function createGlow({
	composer,
	levelRef,
	landedRef,
	onDark,
}: {
	composer: HTMLElement;
	levelRef: RefObject<number>;
	landedRef: RefObject<boolean>;
	onDark: () => void;
}): Glow | null {
	const canvas = document.createElement("canvas");
	const painter = createGlowPainter(canvas);
	if (!painter) return null;
	const light = isLightTheme(composer);
	canvas.setAttribute("aria-hidden", "true");
	// Over everything, yet it reads as behind it: the blend leaves the text as
	// it is and only colors the surfaces.
	canvas.className = "pointer-events-none fixed inset-0 z-[9999] size-full";
	canvas.style.mixBlendMode = light ? "multiply" : "screen";
	document.body.append(canvas);

	const shape = { risen: 0, resting: 0, sweep: SWEEP.from, sweepStrength: 0 };
	let ripple: Ripple | null = null;
	let voice = 0;
	let seconds = 0;
	let status: DictationStatus | null = null;

	const fit = () =>
		painter.resize(
			window.innerWidth * RESOLUTION,
			window.innerHeight * RESOLUTION,
		);
	window.addEventListener("resize", fit);
	fit();

	const draw = (_time: number, elapsedMs: number) => {
		// A window that was hidden comes back with one long frame.
		const elapsed = Math.min(elapsedMs, 50) / 1000;
		const level =
			status === "recording" ? Math.min(1, levelRef.current * 7) : 0;
		// Jumps with a syllable and lets go slowly, like an ear.
		voice +=
			(level - voice) * (1 - Math.exp(-elapsed * (level > voice ? 12 : 3)));
		seconds += elapsed;
		painter.paint({ ...shape, voice, seconds, light });
		if (shape.sweepStrength > 0)
			ripple?.moveTo((1 - shape.sweep) * window.innerHeight);
	};
	gsap.ticker.add(draw);

	const cross = () => {
		// Words that arrive at once skip the wait it is made in.
		ripple ??= createRipple(composer);
		// Behind the arc, the light it came from goes out.
		gsap.to(shape, { risen: 0, duration: 0.22, delay: 0.1, ease: "power2.in" });
		gsap.fromTo(
			shape,
			{ sweepStrength: 0 },
			{ sweepStrength: 1, duration: 0.14, ease: "power2.out" },
		);
		gsap.fromTo(
			shape,
			{ sweep: SWEEP.from },
			{
				sweep: SWEEP.to,
				duration: SWEEP.seconds,
				ease: "none",
				onComplete: onDark,
			},
		);
	};

	return {
		setStatus(next) {
			if (next === status) return;
			status = next;
			gsap.killTweensOf(shape);
			if (next === "recording") {
				ripple?.dispose();
				ripple = null;
				shape.sweepStrength = 0;
				gsap.to(shape, {
					risen: 1,
					resting: 0,
					duration: 0.5,
					ease: "power3.out",
				});
			} else if (next === "transcribing") {
				landedRef.current = false;
				// Made now, so its map is loaded when the arc needs it.
				ripple?.dispose();
				ripple = createRipple(composer);
				gsap.to(shape, {
					risen: 1,
					resting: 1,
					duration: 0.45,
					ease: "power2.out",
				});
			} else if (next === "idle" && landedRef.current) {
				landedRef.current = false;
				cross();
			} else {
				gsap.to(shape, {
					risen: 0,
					duration: 0.35,
					ease: "power2.in",
					onComplete: onDark,
				});
			}
		},
		stop() {
			window.removeEventListener("resize", fit);
			gsap.ticker.remove(draw);
			gsap.killTweensOf(shape);
			ripple?.dispose();
			painter.dispose();
			canvas.remove();
		},
	};
}

function GlowRoom({
	status,
	levelRef,
	landedRef,
	onDark,
}: {
	status: DictationStatus;
	levelRef: RefObject<number>;
	landedRef: RefObject<boolean>;
	onDark: () => void;
}) {
	const anchorRef = useRef<HTMLSpanElement>(null);
	const glowRef = useRef<Glow | null>(null);

	useEffect(() => {
		const composer = anchorRef.current?.parentElement;
		if (!composer) return;
		const glow = createGlow({ composer, levelRef, landedRef, onDark });
		glowRef.current = glow;
		return () => {
			glow?.stop();
			glowRef.current = null;
		};
	}, [levelRef, landedRef, onDark]);

	// Runs after the effect above, so a new glow learns its first status here.
	useEffect(() => {
		glowRef.current?.setStatus(status);
	}, [status]);

	return <span ref={anchorRef} aria-hidden className="hidden" />;
}

/**
 * Light along the bottom of the window while dictating: it rises when the
 * microphone opens and follows the voice, rests low while the words are worked
 * out, and crosses the window as an arc that leaves them written. Goes inside
 * the composer, which the arc bends. Not drawn when motion is reduced.
 */
export function VoiceGlow({
	status,
	levelRef,
	landedRef,
}: {
	status: DictationStatus;
	/** How loud the voice is right now, as the microphone's signal level. */
	levelRef: RefObject<number>;
	/** Set when the words were written, so a canceled dictation just goes out. */
	landedRef: RefObject<boolean>;
}) {
	const [visible, setVisible] = useState(false);
	const dictating = status === "recording" || status === "transcribing";
	const hide = useCallback(() => setVisible(false), []);

	useEffect(() => {
		if (dictating && !prefersCalm()) setVisible(true);
	}, [dictating]);

	if (!visible) return null;
	return (
		<GlowRoom
			status={status}
			levelRef={levelRef}
			landedRef={landedRef}
			onDark={hide}
		/>
	);
}
