<script lang="ts">
	interface HeadingItem {
		readonly id: string;
		readonly text: string;
		readonly level: number;
	}

	interface Props {
		width: number;
		headings: readonly HeadingItem[];
		modifiedPaths: readonly string[];
		onOpenFile: (path: string) => void;
		onResetFile: (path: string) => void;
		onClose: () => void;
	}

	let {
		width,
		headings,
		modifiedPaths,
		onOpenFile,
		onResetFile,
		onClose
	}: Props = $props();

	const QUICK_JUMP = [
		{ label: 'README.md', path: 'README.md' },
		{
			label: 'Arknights Client README',
			path: 'projects/arknights-client/README.md'
		},
		{ label: 'Thasia README', path: 'projects/thasia/README.md' },
		{ label: 'Kaigai README', path: 'projects/kaigai/README.md' },
		{ label: 'about.toml', path: 'about.toml' },
		{ label: 'contact.md', path: 'contact.md' }
	] as const;
</script>

<aside
	class="hidden shrink-0 flex-col bg-zed-panel xl:flex"
	style={`width: ${width}px`}
	aria-label="Workspace info"
>
	<div
		class="flex h-8 shrink-0 items-center justify-between border-b border-zed-border px-3 text-[12px] font-medium text-zed-text"
	>
		<span>Workspace Info</span>
		<button
			type="button"
			onclick={onClose}
			aria-label="Close workspace info"
			class="cursor-pointer rounded px-1.5 text-zed-faint hover:bg-zed-selected hover:text-zed-text"
		>
			×
		</button>
	</div>

	<div
		class="flex-1 space-y-5 overflow-y-auto p-4 text-[13px] text-zed-muted"
	>
		<div class="flex items-center gap-3">
			<img
				src="/brand/avatar.png"
				alt="LuMiSxh avatar"
				width="44"
				height="44"
				class="h-11 w-11 rounded-full border border-zed-border-strong"
			/>
			<div class="min-w-0">
				<p class="font-medium text-zed-text-bright">LuMiSxh</p>
				<p class="font-mono text-[11px] text-zed-faint">
					Software developer · DE
				</p>
			</div>
		</div>

		<p class="leading-6 text-zed-muted">
			I write everyday software and industrial systems. Python, Rust, and
			Svelte.
		</p>

		{#if modifiedPaths.length > 0}
			<div class="border-t border-zed-border-subtle pt-4">
				<p class="font-mono text-[11px] text-zed-modified">
					Source control ({modifiedPaths.length} modified)
				</p>
				<div class="mt-2 flex flex-col gap-1">
					{#each modifiedPaths as modPath (modPath)}
						<div
							class="flex items-center justify-between gap-2 rounded px-2 py-1 text-xs hover:bg-zed-hover"
						>
							<button
								type="button"
								onclick={() => onOpenFile(modPath)}
								class="min-w-0 flex-1 cursor-pointer truncate text-left font-mono text-zed-modified"
							>
								M {modPath}
							</button>
							<button
								type="button"
								onclick={() => onResetFile(modPath)}
								title="Discard local edits"
								class="shrink-0 cursor-pointer rounded px-1.5 py-0.5 font-mono text-[10px] text-zed-faint hover:bg-zed-selected hover:text-zed-text"
							>
								Reset
							</button>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<div class="border-t border-zed-border-subtle pt-4">
			<p class="font-mono text-[11px] text-zed-faint">Quick jump</p>
			<div class="mt-2 flex flex-col gap-0.5">
				{#each QUICK_JUMP as item (item.path)}
					<button
						type="button"
						onclick={() => onOpenFile(item.path)}
						class="flex cursor-pointer items-center justify-between rounded px-2 py-1 text-left text-xs text-zed-text-soft transition-colors hover:bg-zed-selected hover:text-zed-text-bright"
					>
						<span>{item.label}</span>
						<span class="font-mono text-[10px] text-zed-dim">
							→
						</span>
					</button>
				{/each}
			</div>
		</div>

		{#if headings.length > 0}
			<div class="border-t border-zed-border-subtle pt-4">
				<p class="font-mono text-[11px] text-zed-faint">Outline</p>
				<ul class="mt-2 space-y-1 text-xs">
					{#each headings as heading (heading.id)}
						<li
							style={`padding-left: ${(heading.level - 1) * 10}px`}
							class="truncate text-zed-faint"
						>
							{heading.text}
						</li>
					{/each}
				</ul>
			</div>
		{/if}
	</div>
</aside>
