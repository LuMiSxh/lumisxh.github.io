<script lang="ts">
	import {
		computeLineDiffs,
		tokenizeLine,
		TOKEN_CLASS,
		type FileLanguage,
		type TokenKind
	} from '../../data/workspace';

	interface Props {
		path: string;
		language: FileLanguage;
		originalText: string;
		value: string;
		activeLine: number;
		modifierHeld: boolean;
		onChange: (nextValue: string) => void;
		onSelectLine: (line: number) => void;
	}

	let {
		path,
		language,
		originalText,
		value,
		activeLine,
		modifierHeld,
		onChange,
		onSelectLine
	}: Props = $props();

	const TOKEN_HEX: Record<TokenKind, string> = {
		plain: '#8f96a3',
		kw: '#d55fde',
		ty: '#e5c07b',
		fn: '#61afef',
		str: '#89ca78',
		num: '#d19a66',
		cm: '#5c6370',
		op: '#6b717d',
		attr: '#ef596f',
		heading: '#61afef'
	};

	let originalLines = $derived(originalText.split('\n'));
	let currentLines = $derived(value.split('\n'));
	let lineDiffs = $derived(computeLineDiffs(originalLines, currentLines));

	interface SelectionRect {
		readonly line: number;
		readonly start: number;
		readonly end: number;
	}

	let textareaEl = $state<HTMLTextAreaElement | null>(null);
	let caretFocused = $state(false);
	let caretHasSelection = $state(false);
	let caretLine = $state(0);
	let caretColumn = $state(0);
	let selectionRects = $state<SelectionRect[]>([]);

	let tokenizedLines = $derived(
		currentLines.map((line, i) => ({
			number: i + 1,
			indent: Math.floor((line.length - line.trimStart().length) / 4),
			diff: lineDiffs[i] ?? null,
			isEmpty: line.length === 0,
			tokens: tokenizeLine(line, language)
		}))
	);

	function syncCursorLine(target: HTMLTextAreaElement) {
		const before = target.value.slice(0, target.selectionStart);
		const line = before.split('\n').length;
		onSelectLine(line);
	}

	function columnAt(line: string, index: number): number {
		let column = 0;
		for (let i = 0; i < index && i < line.length; i += 1) {
			column += line[i] === '\t' ? 4 - (column % 4) : 1;
		}
		return column;
	}

	function selectionRectsFor(
		text: string,
		start: number,
		end: number
	): SelectionRect[] {
		if (end <= start) return [];
		const rects: SelectionRect[] = [];
		const lines = text.split('\n');
		let offset = 0;
		for (let i = 0; i < lines.length && offset < end; i += 1) {
			const line = lines[i] ?? '';
			const lineStart = offset;
			const lineEnd = offset + line.length;
			const from = Math.max(start, lineStart);
			const to = Math.min(end, lineEnd);
			if (to > from) {
				const startColumn = columnAt(line, from - lineStart);
				const endColumn = columnAt(line, to - lineStart);
				if (endColumn > startColumn) {
					rects.push({
						line: i,
						start: startColumn,
						end: endColumn
					});
				}
			}
			offset = lineEnd + 1;
		}
		return rects;
	}

	function updateCaret(target: HTMLTextAreaElement) {
		const isFocused = document.activeElement === target;
		caretFocused = isFocused;
		caretHasSelection = target.selectionStart !== target.selectionEnd;
		selectionRects = caretHasSelection
			? selectionRectsFor(
					target.value,
					target.selectionStart,
					target.selectionEnd
				)
			: [];
		if (!isFocused || caretHasSelection) return;

		const before = target.value.slice(0, target.selectionStart);
		const lineStart = before.lastIndexOf('\n') + 1;
		const lineText = before.slice(lineStart);
		caretLine = before.split('\n').length - 1;
		caretColumn = columnAt(lineText, lineText.length);
	}

	function selectCaret(target: HTMLTextAreaElement) {
		syncCursorLine(target);
		updateCaret(target);
	}

	function onTextareaInput(event: Event) {
		const target = event.currentTarget as HTMLTextAreaElement;
		onChange(target.value);
		selectCaret(target);
	}

	function onTextareaKeydown(event: KeyboardEvent) {
		if (event.key === 'Tab') {
			event.preventDefault();
			const target = event.currentTarget as HTMLTextAreaElement;
			const start = target.selectionStart;
			const end = target.selectionEnd;
			const next = `${target.value.slice(0, start)}    ${target.value.slice(end)}`;
			onChange(next);
			queueMicrotask(() => {
				target.selectionStart = target.selectionEnd = start + 4;
				selectCaret(target);
			});
		}
	}

	$effect(() => {
		const onSelectionChange = () => {
			if (textareaEl) updateCaret(textareaEl);
		};
		document.addEventListener('selectionchange', onSelectionChange);
		return () =>
			document.removeEventListener('selectionchange', onSelectionChange);
	});

	function onTokenLinkClick(event: MouseEvent, href: string) {
		if (!event.metaKey && !event.ctrlKey) return;
		event.preventDefault();
		event.stopPropagation();
		window.open(href, '_blank', 'noopener,noreferrer');
	}
</script>

