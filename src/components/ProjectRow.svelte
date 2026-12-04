<script lang="ts">
	import type { CompactProject } from '../data/projects';

	interface Props {
		project: CompactProject;
		index: number;
	}

	let { project, index }: Props = $props();
	let number = $derived(String(index).padStart(2, '0'));
	let link = $derived(project.links[0]);
</script>

{#if link}
	<a
		href={link.href}
		target="_blank"
		rel="noreferrer"
		class="group grid grid-cols-[2rem_1fr_auto] items-start gap-x-4 gap-y-2 rounded-row border border-transparent px-4 py-5 transition-colors duration-150 hover:border-line hover:bg-surface sm:px-5"
	>
		<span class="tnum pt-0.5 font-mono text-xs text-faint">{number}</span>

		<span class="min-w-0">
			<span class="block text-lg font-medium tracking-[-0.02em] text-ink">
				{project.name}
			</span>
			<span class="mt-1 block max-w-2xl text-sm leading-6 text-muted">
				{project.summary}
			</span>
			<span class="mt-3 block font-mono text-[11px] leading-5 text-faint">
				{project.status} · {project.stack.join(' · ')}
			</span>
		</span>

		<span
			class="pt-0.5 text-sm text-faint transition-colors duration-150 group-hover:text-accent"
			aria-hidden="true"
		>
			↗
		</span>
	</a>
{/if}
