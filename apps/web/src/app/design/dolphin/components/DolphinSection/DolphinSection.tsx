"use client";

import { COMPANY } from "@dolphin/shared/constants";
import { Alerter, alert } from "@dolphin/ui/atoms/Alert";
import { Avatar } from "@dolphin/ui/atoms/Avatar";
import { Button } from "@dolphin/ui/button";
import { MeshGradient } from "@dolphin/ui/mesh-gradient";
import { SidebarCard } from "@dolphin/ui/sidebar-card";
import { toast } from "@dolphin/ui/sonner";
import { ThemePreviewCard } from "@dolphin/ui/theme-preview-card";
import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { ComponentCard } from "../../../components/ComponentCard";
import { ShowcaseSection } from "../../../components/ShowcaseSection";

const REFERENCED_ONLY = [
	{
		path: "@dolphin/ui/form",
		note: msg({
			message: "react-hook-form bindings (FormField, FormItem, FormMessage…)",
		}),
	},
	{
		path: "@dolphin/ui/chart",
		note: msg({
			message: "Recharts container + tooltip themed via --chart-1…5 tokens",
		}),
	},
	{
		path: "@dolphin/ui/sidebar",
		note: msg({
			message: "Full app sidebar system (SidebarProvider, SidebarMenu…)",
		}),
	},
];

export function DolphinSection() {
	const { i18n } = useLingui();
	return (
		<ShowcaseSection
			id="dolphin"
			index="01"
			title={i18n._(
				msg({
					message: "Dolphin originals",
				}),
			)}
			description={i18n._(
				msg({
					message: "Custom components beyond the shadcn set",
				}),
			)}
		>
			<Alerter />

			<ComponentCard
				title={i18n._(
					msg({
						message: "Mesh Gradient",
					}),
				)}
				importPath="@dolphin/ui/mesh-gradient"
				description={i18n._(
					msg({
						message: "Animated WebGL gradient (stripe-gradient)",
					}),
				)}
				bleed
			>
				<MeshGradient
					colors={["#0f172a", "#1e3a5f", "#0e7490", "#164e63"]}
					className="h-48 w-full"
				/>
			</ComponentCard>

			<ComponentCard
				title={i18n._(
					msg({
						message: "Theme Preview Card",
					}),
				)}
				importPath="@dolphin/ui/theme-preview-card"
			>
				<ThemePreviewCard
					name="Dolphin Dark"
					subtitle={i18n._(
						msg({
							message: "Default terminal theme",
						}),
					)}
					backgroundColor="#16161e"
					foregroundColor="#c0caf5"
					promptColor="#7aa2f7"
					infoColor="#e0af68"
					readyColor="#9ece6a"
					palette={[
						"#f7768e",
						"#9ece6a",
						"#e0af68",
						"#7aa2f7",
						"#bb9af7",
						"#7dcfff",
					]}
					className="w-full max-w-72"
				/>
			</ComponentCard>

			<ComponentCard
				title={i18n._(
					msg({
						message: "Sidebar Card",
					}),
				)}
				importPath="@dolphin/ui/sidebar-card"
			>
				<SidebarCard
					title={i18n._(
						msg({
							message: "Mobile app",
						}),
					)}
					description={i18n._(
						msg({
							message: "Monitor agents from your phone.",
						}),
					)}
					actionLabel={i18n._(msg({ message: "Get the mobile app" }))}
					onAction={() =>
						window.open(
							COMPANY.MOBILE_INSTALL_URL,
							"_blank",
							"noopener,noreferrer",
						)
					}
					onDismiss={() =>
						toast(
							i18n._(
								msg({
									message: "Dismissed",
								}),
							),
						)
					}
					className="w-full max-w-64"
				/>
			</ComponentCard>

			<ComponentCard
				title={i18n._(
					msg({
						message: "Alert (imperative)",
					}),
				)}
				importPath="@dolphin/ui/atoms/Alert"
				description={i18n._(
					msg({
						message:
							"alert() opens a promise-friendly dialog via the mounted Alerter",
					}),
				)}
			>
				<Button
					variant="outline"
					onClick={() =>
						alert({
							title: i18n._(
								msg({
									message: "Discard changes?",
								}),
							),
							description: i18n._(
								msg({
									message:
										"The worktree has uncommitted edits from the agent session.",
								}),
							),
							checkbox: {
								label: i18n._(
									msg({
										message: "Don't ask me again",
									}),
								),
							},
							actions: [
								{
									label: i18n._(
										msg({
											message: "Keep working",
										}),
									),
									variant: "ghost",
								},
								{
									label: i18n._(
										msg({
											message: "Discard",
										}),
									),
									variant: "destructive",
									onClick: ({ checkboxChecked }) => {
										toast(
											checkboxChecked
												? i18n._(
														msg({
															message: "Discarded — won't ask again",
														}),
													)
												: i18n._(
														msg({
															message: "Discarded",
														}),
													),
										);
									},
								},
							],
						})
					}
				>
					<Trans>Trigger alert()</Trans>
				</Button>
			</ComponentCard>

			<ComponentCard
				title={i18n._(
					msg({
						message: "Avatar (atom)",
					}),
				)}
				importPath="@dolphin/ui/atoms/Avatar"
				description={i18n._(
					msg({
						message: "Initials fallback via getInitials, sizes xs → xl",
					}),
				)}
			>
				<Avatar size="xs" fullName="Alba Pratt" />
				<Avatar size="sm" fullName="Alba Pratt" />
				<Avatar size="md" fullName="Alba Pratt" />
				<Avatar size="lg" fullName="Alba Pratt" />
				<Avatar size="xl" fullName="Alba Pratt" />
			</ComponentCard>

			<ComponentCard
				title={i18n._(
					msg({
						message: "Referenced, not demoed",
					}),
				)}
				importPath="@dolphin/ui/*"
				copyable={false}
				description={i18n._(
					msg({
						message:
							"Need app-level wiring (form state, chart data, app shell)",
					}),
				)}
				span
			>
				<div className="w-full space-y-2">
					{REFERENCED_ONLY.map((entry) => (
						<div
							key={entry.path}
							className="flex flex-col gap-0.5 rounded-md border px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
						>
							<code className="font-mono text-xs">{entry.path}</code>
							<span className="text-xs text-muted-foreground">
								{i18n._(entry.note)}
							</span>
						</div>
					))}
				</div>
			</ComponentCard>
		</ShowcaseSection>
	);
}
