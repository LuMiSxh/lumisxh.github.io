<script lang="ts">
	import {
		TOKEN_CLASS,
		tokenizeLine,
		type CodeToken,
		type FileLanguage,
		type InlineSegment,
		type MarkdownBlock
	} from '../../data/workspace';

	interface Props {
		path: string;
		blocks: readonly MarkdownBlock[];
		onOpenFile: (path: string) => void;
	}

	let { path, blocks, onOpenFile }: Props = $props();

	function codeTokens(
		line: string,
		language: FileLanguage | null
	): CodeToken[] {
		return language
			? tokenizeLine(line, language)
			: [{ kind: 'plain', text: line }];
	}
</script>

{#snippet renderInlines(segments: readonly InlineSegment[])}
	{#each segments as seg, idx (idx)}
		{#if seg.type === 'text'}
			{seg.text}
		{:else if seg.type === 'strong'}
			<strong class="font-semibold text-zed-text-bright">
				{seg.text}
			</strong>
		{:else if seg.type === 'code'}
			<code class="font-mono text-[0.9em] text-zed-text">
				{seg.text}
			</code>
		{:else if seg.type === 'link'}
			{#if seg.internalPath}
				{@const targetPath = seg.internalPath}
				<button
					type="button"
					onclick={() => onOpenFile(targetPath)}
					class="cursor-pointer text-left text-zed-accent underline-offset-4 hover:underline"
				>
					{seg.label}
				</button>
			{:else}
				<a
					href={seg.href}
					target="_blank"
					rel="noreferrer"
					class="text-zed-accent underline-offset-4 hover:underline"
				>
					{seg.label}
				</a>
			{/if}
		{/if}
	{/each}
{/snippet}

<article
	class="mx-auto max-w-[46rem] px-6 py-7 text-[15px] leading-7 text-zed-muted sm:px-10 sm:py-9"
>
	{#each blocks as block, i (`${path}-${i}`)}
		{#if block.type === 'heading'}
			{#if block.level === 1}
				<h1
					id={block.id}
					class="mb-4 border-b border-zed-border-strong pb-2.5 text-[28px] leading-tight font-semibold tracking-[-0.02em] text-zed-text-bright"
				>
					{block.text}
				</h1>
			{:else if block.level === 2}
				<h2
					id={block.id}
					class="mt-8 mb-3 text-[19px] leading-snug font-semibold tracking-[-0.015em] text-zed-text-bright"
				>
					{block.text}
				</h2>
			{:else}
				<h3
					id={block.id}
					class="mt-6 mb-2 text-[16px] font-semibold text-zed-text-bright"
				>
					{block.text}
				</h3>
			{/if}
		{:else if block.type === 'paragraph'}
			<p class="my-3.5 text-zed-text-soft">
				{@render renderInlines(block.inlines)}
			</p>
		{:else if block.type === 'list'}
			<ul class="my-3.5 list-disc space-y-1.5 pl-6 text-zed-text-soft">
				{#each block.items as item, itemIdx (itemIdx)}
					<li>{@render renderInlines(item)}</li>
				{/each}
			</ul>
		{:else if block.type === 'image'}
			<figure
				class="my-6 overflow-hidden rounded-lg border border-zed-border-strong bg-zed-terminal"
			>
				<img
					src={block.src}
					alt={block.alt}
					width="1200"
					height="750"
					loading="lazy"
					decoding="async"
					class="h-auto w-full"
				/>
				<figcaption
					class="border-t border-zed-border-subtle px-3.5 py-2 font-mono text-xs text-zed-faint"
				>
					{block.alt}
				</figcaption>
			</figure>
		{:else if block.type === 'code'}
			<pre
				class="my-5 overflow-x-auto rounded border border-zed-border-strong bg-zed-terminal px-4 py-3 font-mono text-[13px] leading-[1.6]"><code
					>{#each block.lines as line, lineIdx (lineIdx)}{#each codeTokens(line, block.language) as token, tokenIdx (tokenIdx)}<span
								class={TOKEN_CLASS[token.kind]}
								>{token.text}</span
							>{/each}{#if lineIdx < block.lines.length - 1}{'\n'}{/if}{/each}</code
				></pre>
		{:else if block.type === 'table'}
			<div
				class="my-5 overflow-x-auto rounded border border-zed-border-strong"
			>
				<table class="w-full border-collapse text-left text-[13.5px]">
					<thead class="bg-zed-panel text-zed-text">
						<tr>
							{#each block.headers as header, hIdx (hIdx)}
								<th
									class="border-b border-zed-border-strong px-3.5 py-2 font-semibold"
								>
									{@render renderInlines(header)}
								</th>
							{/each}
						</tr>
					</thead>
					<tbody class="divide-y divide-zed-border-subtle">
						{#each block.rows as row, rIdx (rIdx)}
							<tr class="hover:bg-zed-hover">
								{#each row as cell, cIdx (cIdx)}
									<td class="px-3.5 py-2 text-zed-text-soft">
										{@render renderInlines(cell)}
									</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	{/each}
</article>
