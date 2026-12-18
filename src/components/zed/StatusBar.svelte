<script lang="ts">
	interface Props {
		sidebarOpen: boolean;
		terminalOpen: boolean;
		rightDockOpen: boolean;
		modifiedCount: number;
		activeLine: number;
		showCursorPos: boolean;
		languageLabel: string;
		onToggleSidebar: () => void;
		onToggleTerminal: () => void;
		onToggleRightDock: () => void;
		onOpenQuickOpen: () => void;
	}

	let {
		sidebarOpen,
		terminalOpen,
		rightDockOpen,
		modifiedCount,
		activeLine,
		showCursorPos,
		languageLabel,
		onToggleSidebar,
		onToggleTerminal,
		onToggleRightDock,
		onOpenQuickOpen
	}: Props = $props();
</script>

<footer
	class="flex h-7 shrink-0 items-center justify-between gap-4 border-t border-zed-border bg-zed-panel px-2 font-mono text-[11px] text-zed-faint select-none"
>
	<div class="flex items-center gap-1">
		<button
			type="button"
			onclick={onToggleSidebar}
			title="Toggle Project Panel (⌘B)"
			aria-label="Toggle Project Panel"
			class={[
				'hidden h-5 w-6 cursor-pointer items-center justify-center rounded transition-colors hover:bg-zed-selected hover:text-zed-text-bright md:inline-flex',
				sidebarOpen ? 'text-zed-text' : 'text-zed-dim'
			]}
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
		<button
			type="button"
			onclick={onOpenQuickOpen}
			title="Quick Open (⌘P)"
			aria-label="Search files"
			class="inline-flex h-5 w-6 cursor-pointer items-center justify-center rounded text-zed-faint transition-colors hover:bg-zed-selected hover:text-zed-text-bright"
		>
			<svg
				viewBox="0 0 16 16"
				class="h-3.5 w-3.5"
				fill="none"
				stroke="currentColor"
				stroke-width="1.3"
			>
				<circle cx="7" cy="7" r="4" />
				<path d="m10.5 10.5 2.75 2.75" stroke-linecap="round" />
			</svg>
		</button>
		<span
			class="hidden items-center gap-1 px-1.5 text-zed-green sm:inline-flex"
			title="0 errors, 0 warnings"
		>
			✓
		</span>
		{#if modifiedCount > 0}
			<span
				class="hidden items-center gap-1 px-1 text-zed-modified sm:inline-flex"
				title={`${modifiedCount} modified file${modifiedCount === 1 ? '' : 's'}`}
			>
				{modifiedCount}M
			</span>
		{/if}
	</div>

	<div class="tnum flex items-center gap-2.5">
		{#if showCursorPos}
			<span>{activeLine}:1</span>
		{/if}
		{#if languageLabel}
			<span>{languageLabel}</span>
		{/if}
		<button
			type="button"
			onclick={onToggleTerminal}
			title="Toggle Terminal (Ctrl+`)"
			aria-label="Toggle Terminal"
			class={[
				'hidden h-5 w-6 cursor-pointer items-center justify-center rounded transition-colors hover:bg-zed-selected hover:text-zed-text-bright lg:inline-flex',
				terminalOpen ? 'text-zed-text' : 'text-zed-dim'
			]}
		>
			<svg
				viewBox="0 0 16 16"
				class="h-3.5 w-3.5"
				fill="none"
				stroke="currentColor"
				stroke-width="1.3"
			>
				<rect x="2" y="2.5" width="12" height="11" rx="1.5" />
				<path d="M2 9.5h12" />
			</svg>
		</button>
		<button
			type="button"
			onclick={onToggleRightDock}
			title="Toggle Workspace Info"
			aria-label="Toggle Workspace Info"
			class={[
				'hidden h-5 w-6 cursor-pointer items-center justify-center rounded transition-colors hover:bg-zed-selected hover:text-zed-text-bright xl:inline-flex',
				rightDockOpen ? 'text-zed-text' : 'text-zed-dim'
			]}
		>
			<svg
				viewBox="0 0 16 16"
				class="h-3.5 w-3.5"
				fill="none"
				stroke="currentColor"
				stroke-width="1.3"
			>
				<rect x="2" y="2.5" width="12" height="11" rx="1.5" />
				<path d="M10 2.5v11" />
			</svg>
		</button>
	</div>
</footer>
