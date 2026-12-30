import { useEffect, useRef } from "react";

/** False once the person has moved on, so a slow request does not pull them back. */
export function useMounted() {
	const mounted = useRef(true);
	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
		};
	}, []);
	return mounted;
}
