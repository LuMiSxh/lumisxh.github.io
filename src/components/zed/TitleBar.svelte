<script lang="ts">
	interface Props {
		modifiedCount: number;
		onToggleMobileDrawer: () => void;
		onOpenQuickOpen: () => void;
	}

	let { modifiedCount, onToggleMobileDrawer, onOpenQuickOpen }: Props =
		$props();
</script>

<header
	class="flex h-8 shrink-0 items-center justify-between gap-3 border-b border-zed-border bg-zed-bg px-3 select-none"
>
	<div class="flex min-w-0 items-center gap-3">
		<div class="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
			<span class="h-2.5 w-2.5 rounded-full bg-[#e05561]"></span>
			<span class="h-2.5 w-2.5 rounded-full bg-[#d18f52]"></span>
			<span class="h-2.5 w-2.5 rounded-full bg-[#8cc265]"></span>
		</div>

		<button
			type="button"
			onclick={onToggleMobileDrawer}
			aria-label="Toggle project files"
			class="inline-flex h-6 w-6 items-center justify-center rounded text-zed-muted hover:bg-zed-selected md:hidden"
		>
			<svg
				viewBox="0 0 16 16"
				class="h-3.5 w-3.5"
				fill="none"
				stroke="currentColor"
				stroke-width="1.3"
			>
				<rect x="2" y="2.5" width="12" height="11" rx="1.5" />
				<path d="M6 2.5v11" />
			</svg>
		</button>

		<div class="flex min-w-0 items-center gap-2 text-[12.5px]">
			<span class="truncate font-medium text-zed-text">
				lumisxh.github.io
			</span>
			<span
				class="hidden items-center gap-1 font-mono text-[11.5px] text-zed-faint sm:inline-flex"
			>
				<svg
					viewBox="0 0 16 16"
					class="h-3 w-3"
					fill="none"
					stroke="currentColor"
					stroke-width="1.4"
					aria-hidden="true"
				>
					<circle cx="5" cy="4" r="1.5" />
					<circle cx="5" cy="12" r="1.5" />
					<circle cx="11" cy="6" r="1.5" />
					<path d="M5 5.5v5M5 10.5c0-2 6-1.5 6-3" />
				</svg>
				<span>main</span>
				{#if modifiedCount > 0}
					<span
						class="text-zed-modified"
						title={`${modifiedCount} modified`}
					>
						*
					</span>
				{/if}
			</span>
		</div>
	</div>

	<div class="flex items-center gap-1.5">
		<button
			type="button"
			onclick={onOpenQuickOpen}
			class="inline-flex h-6 cursor-pointer items-center gap-2 rounded border border-zed-border-strong bg-zed-panel px-2 font-mono text-[11px] text-zed-faint transition-colors hover:border-zed-border-focus hover:text-zed-text"
		>
			<svg
				viewBox="0 0 16 16"
				class="h-3 w-3"
				fill="none"
				stroke="currentColor"
				stroke-width="1.4"
				aria-hidden="true"
			>
				<circle cx="7" cy="7" r="4.25" />
				<path d="m10.5 10.5 3 3" stroke-linecap="round" />
			</svg>
			<span class="hidden sm:inline">Search</span>
			<span
				class="rounded bg-zed-selected px-1 text-[10px] text-zed-muted"
			>
				⌘P
			</span>
		</button>

		<a
			href="https://github.com/LuMiSxh"
			target="_blank"
			rel="noreferrer"
			class="hidden h-6 items-center gap-1 rounded px-2 text-[12px] text-zed-muted transition-colors hover:bg-zed-selected hover:text-zed-text sm:inline-flex"
		>
			<span>GitHub</span>
			<span class="text-zed-dim" aria-hidden="true">↗</span>
		</a>
	</div>
</header>
