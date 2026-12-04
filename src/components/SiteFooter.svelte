<script lang="ts">
	const year = new Date().getFullYear();
</script>

<footer class="border-t border-line">
	<div
		class="wrap flex flex-col gap-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between"
	>
		<p class="text-faint">
			<span class="font-medium text-ink">
				Lu<span class="text-accent">M</span>iSxh
			</span>
			· © {year}
		</p>

		<div
			class="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-faint"
		>
			<a
				href="https://github.com/LuMiSxh/lumisxh.github.io"
				target="_blank"
				rel="noreferrer"
				class="transition-colors duration-150 hover:text-ink"
			>
				Source
			</a>
			<span>Built with Astro and Svelte</span>
			<span>No analytics</span>
		</div>
	</div>
</footer>
