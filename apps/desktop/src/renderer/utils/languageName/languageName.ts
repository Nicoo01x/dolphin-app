/** English name of a locale, to tell a model which language to answer in. */
export function languageName(locale: string): string {
	try {
		const names = new Intl.DisplayNames(["en"], { type: "language" });
		return names.of(locale) ?? "English";
	} catch {
		return "English";
	}
}
