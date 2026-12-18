<script lang="ts">
	import {
		compactProjects,
		featuredProjects,
		profileUrl,
		otherProjects
	} from '../data/projects';
	import ProjectFeature from './ProjectFeature.svelte';
	import ProjectRow from './ProjectRow.svelte';

	const compactStart = featuredProjects.length + 1;
	const compactEnd = featuredProjects.length + compactProjects.length;
	const formatIndex = (n: number) => String(n).padStart(2, '0');
</script>

<section
	id="work"
	class="scroll-mt-20 border-t border-line"
	aria-labelledby="work-title"
>
	<div class="wrap py-24 lg:py-32">
		<div class="grid gap-8 lg:grid-cols-12">
			<div class="lg:col-span-4">
				<p class="font-mono text-xs text-faint">01 / Work</p>
				<h2
					id="work-title"
					class="mt-4 text-3xl font-medium tracking-[-0.03em] text-ink sm:text-4xl"
				>
					Projects
				</h2>
			</div>
			<p
				class="max-w-2xl text-base leading-7 text-muted lg:col-span-7 lg:col-start-6"
			>
				Public releases, tools and supporting runtimes.
			</p>
		</div>

		<div class="mt-16 flex flex-col gap-24 lg:gap-32">
			{#each featuredProjects as project, index (project.id)}
				<ProjectFeature
					{project}
					index={index + 1}
					flip={index % 2 === 1}
				/>
			{/each}
		</div>

		<div class="mt-24 border-t border-line pt-12">
			<div class="flex items-baseline justify-between gap-6">
				<h3 class="text-xl font-medium tracking-[-0.02em] text-ink">
					More projects
				</h3>
				<span class="tnum font-mono text-xs text-faint">
					{formatIndex(compactStart)}–{formatIndex(compactEnd)}
				</span>
			</div>

			<div class="mt-4 grid gap-1">
				{#each compactProjects as project, index (project.id)}
					<ProjectRow {project} index={compactStart + index} />
				{/each}
			</div>
		</div>

		<div class="mt-16 border-t border-line pt-12">
			<div class="grid gap-8 lg:grid-cols-12">
				<div class="lg:col-span-4">
					<h3 class="text-xl font-medium tracking-[-0.02em] text-ink">
						Other projects
					</h3>
					<p class="mt-2 max-w-sm text-sm leading-6 text-faint">
						Supporting runtime.
					</p>
				</div>

				<ul
					class="divide-y divide-line border-y border-line lg:col-span-7 lg:col-start-6"
				>
					{#each otherProjects as project (project.href)}
						<li>
							<a
								href={project.href}
								target="_blank"
								rel="noreferrer"
								class="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
							>
								<span
									class="flex items-baseline gap-2 text-sm text-ink"
								>
									{project.name}
								</span>
								<span
									class="max-w-md text-sm leading-6 text-faint sm:text-right"
								>
									{project.note}
								</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		</div>

		<div class="mt-16">
			<a
				href={profileUrl}
				target="_blank"
				rel="noreferrer"
				class="group inline-flex items-center gap-2 text-sm text-ink transition-colors duration-150 hover:text-accent"
			>
				Everything else on GitHub
				<span
					class="text-faint transition-colors duration-150 group-hover:text-accent"
					aria-hidden="true"
				>
					↗
				</span>
			</a>
		</div>
	</div>
</section>
