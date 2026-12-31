import { SWEEP } from "../sweep";

const VERTEX = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAGMENT = `precision highp float;
uniform vec2 uSize;
uniform vec4 uGlow;    // risen, voice, resting, seconds
uniform vec2 uSweep;   // height of the arc, its strength
uniform float uLight;  // 1 on a light theme

float hill(float x, float at, float width){
    float d = (x - at) / width;
    return exp(-0.5 * d * d);
}

vec3 hueAt(float x){
    vec3 color = mix(vec3(0.17, 0.33, 0.46), vec3(0.21, 0.43, 0.34), smoothstep(0.06, 0.24, x));
    color = mix(color, vec3(0.55, 0.15, 0.29), smoothstep(0.27, 0.42, x));
    color = mix(color, vec3(0.45, 0.21, 0.44), smoothstep(0.54, 0.74, x));
    color = mix(color, vec3(0.52, 0.24, 0.32), smoothstep(0.76, 0.92, x));
    return color;
}

void main(){
    vec2 at = gl_FragCoord.xy / uSize;
    float risen = uGlow.x, voice = uGlow.y, resting = uGlow.z, time = uGlow.w;

    // Hills of light along the bottom edge; the voice lifts them.
    float hills = 0.13 * hill(at.x, 0.45 + 0.06 * sin(time * 0.70), 0.13)
                + 0.10 * hill(at.x, 0.23 + 0.05 * sin(time * 0.90 + 1.0), 0.09) * (0.75 + 0.25 * sin(time * 1.3))
                + 0.08 * hill(at.x, 0.97 + 0.06 * sin(time * 0.60 + 2.0), 0.17);
    float height = 0.045 + hills * (0.50 + 0.70 * voice);
    height = mix(height, 0.040 + 0.010 * sin(time * 3.2), resting) * max(risen, 0.001);
    float glow = exp(-pow(at.y / height, 1.55));
    glow *= risen * mix(0.62 + 0.20 * voice, 0.46 + 0.10 * sin(time * 3.2), resting);

    float side = (at.x - 0.5) * 2.0;
    float arc = (at.y - uSweep.x + ${SWEEP.sag.toFixed(3)} * side * side) / ${SWEEP.spread.toFixed(3)};
    float band = exp(-0.5 * arc * arc) * uSweep.y;

    float amount = glow + band * (1.0 - glow);
    // A grain too fine to see, so the fade has no steps.
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    vec3 hue = hueAt(at.x + 0.015 * sin(time * 0.5));
    vec3 lit = hue * amount * 1.12;
    // Multiplied on a light theme: the page keeps its white and takes the hue.
    vec3 pure = hue / max(hue.r, max(hue.g, hue.b));
    // Between green and red the mix is a gray, a dead gap on white: go through peach.
    float gray = 1.0 - smoothstep(0.0, 0.5, 1.0 - min(pure.r, min(pure.g, pure.b)));
    vec3 tint = mix(vec3(1.0), 0.42 + 0.58 * mix(pure, vec3(1.0, 0.76, 0.46), gray), min(amount, 1.0) * 0.85);
    gl_FragColor = vec4(mix(lit, tint, uLight) + grain / 200.0, 1.0);
}`;

export interface GlowFrame {
	/** 0 below the window, 1 up. */
	risen: number;
	voice: number;
	/** 1 while the words are worked out. */
	resting: number;
	seconds: number;
	sweep: number;
	sweepStrength: number;
	light: boolean;
}

export interface GlowPainter {
	resize(width: number, height: number): void;
	paint(frame: GlowFrame): void;
	dispose(): void;
}

/** Null where WebGL is not available. */
export function createGlowPainter(
	canvas: HTMLCanvasElement,
): GlowPainter | null {
	const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
	const program = gl?.createProgram();
	if (!gl || !program) return null;
	for (const [type, source] of [
		[gl.VERTEX_SHADER, VERTEX],
		[gl.FRAGMENT_SHADER, FRAGMENT],
	] as const) {
		const shader = gl.createShader(type);
		if (!shader) return null;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		console.warn("[dictation] glow shader", gl.getProgramInfoLog(program));
		return null;
	}
	// biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook.
	gl.useProgram(program);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	// One triangle that covers the canvas.
	gl.bufferData(
		gl.ARRAY_BUFFER,
		new Float32Array([-1, -1, 3, -1, -1, 3]),
		gl.STATIC_DRAW,
	);
	const position = gl.getAttribLocation(program, "aPos");
	gl.enableVertexAttribArray(position);
	gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
	const uniform = (name: string) => gl.getUniformLocation(program, name);
	const size = uniform("uSize");
	const glow = uniform("uGlow");
	const sweep = uniform("uSweep");
	const light = uniform("uLight");

	return {
		resize(width, height) {
			canvas.width = Math.max(1, Math.round(width));
			canvas.height = Math.max(1, Math.round(height));
			gl.viewport(0, 0, canvas.width, canvas.height);
		},
		paint(frame) {
			gl.uniform2f(size, canvas.width, canvas.height);
			gl.uniform4f(
				glow,
				frame.risen,
				frame.voice,
				frame.resting,
				frame.seconds,
			);
			gl.uniform2f(sweep, frame.sweep, frame.sweepStrength);
			gl.uniform1f(light, frame.light ? 1 : 0);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		dispose() {
			// Browsers keep few contexts alive; do not wait for this one to be freed.
			gl.getExtension("WEBGL_lose_context")?.loseContext();
		},
	};
}
