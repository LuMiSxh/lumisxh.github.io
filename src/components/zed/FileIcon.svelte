<script lang="ts">
	import type { FileLanguage } from '../../data/workspace';

	interface Props {
		language?: FileLanguage;
		folder?: 'closed' | 'open';
		preview?: boolean;
	}

	let { language, folder, preview = false }: Props = $props();

	const ICON_SRC: Partial<Record<FileLanguage, string>> = {
		Markdown: '/icons/zed/book_dark.svg',
		Rust: '/icons/zed/rust_dark.svg',
		Python: '/icons/zed/python_dark.svg',
		Swift: '/icons/zed/swift_dark.svg',
		TOML: '/icons/zed/toml_dark.svg'
	};
</script>

{#if folder === 'open'}
	<svg
		viewBox="0 0 16 16"
		class="h-4 w-4 shrink-0 text-zed-muted"
		fill="none"
		stroke="currentColor"
		stroke-width="1.25"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path
			d="M1.75 4.25A1.25 1.25 0 0 1 3 3h2.8l1.35 1.5H13a1.25 1.25 0 0 1 1.25 1.25v.75H3.1l-1.35 5.25v-7.5Z"
		/>
		<path d="M2.25 12.75 3.6 6.5h10.9l-1.35 6.25H2.25Z" />
	</svg>
{:else if folder === 'closed'}
	<svg
		viewBox="0 0 16 16"
		class="h-4 w-4 shrink-0 text-zed-muted"
		fill="none"
		stroke="currentColor"
		stroke-width="1.25"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path
			d="M2 4.25A1.25 1.25 0 0 1 3.25 3h2.7l1.3 1.5h5.5A1.25 1.25 0 0 1 14 5.75v6A1.25 1.25 0 0 1 12.75 13h-9.5A1.25 1.25 0 0 1 2 11.75v-7.5Z"
		/>
	</svg>
{:else if preview}
	<svg
		viewBox="0 0 16 16"
		class="h-4 w-4 shrink-0 text-zed-muted"
		fill="none"
		stroke="currentColor"
		stroke-width="1.25"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path
			d="M2.25 3.25h4.25a1.5 1.5 0 0 1 1.5 1.5v8a1.25 1.25 0 0 0-1.25-1.25H2.25v-8.25Z"
		/>
		<path
			d="M13.75 3.25H9.5a1.5 1.5 0 0 0-1.5 1.5v8a1.25 1.25 0 0 1 1.25-1.25h4.5v-8.25Z"
		/>
	</svg>
{:else if language === 'Image'}
	<svg
		viewBox="0 0 16 16"
		class="h-[15px] w-[15px] shrink-0 text-zed-faint"
		fill="none"
		stroke="currentColor"
		stroke-width="1.25"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<rect x="2" y="2.5" width="12" height="11" rx="1.5" />
		<circle cx="5.5" cy="6" r="1" fill="currentColor" stroke="none" />
		<path d="m2.5 11.5 3-3 2.25 2.25 2.5-2.75 3.25 3.5" />
	</svg>
{:else if language && ICON_SRC[language]}
	<img
		src={ICON_SRC[language]}
		alt=""
		width="15"
		height="15"
		class="h-[15px] w-[15px] shrink-0"
		aria-hidden="true"
	/>
{/if}
