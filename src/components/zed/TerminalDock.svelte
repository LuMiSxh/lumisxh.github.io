<script lang="ts">
	import { listDirectory, workspaceFileMap } from '../../data/workspace';

	interface Props {
		height: number;
		modifiedPaths: readonly string[];
		getFileContent: (path: string) => string;
		onOpenFile: (path: string) => void;
		onResetFile: (path: string) => void;
		onResetAll: () => void;
		onClose: () => void;
	}

	interface Entry {
		readonly id: number;
		readonly command: string;
		readonly output: readonly string[];
		readonly swatches?: boolean;
	}

	let {
		height,
		modifiedPaths,
		getFileContent,
		onOpenFile,
		onResetFile,
		onResetAll,
		onClose
	}: Props = $props();

	let input = $state('');
	let nextId = $state(2);
	let entries = $state<Entry[]>([
		{
			id: 1,
			command: 'fastfetch',
			output: [
				'LuMiSxh@github',
				'--------------',
				'Role       Software developer (Germany)',
				'Focus      Everyday software & industrial systems',
				'Languages  Python, Rust, TypeScript, Svelte',
				'Editor     zed (One Dark Pro Vivid)',
				'Hint       Edit any file live, or try `help`, `git status`, `open projects/thasia/screenshot.webp`'
			],
			swatches: true
		}
	]);

	function runCommand(raw: string) {
		const cmd = raw.trim();
		if (!cmd) return;

		if (cmd === 'clear') {
			entries = [];
			input = '';
			return;
		}

		const [name, ...rest] = cmd.split(/\s+/);
		const arg = rest.join(' ');
		let output: string[] = [];
		let swatches = false;

		switch (name) {
			case 'help':
				output = [
					'Available commands:',
					'  fastfetch             system & developer summary',
					'  ls [dir]              list a directory',
					'  open <path>           open a file or image in the editor',
					'  cat <path>            print file contents (includes live edits)',
					'  git status            show modified files',
					'  git reset [path]      discard local edits',
					'  whoami                short profile',
					'  clear                 clear terminal output'
				];
				break;
			case 'fastfetch':
			case 'neofetch':
				output = [
					'LuMiSxh@github',
					'--------------',
					'Role       Software developer (Germany)',
					'Focus      Everyday software & industrial systems',
					'Languages  Python, Rust, TypeScript, Svelte',
					'Also       Tauri, Wine/DXMT, Docker',
					'Editor     zed (One Dark Pro Vivid)'
				];
				swatches = true;
				break;
			case 'whoami':
				output = [
					'LuMiSxh — everyday software and industrial systems.',
					'GitHub: https://github.com/LuMiSxh'
				];
				break;
			case 'git': {
				const sub = rest[0];
				if (sub === 'status') {
					if (modifiedPaths.length === 0) {
						output = [
							'On branch main',
							'nothing to commit, working tree clean'
						];
					} else {
						output = [
							'On branch main',
							'Changes not staged for commit:',
							...modifiedPaths.map((p) => `  modified:   ${p}`)
						];
					}
				} else if (sub === 'reset' || sub === 'checkout') {
					const target = rest[rest.length - 1];
					if (
						target &&
						target !== 'reset' &&
						target !== 'checkout' &&
						target !== '--' &&
						target !== '--hard'
					) {
						onResetFile(target);
						output = [`Updated 1 path from the index: ${target}`];
					} else {
						onResetAll();
						output = ['HEAD is now clean'];
					}
				} else {
					output = ['Try `git status` or `git reset [path]`'];
				}
				break;
			}
			case 'ls': {
				const dir = arg.replace(/^\.\//, '').replace(/\/+$/, '');
				const entries = workspaceFileMap.has(dir)
					? [dir]
					: listDirectory(dir);
				output =
					entries.length > 0
						? [...entries]
						: [
								`ls: cannot access '${arg}': No such file or directory`
							];
				break;
			}
			case 'open': {
				if (!arg) {
					output = ['usage: open <path>'];
					break;
				}
				const file = workspaceFileMap.get(arg);
				if (file) {
					onOpenFile(file.path);
					output = [`Opened ${file.path}`];
				} else {
					output = [`open: '${arg}' not found. Try 'ls'.`];
				}
				break;
			}
			case 'cat': {
				if (!arg) {
					output = ['usage: cat <path>'];
					break;
				}
				const file = workspaceFileMap.get(arg);
				if (!file) {
					output = [`cat: '${arg}': No such file or directory`];
				} else if (file.language === 'Image') {
					output = [
						`${file.path}: binary image (${file.imageWidth}×${file.imageHeight}). Use \`open ${file.path}\`.`
					];
				} else {
					output = getFileContent(file.path).split('\n').slice(0, 18);
				}
				break;
			}
			default:
				output = [`zsh: command not found: ${name} (try 'help')`];
		}

		entries = [...entries, { id: nextId, command: cmd, output, swatches }];
		nextId += 1;
		input = '';
	}

	function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		runCommand(input);
	}

	function onBodyClick(event: MouseEvent) {
		if (window.getSelection()?.toString()) return;
		const container = event.currentTarget as HTMLElement;
		container.querySelector('input')?.focus();
	}
