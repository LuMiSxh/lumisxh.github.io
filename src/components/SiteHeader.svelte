<script lang="ts">
	const links = [
		{ label: 'Work', href: '#work' },
		{ label: 'About', href: '#about' },
		{ label: 'Contact', href: '#contact' }
	] as const;

	let open = $state(false);
</script>

<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape') open = false;
	}}
/>

<header class="sticky top-0 z-50 border-b border-line bg-canvas">
	<div class="wrap flex h-16 items-center justify-between gap-6">
		<a
			href="/"
			class="text-[18px] font-semibold tracking-[-0.03em] text-ink"
			aria-label="LuMiSxh home"
		>
			Lu<span class="text-accent">M</span>iSxh
		</a>

		<nav class="hidden items-center gap-8 md:flex" aria-label="Primary">
			{#each links as link}
				<a
					href={link.href}
					class="text-sm text-muted transition-colors duration-150 hover:text-ink"
				>
					{link.label}
				</a>
			{/each}
		</nav>

		<div class="flex items-center gap-3">
			<a
				href="https://github.com/LuMiSxh"
				target="_blank"
				rel="noreferrer"
				class="hidden items-center gap-1.5 text-sm text-muted transition-colors duration-150 hover:text-ink md:inline-flex"
			>
				GitHub
				<span class="text-faint" aria-hidden="true">↗</span>
			</a>

			<button
				type="button"
				class="inline-flex h-10 items-center rounded-lg border border-line px-3 text-sm text-muted transition-colors duration-150 hover:border-faint hover:text-ink md:hidden"
				aria-expanded={open}
				aria-controls="mobile-navigation"
				onclick={() => (open = !open)}
			>
				{open ? 'Close' : 'Menu'}
			</button>
		</div>
	</div>

	{#if open}
		<nav
			id="mobile-navigation"
			class="border-t border-line md:hidden"
			aria-label="Mobile"
		>
			<div class="wrap flex flex-col py-2">
				{#each links as link}
					<a
						href={link.href}
						onclick={() => (open = false)}
						class="flex min-h-11 items-center border-b border-line text-sm text-muted transition-colors duration-150 hover:text-ink"
					>
						{link.label}
					</a>
				{/each}
				<a
					href="https://github.com/LuMiSxh"
					target="_blank"
					rel="noreferrer"
					onclick={() => (open = false)}
					class="flex min-h-11 items-center text-sm text-muted transition-colors duration-150 hover:text-ink"
				>
					GitHub <span class="ml-1.5 text-faint" aria-hidden="true">
						↗
					</span>
				</a>
			</div>
		</nav>
	{/if}
</header>
