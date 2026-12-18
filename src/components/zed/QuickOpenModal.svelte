<script lang="ts">
	import type { WorkspaceFile } from '../../data/workspace';
	import FileIcon from './FileIcon.svelte';

	interface Props {
		files: readonly WorkspaceFile[];
		onSelect: (path: string) => void;
		onClose: () => void;
	}

	let { files, onSelect, onClose }: Props = $props();

	let query = $state('');
	let selectedIndex = $state(0);

	let filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return files;
		return files.filter((file) => file.path.toLowerCase().includes(q));
	});

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			if (filtered.length > 0) {
				selectedIndex = (selectedIndex + 1) % filtered.length;
			}
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			if (filtered.length > 0) {
				selectedIndex =
					(selectedIndex - 1 + filtered.length) % filtered.length;
			}
		} else if (event.key === 'Enter') {
			event.preventDefault();
			const target = filtered[selectedIndex] ?? filtered[0];
			if (target) onSelect(target.path);
		}
	}
</script>

<div
	class="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-20"
>
	<button
		type="button"
		aria-label="Close quick open"
		onclick={onClose}
		class="fixed inset-0"
	></button>
	<div
		role="dialog"
		aria-modal="true"
		aria-label="Quick open file"
		class="relative z-10 w-full max-w-lg overflow-hidden rounded-lg border border-zed-border-focus bg-zed-panel shadow-2xl"
	>
		<div class="border-b border-zed-border-subtle px-3.5 py-2.5">
			<input
				type="text"
				bind:value={query}
				onkeydown={onKeydown}
				placeholder="Open file by path (e.g. thasia, plan.rs, about.toml)..."
				class="w-full bg-transparent font-mono text-xs text-zed-text-bright placeholder-zed-dim focus:outline-none"
			/>
		</div>
		<div class="max-h-72 overflow-y-auto py-1">
			{#if filtered.length === 0}
				<p class="px-3.5 py-3 font-mono text-xs text-zed-faint">
					No matching files
				</p>
			{:else}
				{#each filtered as file, idx (file.path)}
					<button
						type="button"
						onclick={() => onSelect(file.path)}
						class={[
							'flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2 text-left text-xs',
							idx === selectedIndex
								? 'bg-zed-selected text-zed-text-bright'
								: 'text-zed-muted hover:bg-zed-hover'
						]}
					>
						<span class="flex min-w-0 items-center gap-2">
							<FileIcon language={file.language} />
							<span class="shrink-0 font-mono">{file.name}</span>
							<span class="truncate font-mono text-zed-dim">
								{file.path}
							</span>
						</span>
						<span
							class="shrink-0 font-mono text-[10px] text-zed-dim"
						>
							{file.language}
						</span>
					</button>
				{/each}
			{/if}
		</div>
	</div>
</div>