</script>

<section
	class="flex shrink-0 flex-col bg-zed-terminal font-mono text-[12px] text-zed-muted"
	style={`height: ${height}px`}
	aria-label="Integrated terminal"
>
	<div
		class="flex h-8 shrink-0 items-center justify-between border-b border-zed-border bg-zed-panel px-2.5"
	>
		<div class="flex items-center gap-2 text-[11.5px] text-zed-text">
			<img
				src="/icons/zed/terminal_dark.svg"
				alt=""
				width="14"
				height="14"
				class="h-3.5 w-3.5 shrink-0"
				aria-hidden="true"
			/>
			<span>lumisxh.github.io — zsh</span>
		</div>
		<button
			type="button"
			onclick={onClose}
			aria-label="Close terminal"
			class="cursor-pointer rounded px-1.5 py-0.5 text-zed-faint transition-colors hover:bg-zed-selected hover:text-zed-text"
		>
			×
		</button>
	</div>

	<div
		onclick={onBodyClick}
		role="presentation"
		class="flex-1 cursor-text overflow-y-auto px-3.5 py-2.5 leading-[1.55]"
	>
		{#each entries as entry (entry.id)}
			<div class="mb-2.5">
				<div class="flex items-center gap-2">
					<span class="text-zed-purple">lumisxh.github.io</span>
					<span class="text-zed-faint">main</span>
					<span class="text-zed-green">&gt;</span>
					<span class="text-zed-text">{entry.command}</span>
				</div>
				{#each entry.output as line, idx (idx)}
					<div class="whitespace-pre text-zed-muted">{line}</div>
				{/each}
				{#if entry.swatches}
					<div class="mt-1.5 flex items-center" aria-hidden="true">
						{#each ['#3f4451', '#e05561', '#8cc265', '#d18f52', '#4aa5f0', '#c162de', '#42b3c2', '#d7dae0'] as color (color)}
							<span
								class="h-3 w-4"
								style={`background-color: ${color}`}
							></span>
						{/each}
					</div>
				{/if}
			</div>
		{/each}

		<form onsubmit={onSubmit} class="flex items-center gap-2">
			<span class="shrink-0 text-zed-purple">lumisxh.github.io</span>
			<span class="shrink-0 text-zed-faint">
				main{modifiedPaths.length > 0 ? ' [!]' : ''}
			</span>
			<span class="shrink-0 text-zed-green">&gt;</span>
			<input
				type="text"
				bind:value={input}
				aria-label="Terminal command input"
				placeholder="help"
				autocomplete="off"
				spellcheck="false"
				class="min-w-0 flex-1 cursor-text bg-transparent text-zed-text placeholder-zed-gutter focus:outline-none"
			/>
		</form>
	</div>
</section>