<div class="flex min-h-0 flex-1 overflow-hidden bg-zed-bg">
	<div class="min-w-0 flex-1 cursor-text overflow-auto py-3">
		<div class="relative flex min-w-max">
			<!-- Line number & git diff gutter -->
			<div
				class="zed-editor-font w-14 shrink-0 select-none"
				aria-hidden="true"
			>
				{#each tokenizedLines as row (`g-${path}-${row.number}`)}
					{@const isCurrent = row.number === activeLine}
					<div
						class={[
							'relative flex items-center justify-end pr-4',
							isCurrent
								? 'bg-zed-active-line text-zed-muted'
								: 'text-zed-gutter'
						]}
					>
						{#if row.diff === 'added'}
							<span
								class="absolute top-0 bottom-0 left-0 w-[2.5px] bg-zed-git-added"
							></span>
						{:else if row.diff === 'modified'}
							<span
								class="absolute top-0 bottom-0 left-0 w-[2.5px] bg-zed-git-modified"
							></span>
						{/if}
						<span class="tnum">{row.number}</span>
					</div>
				{/each}
			</div>

			<!-- Synchronized syntax-highlighted code + editable textarea overlay -->
			<div class="relative min-w-0 flex-1">
				<div class="zed-editor-font pr-8" aria-hidden={!modifierHeld}>
					{#each tokenizedLines as row (`${path}-${row.number}`)}
						{@const isCurrent = row.number === activeLine}
						<div
							class={[
								'relative',
								isCurrent ? 'bg-zed-active-line' : ''
							]}
						>
							{#if row.indent > 0}
								{#each Array.from( { length: row.indent } ) as _, gIdx (gIdx)}
									<span
										class="pointer-events-none absolute top-0 bottom-0 w-px bg-zed-guide"
										style={`left: ${gIdx * 4}ch`}
										aria-hidden="true"
									></span>
								{/each}
							{/if}
							{#if row.isEmpty}
								&nbsp;
							{:else}
								{#each row.tokens as token, ti (`${row.number}-${ti}`)}
									{#if token.href}
										{@const href = token.href}
										<span
											onclick={(e) =>
												onTokenLinkClick(e, href)}
											role="presentation"
											title={modifierHeld
												? `Open ${href}`
												: undefined}
											class={[
												'whitespace-pre',
												TOKEN_CLASS[token.kind],
												modifierHeld
													? 'cursor-pointer hover:text-zed-accent hover:underline hover:decoration-zed-accent hover:underline-offset-2'
													: ''
											]}
										>
											{token.text}
										</span>
									{:else}
										<span
											class={[
												'whitespace-pre',
												TOKEN_CLASS[token.kind]
											]}
										>
											{token.text}
										</span>
									{/if}
								{/each}
							{/if}
						</div>
					{/each}
				</div>

				{#if caretFocused && selectionRects.length > 0}
					<div
						class="zed-editor-font pointer-events-none absolute inset-0"
						aria-hidden="true"
					>
						{#each selectionRects as rect (`${rect.line}-${rect.start}-${rect.end}`)}
							<div
								class="absolute"
								style={`left: ${rect.start}ch; top: ${rect.line * 21 + 2}px; width: ${rect.end - rect.start}ch; height: 18px; background-color: rgb(103 118 150 / 0.38);`}
							></div>
						{/each}
					</div>
				{/if}

				<textarea
					bind:this={textareaEl}
					{value}
					oninput={onTextareaInput}
					onkeydown={onTextareaKeydown}
					onclick={(e) => selectCaret(e.currentTarget)}
					onkeyup={(e) => selectCaret(e.currentTarget)}
					onfocus={(e) => updateCaret(e.currentTarget)}
					onblur={(e) => updateCaret(e.currentTarget)}
					onselect={(e) => updateCaret(e.currentTarget)}
					aria-label={`Edit ${path}`}
					spellcheck="false"
					autocapitalize="off"
					autocomplete="off"
					wrap="off"
					class={[
						'zed-editor-font zed-editor-input absolute inset-0 h-full w-full resize-none overflow-hidden bg-transparent pr-8 text-transparent caret-transparent focus:outline-none',
						modifierHeld ? 'pointer-events-none' : 'cursor-text'
					]}></textarea>

				{#if caretFocused && !caretHasSelection}
					<div
						aria-hidden="true"
						class="zed-editor-font caret-blink pointer-events-none absolute h-4 w-0.5 bg-zed-cursor"
						style={`left: ${caretColumn}ch; top: ${caretLine * 21 + 2}px;`}
					></div>
				{/if}
			</div>
		</div>
	</div>

	<!-- Zed-style Minimap with git diff markers -->
	<div
		class="hidden w-16 shrink-0 flex-col border-l border-zed-border bg-zed-minimap px-2 py-3 select-none sm:flex"
		aria-hidden="true"
	>
		<div class="flex flex-col gap-[3px]">
			{#each tokenizedLines as row (`mini-${path}-${row.number}`)}
				{@const isCurrent = row.number === activeLine}
				<button
					type="button"
					tabindex="-1"
					onclick={() => onSelectLine(row.number)}
					class={[
						'relative flex h-[3px] w-full cursor-pointer items-center gap-[1px] overflow-hidden rounded-[1px]',
						isCurrent ? 'bg-zed-border-focus' : ''
					]}
				>
					{#each row.tokens as token, ti (`m-${row.number}-${ti}`)}
						{#if token.text.trim().length === 0}
							<span
								style={`width: ${Math.min(token.text.length * 1.5, 16)}px`}
							></span>
						{:else}
							<span
								class="h-[2px] rounded-[0.5px] opacity-80"
								style={`width: ${Math.min(token.text.length * 1.6, 20)}px; background-color: ${TOKEN_HEX[token.kind]}`}
							></span>
						{/if}
					{/each}
					{#if row.diff === 'added'}
						<span
							class="absolute top-0 right-0 bottom-0 w-[2px] bg-zed-git-added"
						></span>
					{:else if row.diff === 'modified'}
						<span
							class="absolute top-0 right-0 bottom-0 w-[2px] bg-zed-git-modified"
						></span>
					{/if}
				</button>
			{/each}
		</div>
	</div>
</div>
