import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'https://lumisxh.github.io',
	output: 'static',
	integrations: [svelte()],
	vite: {
		plugins: [tailwindcss()]
	}
});
