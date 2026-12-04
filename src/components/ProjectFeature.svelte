<script lang="ts">
	import type { FeaturedProject } from '../data/projects';

	interface Props {
		project: FeaturedProject;
		index: number;
		flip?: boolean;
	}

	let { project, index, flip = false }: Props = $props();
	let number = $derived(String(index).padStart(2, '0'));
</script>

<article
	class="grid items-center gap-10 lg:grid-cols-12 lg:gap-12"
	data-project-accent={project.accent}
	style={`--project-accent: ${project.accent}`}
>
	<figure class={`lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}>
		<div class="window project-window">
			<img
				src={project.image.src}
				alt={project.image.alt}
				width={project.image.width}
				height={project.image.height}
				loading="lazy"
				decoding="async"
				class="aspect-[16/10] w-full object-cover object-left-top"
			/>
		</div>
		<figcaption
			class="mt-3 flex items-start gap-2 text-xs leading-5 text-faint"
		>
			<span
				class="project-rule mt-[7px] h-px w-4 shrink-0"
				aria-hidden="true"
			></span>
			<span>{project.image.caption}</span>
		</figcaption>
	</figure>

	<div class={`lg:col-span-5 ${flip ? 'lg:order-1' : ''}`}>
		<div class="flex items-baseline gap-3 font-mono text-xs text-faint">
			<span class="tnum project-index">{number}</span>
			<span class="h-px w-6 bg-line" aria-hidden="true"></span>
			<span>{project.status}</span>
		</div>

		<h3
			class="mt-4 text-3xl font-medium tracking-[-0.025em] text-ink sm:text-4xl"
		>
			{project.name}
		</h3>
		<p class="mt-4 text-base leading-7 text-muted">{project.summary}</p>
		{#if project.detail}
			<p class="mt-3 text-sm leading-6 text-faint">{project.detail}</p>
		{/if}

		{#if project.story}
			<div class="project-why mt-5 border-l pl-4">
				<p class="font-mono text-[11px] leading-5 text-faint">Why</p>
				<p class="mt-1 text-sm leading-6 text-muted">{project.story}</p>
			</div>
		{/if}

		<p class="mt-5 font-mono text-xs leading-5 text-faint">
			{project.stack.join(' · ')}
		</p>

		<div class="mt-6 flex flex-wrap gap-x-6 gap-y-2">
			{#each project.links as link}
				<a
					href={link.href}
					target="_blank"
					rel="noreferrer"
					class="group inline-flex items-center gap-1.5 text-sm text-ink transition-colors duration-150 hover:text-[var(--project-accent)]"
				>
					{link.label}
					<span
						class="text-faint transition-colors duration-150 group-hover:text-[var(--project-accent)]"
						aria-hidden="true"
					>
						↗
					</span>
				</a>
			{/each}
		</div>
	</div>
</article>
