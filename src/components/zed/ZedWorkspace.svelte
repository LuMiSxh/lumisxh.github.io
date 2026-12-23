<script lang="ts">
	import {
		parseMarkdown,
		workspaceFileMap,
		workspaceFiles,
		workspaceTree
	} from '../../data/workspace';
	import CodeEditor from './CodeEditor.svelte';
	import ImageViewer from './ImageViewer.svelte';
	import MarkdownPreview from './MarkdownPreview.svelte';
	import ProjectPanel from './ProjectPanel.svelte';
	import QuickOpenModal from './QuickOpenModal.svelte';
	import StatusBar from './StatusBar.svelte';
	import TabBar, { type EditorTab, type TabMode } from './TabBar.svelte';
	import TerminalDock from './TerminalDock.svelte';
	import TitleBar from './TitleBar.svelte';
	import WorkspaceInfoDock from './WorkspaceInfoDock.svelte';

	const makeTabId = (path: string, mode: TabMode) => `${mode}:${path}`;

	const DEFAULT_SIDEBAR_WIDTH = 224;
	const DEFAULT_RIGHT_WIDTH = 272;
	const DEFAULT_TERMINAL_HEIGHT = 192;

	let tabs = $state<EditorTab[]>([
		{ id: makeTabId('README.md', 'code'), path: 'README.md', mode: 'code' },
		{
			id: makeTabId('README.md', 'preview'),
			path: 'README.md',
			mode: 'preview'
		}
	]);
	let activeTabId = $state(makeTabId('README.md', 'preview'));
	let history = $state<string[]>([makeTabId('README.md', 'preview')]);
	let historyIndex = $state(0);

	let expandedFolders = $state<Record<string, boolean>>({
		'': true,
		projects: true
	});
	let activeLines = $state<Record<string, number>>({});
	let drafts = $state<Record<string, string>>({});

	let sidebarOpen = $state(true);
	let mobileDrawerOpen = $state(false);
	let terminalOpen = $state(true);
	let rightDockOpen = $state(true);
	let quickOpenVisible = $state(false);
	let modifierHeld = $state(false);

	let sidebarWidth = $state(DEFAULT_SIDEBAR_WIDTH);
	let rightDockWidth = $state(DEFAULT_RIGHT_WIDTH);
	let terminalHeight = $state(DEFAULT_TERMINAL_HEIGHT);

	type ResizeTarget = 'sidebar' | 'right' | 'terminal';
	let resizeState = $state<{
		target: ResizeTarget;
		startPos: number;
		startSize: number;
	} | null>(null);

	let activeTab = $derived(
		tabs.find((t) => t.id === activeTabId) ?? tabs[0] ?? null
	);
	let activeFile = $derived(
		activeTab ? (workspaceFileMap.get(activeTab.path) ?? null) : null
	);
	let activeLine = $derived(
		activeTab ? (activeLines[activeTab.path] ?? 1) : 1
	);
	let canGoBack = $derived(historyIndex > 0);
	let canGoForward = $derived(historyIndex < history.length - 1);

	let modifiedPathsList = $derived(
		Object.entries(drafts)
			.filter(([path, text]) => workspaceFileMap.get(path)?.raw !== text)
			.map(([path]) => path)
			.sort()
	);
	let modifiedPaths = $derived(new Set(modifiedPathsList));

	let activeText = $derived(
		activeFile ? (drafts[activeFile.path] ?? activeFile.raw) : ''
	);

	let activeMarkdown = $derived.by(() => {
		if (!activeFile || activeFile.language !== 'Markdown') return null;
		if (drafts[activeFile.path] === undefined) {
			return {
				blocks: activeFile.markdownBlocks ?? [],
				headings: activeFile.headings ?? []
			};
		}
		return parseMarkdown(activeText, activeFile.path);
	});

	let languageLabel = $derived.by(() => {
		if (!activeFile) return '';
		if (activeFile.language === 'Image') {
			const ext =
				activeFile.name.split('.').pop()?.toUpperCase() ?? 'IMG';
			if (activeFile.imageWidth && activeFile.imageHeight) {
				return `${activeFile.imageWidth}×${activeFile.imageHeight} · ${ext}`;
			}
			return ext;
		}
		if (
			activeTab?.mode === 'preview' &&
			activeFile.language === 'Markdown'
		) {
			return 'Markdown Preview';
		}
		return activeFile.language;
	});

	function getFileContent(path: string): string {
		return drafts[path] ?? workspaceFileMap.get(path)?.raw ?? '';
	}

	function updateDraft(path: string, nextValue: string) {
		const original = workspaceFileMap.get(path)?.raw;
		if (nextValue === original) {
			const rest = { ...drafts };
			delete rest[path];
			drafts = rest;
		} else {
			drafts = { ...drafts, [path]: nextValue };
		}
	}

	function resetFile(path: string) {
		if (!(path in drafts)) return;
		const rest = { ...drafts };
		delete rest[path];
		drafts = rest;
	}

	function resetAll() {
		drafts = {};
	}

	function activateTab(id: string, recordHistory = true) {
		activeTabId = id;
		if (recordHistory && history[historyIndex] !== id) {
			history = [...history.slice(0, historyIndex + 1), id];
			historyIndex = history.length - 1;
		}
	}

	function openFile(path: string, preferredMode?: TabMode) {
		const file = workspaceFileMap.get(path);
		if (!file) return;

		const mode: TabMode =
			preferredMode ??
			(file.language === 'Markdown' ? 'preview' : 'code');
		const id = makeTabId(path, mode);

		if (!tabs.some((tab) => tab.id === id)) {
			tabs = [...tabs, { id, path, mode }];
		}

		expandedFolders[''] = true;
		for (let i = 0; i < file.segments.length - 1; i += 1) {
			const folderPath = file.segments.slice(0, i + 1).join('/');
			expandedFolders[folderPath] = true;
		}

		activateTab(id);
		mobileDrawerOpen = false;
		quickOpenVisible = false;
	}

	function closeTab(id: string) {
		const idx = tabs.findIndex((t) => t.id === id);
		if (idx === -1) return;
		const nextTabs = tabs.filter((t) => t.id !== id);
		tabs = nextTabs;

		if (activeTabId === id) {
			const fallback = nextTabs[Math.max(0, idx - 1)] ?? nextTabs[0];
			if (fallback) activateTab(fallback.id, false);
		}
	}

	function toggleMarkdownMode() {
		if (!activeTab || !activeFile || activeFile.language !== 'Markdown')
			return;
		openFile(
			activeFile.path,
			activeTab.mode === 'preview' ? 'code' : 'preview'
		);
	}

	function goBack() {
		if (!canGoBack) return;
		historyIndex -= 1;
		const target = history[historyIndex];
		if (tabs.some((t) => t.id === target)) activeTabId = target;
	}

	function goForward() {
		if (!canGoForward) return;
		historyIndex += 1;
		const target = history[historyIndex];
		if (tabs.some((t) => t.id === target)) activeTabId = target;
	}

	function toggleFolder(path: string) {
		expandedFolders[path] = !expandedFolders[path];
	}

	function startResize(target: ResizeTarget, event: PointerEvent) {
		event.preventDefault();
		const startPos = target === 'terminal' ? event.clientY : event.clientX;
		const startSize =
			target === 'sidebar'
				? sidebarWidth
				: target === 'right'
					? rightDockWidth
					: terminalHeight;
		resizeState = { target, startPos, startSize };
	}

	function onWindowPointerMove(event: PointerEvent) {
		if (!resizeState) return;
		const { target, startPos, startSize } = resizeState;
		if (target === 'sidebar') {
			sidebarWidth = Math.max(
				160,
				Math.min(420, startSize + (event.clientX - startPos))
			);
		} else if (target === 'right') {
			rightDockWidth = Math.max(
				200,
				Math.min(440, startSize - (event.clientX - startPos))
			);
		} else {
			terminalHeight = Math.max(
				110,
				Math.min(460, startSize - (event.clientY - startPos))
			);
		}
	}

	function onWindowKeydown(event: KeyboardEvent) {
		if (event.key === 'Meta' || event.key === 'Control') {
			modifierHeld = true;
		}
		if (
			(event.metaKey || event.ctrlKey) &&
			event.key.toLowerCase() === 'p'
		) {
			event.preventDefault();
			quickOpenVisible = !quickOpenVisible;
			return;
		}
		if (event.ctrlKey && event.key === '`') {
			event.preventDefault();
			terminalOpen = !terminalOpen;
			return;
		}
		if (
			(event.metaKey || event.ctrlKey) &&
			event.key.toLowerCase() === 'b'
		) {
			event.preventDefault();
			sidebarOpen = !sidebarOpen;
			return;
		}
		if (event.key === 'Escape') {
			if (quickOpenVisible) quickOpenVisible = false;
			if (mobileDrawerOpen) mobileDrawerOpen = false;
		}
	}

	function onWindowKeyup(event: KeyboardEvent) {
		if (event.key === 'Meta' || event.key === 'Control') {
			modifierHeld = event.metaKey || event.ctrlKey;
		}
	}
