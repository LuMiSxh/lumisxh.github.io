<script lang="ts">
	import {
		WORKSPACE_ROOT_NAME,
		workspaceFileMap,
		type WorkspaceFile
	} from '../../data/workspace';
	import FileIcon from './FileIcon.svelte';

	export type TabMode = 'preview' | 'code';

	export interface EditorTab {
		readonly id: string;
		readonly path: string;
		readonly mode: TabMode;
	}

	interface Props {
		tabs: readonly EditorTab[];
		activeTab: EditorTab | null;
		activeFile: WorkspaceFile | null;
		modifiedPaths: ReadonlySet<string>;
		canGoBack: boolean;
		canGoForward: boolean;
		onActivateTab: (id: string) => void;
		onCloseTab: (id: string) => void;
		onGoBack: () => void;
		onGoForward: () => void;
		onToggleMarkdownMode: () => void;
		onOpenQuickOpen: () => void;
	}

	let {
		tabs,
		activeTab,
		activeFile,
		modifiedPaths,
		canGoBack,
		canGoForward,
		onActivateTab,
		onCloseTab,
		onGoBack,
		onGoForward,
		onToggleMarkdownMode,
		onOpenQuickOpen
	}: Props = $props();

	let ambiguousNames = $derived.by(() => {
		const pathsByName = new Map<string, Set<string>>();
		for (const tab of tabs) {
			const name = workspaceFileMap.get(tab.path)?.name;
			if (!name) continue;
			const paths = pathsByName.get(name) ?? new Set<string>();
			paths.add(tab.path);
			pathsByName.set(name, paths);
		}
		return new Set(
			[...pathsByName].filter(([, p]) => p.size > 1).map(([n]) => n)
		);
	});

	function parentName(file: WorkspaceFile): string {
		return file.segments.at(-2) ?? WORKSPACE_ROOT_NAME;
	}

	function tabLabel(tab: EditorTab): string {
		const file = workspaceFileMap.get(tab.path);
		const name = file?.name ?? tab.path;
		return tab.mode === 'preview' ? `Preview ${name}` : name;
	}

	function revealTab(node: HTMLElement) {
		node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}

	// The strip has no scrollbar, so a plain mouse wheel has to scroll it.
	function scrollTabs(event: WheelEvent & { currentTarget: HTMLElement }) {
		if (event.deltaX === 0) event.currentTarget.scrollLeft += event.deltaY;
	}
</script>

<div
	class="flex h-8 shrink-0 items-stretch justify-between border-b border-zed-border bg-zed-panel select-none"
>
	<div
		class="hidden shrink-0 items-center gap-0.5 border-r border-zed-border px-1 sm:flex"
	>
		<button
			type="button"
			onclick={onGoBack}
			disabled={!canGoBack}
			aria-label="Navigate back"
			class="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-xs text-zed-muted hover:bg-zed-selected disabled:cursor-default disabled:text-zed-gutter disabled:hover:bg-transparent"
		>
			←
		</button>
		<button
			type="button"
			onclick={onGoForward}
			disabled={!canGoForward}
			aria-label="Navigate forward"
			class="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-xs text-zed-muted hover:bg-zed-selected disabled:cursor-default disabled:text-zed-gutter disabled:hover:bg-transparent"
		>
			→
		</button>
	</div>

	<div
		class="scrollbar-none flex min-w-0 flex-1 items-stretch overflow-x-auto"
		onwheel={scrollTabs}
		role="tablist"
		aria-label="Open files"
	>
		{#each tabs as tab (tab.id)}
			{@const isActive = tab.id === activeTab?.id}
			{@const file = workspaceFileMap.get(tab.path)}
			{@const isModified = modifiedPaths.has(tab.path)}
			<div
				{@attach isActive && revealTab}
				class={[
					'group flex shrink-0 items-center border-r border-zed-border',
					isActive
						? 'bg-zed-bg text-zed-text-bright'
						: 'bg-zed-panel text-zed-faint hover:bg-zed-hover hover:text-zed-text'
				]}
			>
				<button
					type="button"
					role="tab"
					aria-selected={isActive}
					onclick={() => onActivateTab(tab.id)}
					class={[
						'flex h-full cursor-pointer items-center gap-2 py-1 pr-1.5 pl-2.5 text-[12.5px]',
						isModified ? 'text-zed-modified' : ''
					]}
				>
					{#if file}
						<FileIcon
							language={file.language}
							preview={tab.mode === 'preview'}
						/>
					{/if}
					<span class="whitespace-nowrap">{tabLabel(tab)}</span>
					{#if file && ambiguousNames.has(file.name)}
						<span class="whitespace-nowrap text-zed-faint">
							{parentName(file)}
						</span>
					{/if}
				</button>
				<button
					type="button"
					onclick={() => onCloseTab(tab.id)}
					aria-label={`Close ${tabLabel(tab)}`}
					class={[
						'mr-1.5 flex h-4 w-4 cursor-pointer items-center justify-center rounded text-xs text-zed-faint transition-opacity hover:bg-zed-selected hover:text-zed-text',
						isActive
							? 'opacity-70 hover:opacity-100'
							: 'opacity-0 group-hover:opacity-100'
					]}
				>
					×
				</button>
			</div>
		{/each}
	</div>

	<div
		class="flex shrink-0 items-center gap-0.5 border-l border-zed-border px-1.5"
	>
		{#if activeFile?.language === 'Markdown'}
			<button
				type="button"
				onclick={onToggleMarkdownMode}
				title={activeTab?.mode === 'preview'
					? 'Open raw Markdown'
					: 'Open Markdown preview'}
				aria-label={activeTab?.mode === 'preview'
					? 'Open raw Markdown'
					: 'Open Markdown preview'}
				class="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-zed-faint transition-colors hover:bg-zed-selected hover:text-zed-text-bright"
			>
				<svg
					viewBox="0 0 16 16"
					class="h-3.5 w-3.5"
					fill="none"
					stroke="currentColor"
					stroke-width="1.3"
				>
					<rect x="2" y="2.5" width="12" height="11" rx="1.5" />
					<path d="M8 2.5v11" />
				</svg>
			</button>
		{/if}
		<button
			type="button"
			onclick={onOpenQuickOpen}
			title="Open file (⌘P)"
			aria-label="Open file"
			class="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-sm text-zed-faint hover:bg-zed-selected hover:text-zed-text"
		>
			+
		</button>
	</div>
</div>
