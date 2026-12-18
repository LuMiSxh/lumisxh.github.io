<script lang="ts">
	import type { TreeFolder, TreeNode } from '../../data/workspace';
	import FileIcon from './FileIcon.svelte';

	interface Props {
		tree: TreeFolder;
		expandedFolders: Record<string, boolean>;
		activePath: string | null;
		modifiedPaths: ReadonlySet<string>;
		onToggleFolder: (path: string) => void;
		onOpenFile: (path: string) => void;
	}

	let {
		tree,
		expandedFolders,
		activePath,
		modifiedPaths,
		onToggleFolder,
		onOpenFile
	}: Props = $props();

	function folderHasModified(folderPath: string): boolean {
		const prefix = folderPath ? `${folderPath}/` : '';
		for (const p of modifiedPaths) {
			if (p.startsWith(prefix)) return true;
		}
		return false;
	}
</script>

{#snippet renderTree(nodes: readonly TreeNode[], depth: number)}
	{#each nodes as node (node.path)}
		{#if node.kind === 'folder'}
			{@const isOpen = expandedFolders[node.path] ?? false}
			{@const dirty = folderHasModified(node.path)}
			<button
				type="button"
				onclick={() => onToggleFolder(node.path)}
				aria-expanded={isOpen}
				style={`padding-left: ${10 + depth * 14}px`}
				class={[
					'flex w-full cursor-pointer items-center justify-between gap-2 py-[3px] pr-2.5 text-left text-[13px] transition-colors hover:bg-zed-selected hover:text-zed-text-bright',
					dirty ? 'text-zed-modified' : 'text-zed-text-soft'
				]}
			>
				<span class="flex min-w-0 items-center gap-2">
					<FileIcon folder={isOpen ? 'open' : 'closed'} />
					<span class="truncate">{node.name}</span>
				</span>
				{#if dirty}
					<span
						class="h-1.5 w-1.5 shrink-0 rounded-full bg-zed-modified"
						aria-hidden="true"
					></span>
				{/if}
			</button>
			{#if isOpen}
				<div class="relative">
					<span
						class="pointer-events-none absolute top-0 bottom-0 w-px bg-zed-border-subtle"
						style={`left: ${17 + depth * 14}px`}
						aria-hidden="true"
					></span>
					{@render renderTree(node.children, depth + 1)}
				</div>
			{/if}
		{:else}
			{@const isSelected = activePath === node.path}
			{@const isModified = modifiedPaths.has(node.path)}
			<button
				type="button"
				onclick={() => onOpenFile(node.path)}
				style={`padding-left: ${10 + depth * 14}px`}
				class={[
					'flex w-full cursor-pointer items-center justify-between gap-2 py-[3px] pr-2.5 text-left text-[13px] transition-colors',
					isSelected ? 'bg-zed-selected' : 'hover:bg-zed-hover',
					isModified
						? 'text-zed-modified'
						: isSelected
							? 'text-zed-text-bright'
							: 'text-zed-muted hover:text-zed-text'
				]}
			>
				<span class="flex min-w-0 items-center gap-2">
					<FileIcon language={node.language} />
					<span class="truncate">{node.name}</span>
				</span>
				{#if isModified}
					<span
						class="shrink-0 font-mono text-[10.5px] text-zed-modified"
					>
						M
					</span>
				{/if}
			</button>
		{/if}
	{/each}
{/snippet}

<nav class="flex-1 overflow-y-auto py-1" aria-label="Workspace files">
	{@render renderTree([tree], 0)}
</nav>