</script>

<svelte:window
	onkeydown={onWindowKeydown}
	onkeyup={onWindowKeyup}
	onblur={() => (modifierHeld = false)}
	onpointermove={onWindowPointerMove}
	onpointerup={() => (resizeState = null)}
/>

<div
	class={[
		'zed-shell flex h-dvh w-full flex-col overflow-hidden bg-zed-panel text-zed-text',
		resizeState ? 'select-none' : ''
	]}
>
	<TitleBar
		modifiedCount={modifiedPathsList.length}
		onToggleMobileDrawer={() => (mobileDrawerOpen = !mobileDrawerOpen)}
		onOpenQuickOpen={() => (quickOpenVisible = true)}
	/>

	<div class="relative flex min-h-0 flex-1 overflow-hidden">
		{#if sidebarOpen}
			<aside
				class="hidden shrink-0 flex-col bg-zed-panel select-none md:flex"
				style={`width: ${sidebarWidth}px`}
				aria-label="Project panel"
			>
				<ProjectPanel
					tree={workspaceTree}
					{expandedFolders}
					activePath={activeTab?.path ?? null}
					{modifiedPaths}
					onToggleFolder={toggleFolder}
					onOpenFile={openFile}
				/>
			</aside>
			<div
				role="separator"
				aria-orientation="vertical"
				aria-label="Resize project panel"
				onpointerdown={(e) => startResize('sidebar', e)}
				ondblclick={() => (sidebarWidth = DEFAULT_SIDEBAR_WIDTH)}
				class={[
					'hidden w-[3px] shrink-0 cursor-col-resize bg-zed-border transition-colors hover:bg-zed-accent/60 md:block',
					resizeState?.target === 'sidebar' ? 'bg-zed-accent' : ''
				]}
			></div>
		{/if}

		{#if mobileDrawerOpen}
			<div class="fixed inset-0 z-40 flex md:hidden">
				<button
					type="button"
					aria-label="Close file drawer"
					onclick={() => (mobileDrawerOpen = false)}
					class="fixed inset-0 bg-black/60"
				></button>
				<aside
					class="relative z-10 flex w-64 max-w-[82vw] flex-col border-r border-zed-border bg-zed-panel select-none"
					aria-label="Project panel"
				>
					<div
						class="flex h-8 shrink-0 items-center justify-between border-b border-zed-border px-3 text-[12.5px] font-medium text-zed-text"
					>
						<span>Project panel</span>
						<button
							type="button"
							onclick={() => (mobileDrawerOpen = false)}
							aria-label="Close"
							class="px-1.5 text-zed-faint hover:text-zed-text"
						>
							×
						</button>
					</div>
					<ProjectPanel
						tree={workspaceTree}
						{expandedFolders}
						activePath={activeTab?.path ?? null}
						{modifiedPaths}
						onToggleFolder={toggleFolder}
						onOpenFile={openFile}
					/>
				</aside>
			</div>
		{/if}

		<div class="flex min-w-0 flex-1 flex-col overflow-hidden bg-zed-bg">
			<TabBar
				{tabs}
				{activeTab}
				{activeFile}
				{modifiedPaths}
				{canGoBack}
				{canGoForward}
				onActivateTab={(id) => activateTab(id)}
				onCloseTab={closeTab}
				onGoBack={goBack}
				onGoForward={goForward}
				onToggleMarkdownMode={toggleMarkdownMode}
				onOpenQuickOpen={() => (quickOpenVisible = true)}
			/>

			{#if activeFile && activeFile.language !== 'Image'}
				<div
					class="flex h-7 shrink-0 items-center justify-between gap-3 border-b border-zed-border bg-zed-bg px-3.5 font-mono text-[11.5px] text-zed-faint"
				>
					<div
						class="scrollbar-none flex min-w-0 items-center gap-1.5 overflow-x-auto"
					>
						{#each activeFile.segments as seg, idx (`${activeFile.path}-${idx}`)}
							{#if idx > 0}
								<span
									class="text-zed-gutter"
									aria-hidden="true"
								>
									›
								</span>
							{/if}
							<span
								class={idx === activeFile.segments.length - 1
									? modifiedPaths.has(activeFile.path)
										? 'text-zed-modified'
										: 'text-zed-text-soft'
									: ''}
							>
								{seg}
							</span>
						{/each}
					</div>

					<div class="flex shrink-0 items-center gap-3 text-[11px]">
						{#if modifiedPaths.has(activeFile.path)}
							<button
								type="button"
								onclick={() => resetFile(activeFile.path)}
								class="cursor-pointer text-zed-modified hover:underline"
							>
								Reset edits
							</button>
						{/if}
						{#if activeFile.sourceUrl}
							<a
								href={activeFile.sourceUrl}
								target="_blank"
								rel="noreferrer"
								class="text-zed-accent hover:underline"
							>
								GitHub ↗
							</a>
						{/if}
					</div>
				</div>
			{/if}

			<main
				id="main"
				class="flex min-h-0 flex-1 overflow-hidden bg-zed-bg"
			>
				{#if !activeFile}
					<div
						class="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center"
					>
						<p class="font-mono text-sm text-zed-faint">
							No file open
						</p>
						<button
							type="button"
							onclick={() => openFile('README.md', 'preview')}
							class="cursor-pointer rounded border border-zed-border-strong bg-zed-panel px-3 py-1.5 font-mono text-xs text-zed-text hover:bg-zed-selected"
						>
							Open README.md
						</button>
					</div>
				{:else if activeFile.language === 'Image'}
					<ImageViewer file={activeFile} />
				{:else if activeTab?.mode === 'preview' && activeMarkdown}
					<div class="h-full w-full overflow-y-auto">
						<MarkdownPreview
							path={activeFile.path}
							blocks={activeMarkdown.blocks}
							onOpenFile={openFile}
						/>
					</div>
				{:else}
					<CodeEditor
						path={activeFile.path}
						language={activeFile.language}
						originalText={activeFile.raw}
						value={activeText}
						{activeLine}
						{modifierHeld}
						onChange={(next) => updateDraft(activeFile.path, next)}
						onSelectLine={(line) =>
							(activeLines[activeFile.path] = line)}
					/>
				{/if}
			</main>

			{#if terminalOpen}
				<div
					role="separator"
					aria-orientation="horizontal"
					aria-label="Resize terminal"
					onpointerdown={(e) => startResize('terminal', e)}
					ondblclick={() =>
						(terminalHeight = DEFAULT_TERMINAL_HEIGHT)}
					class={[
						'hidden h-[3px] shrink-0 cursor-row-resize bg-zed-border transition-colors hover:bg-zed-accent/60 lg:block',
						resizeState?.target === 'terminal'
							? 'bg-zed-accent'
							: ''
					]}
				></div>
				<div class="hidden lg:block">
					<TerminalDock
						height={terminalHeight}
						modifiedPaths={modifiedPathsList}
						{getFileContent}
						onOpenFile={openFile}
						onResetFile={resetFile}
						onResetAll={resetAll}
						onClose={() => (terminalOpen = false)}
					/>
				</div>
			{/if}
		</div>

		{#if rightDockOpen}
			<div
				role="separator"
				aria-orientation="vertical"
				aria-label="Resize workspace info panel"
				onpointerdown={(e) => startResize('right', e)}
				ondblclick={() => (rightDockWidth = DEFAULT_RIGHT_WIDTH)}
				class={[
					'hidden w-[3px] shrink-0 cursor-col-resize bg-zed-border transition-colors hover:bg-zed-accent/60 xl:block',
					resizeState?.target === 'right' ? 'bg-zed-accent' : ''
				]}
			></div>
			<WorkspaceInfoDock
				width={rightDockWidth}
				headings={activeMarkdown?.headings ?? []}
				modifiedPaths={modifiedPathsList}
				onOpenFile={openFile}
				onResetFile={resetFile}
				onClose={() => (rightDockOpen = false)}
			/>
		{/if}
	</div>

	<StatusBar
		{sidebarOpen}
		{terminalOpen}
		{rightDockOpen}
		modifiedCount={modifiedPathsList.length}
		{activeLine}
		showCursorPos={Boolean(
			activeFile &&
			activeFile.language !== 'Image' &&
			activeTab?.mode === 'code'
		)}
		{languageLabel}
		onToggleSidebar={() => (sidebarOpen = !sidebarOpen)}
		onToggleTerminal={() => (terminalOpen = !terminalOpen)}
		onToggleRightDock={() => (rightDockOpen = !rightDockOpen)}
		onOpenQuickOpen={() => (quickOpenVisible = true)}
	/>
</div>

{#if quickOpenVisible}
	<QuickOpenModal
		files={workspaceFiles}
		onSelect={(path) => openFile(path)}
		onClose={() => (quickOpenVisible = false)}
	/>
{/if}
