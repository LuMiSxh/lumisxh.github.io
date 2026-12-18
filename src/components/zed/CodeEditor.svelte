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

	let tokenizedLines = $derived(
		currentLines.map((line, i) => ({
			number: i + 1,
			indent: Math.floor((line.length - line.trimStart().length) / 4),
			diff: lineDiffs[i] ?? null,
			tokens: tokenizeLine(line, language)
		}))
	);

	function syncCursorLine(target: HTMLTextAreaElement) {
		const before = target.value.slice(0, target.selectionStart);
		const line = before.split('\n').length;
		onSelectLine(line);
	}

	function onTextareaInput(event: Event) {
		const target = event.currentTarget as HTMLTextAreaElement;
		onChange(target.value);
		syncCursorLine(target);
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
				syncCursorLine(target);
			});
		}
	}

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
								'relative whitespace-pre',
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
							{#if row.tokens.length === 0}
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
												TOKEN_CLASS[token.kind],
												modifierHeld
													? 'cursor-pointer hover:text-zed-accent hover:underline hover:decoration-zed-accent hover:underline-offset-2'
													: ''
											]}
										>
											{token.text}
										</span>
									{:else}
										<span class={TOKEN_CLASS[token.kind]}>
											{token.text}
										</span>
									{/if}
								{/each}
							{/if}
						</div>
					{/each}
				</div>

				<textarea
					{value}
					oninput={onTextareaInput}
					onkeydown={onTextareaKeydown}
					onclick={(e) => syncCursorLine(e.currentTarget)}
					onkeyup={(e) => syncCursorLine(e.currentTarget)}
					aria-label={`Edit ${path}`}
					spellcheck="false"
					autocapitalize="off"
					autocomplete="off"
					wrap="off"
					class={[
						'zed-editor-font absolute inset-0 h-full w-full resize-none overflow-hidden bg-transparent pr-8 text-transparent caret-zed-cursor focus:outline-none',
						modifierHeld ? 'pointer-events-none' : 'cursor-text'
					]}></textarea>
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
