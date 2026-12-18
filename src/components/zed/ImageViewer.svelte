<script lang="ts">
	import type { WorkspaceFile } from '../../data/workspace';

	interface Props {
		file: WorkspaceFile;
	}

	let { file }: Props = $props();
	let zoom = $state<'fit' | number>('fit');

	function zoomIn() {
		zoom = zoom === 'fit' ? 125 : Math.min(200, zoom + 25);
	}

	function zoomOut() {
		zoom = zoom === 'fit' ? 75 : Math.max(50, zoom - 25);
	}
</script>

<div class="flex h-full w-full flex-col bg-zed-bg">
	<div
		class="flex h-7 shrink-0 items-center justify-between border-b border-zed-border bg-zed-bg px-3.5 font-mono text-[11.5px] text-zed-faint"
	>
		<span class="truncate text-zed-text-soft">{file.path}</span>
		<div class="flex shrink-0 items-center gap-1.5">
			<button
				type="button"
				onclick={zoomOut}
				aria-label="Zoom out"
				class="cursor-pointer rounded px-1 text-zed-muted hover:bg-zed-selected hover:text-zed-text-bright"
			>
				−
			</button>
			<button
				type="button"
				onclick={() => (zoom = 'fit')}
				class="tnum cursor-pointer rounded px-1 text-[11px] text-zed-text-soft hover:bg-zed-selected hover:text-zed-text-bright"
			>
				{zoom === 'fit' ? '100%' : `${zoom}%`}
			</button>
			<button
				type="button"
				onclick={zoomIn}
				aria-label="Zoom in"
				class="cursor-pointer rounded px-1 text-zed-muted hover:bg-zed-selected hover:text-zed-text-bright"
			>
				+
			</button>
			<button
				type="button"
				onclick={() => (zoom = 'fit')}
				title="Fit to viewport"
				aria-label="Fit to viewport"
				class="cursor-pointer rounded px-1 text-[11px] text-zed-faint hover:bg-zed-selected hover:text-zed-text-bright"
			>
				⤢
			</button>
		</div>
	</div>

	<div class="flex flex-1 items-center justify-center overflow-auto p-8">
		{#if file.imageSrc}
			<img
				src={file.imageSrc}
				alt={file.imageAlt ?? file.name}
				width={file.imageWidth}
				height={file.imageHeight}
				style={zoom === 'fit'
					? undefined
					: `width: ${zoom}%; max-width: none;`}
				class={zoom === 'fit'
					? 'max-h-full max-w-full object-contain'
					: ''}
			/>
		{/if}
	</div>
</div>
