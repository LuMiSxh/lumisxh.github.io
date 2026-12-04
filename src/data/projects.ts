interface ProjectLink {
	readonly label: string;
	readonly href: string;
}

interface ProjectBase {
	readonly id: string;
	readonly name: string;
	readonly summary: string;
	readonly detail?: string;
	readonly story?: string;
	readonly stack: readonly string[];
	readonly status: string;
	readonly links: readonly ProjectLink[];
}

export interface FeaturedProject extends ProjectBase {
	readonly kind: 'featured';
	readonly accent: string;
	readonly image: {
		readonly src: string;
		readonly alt: string;
		readonly caption: string;
		readonly width: number;
		readonly height: number;
	};
}

export interface CompactProject extends ProjectBase {
	readonly kind: 'compact';
}

interface OtherProject {
	readonly name: string;
	readonly note: string;
	readonly href: string;
}

export const profileUrl = 'https://github.com/LuMiSxh';

export const featuredProjects: readonly FeaturedProject[] = [
	{
		kind: 'featured',
		id: 'arknights-client',
		name: 'Arknights Client',
		accent: '#9cc7d9',
		summary: 'A native macOS launcher for the global PC client.',
		detail: 'Runs the official Windows build through a pinned Wine and DXMT runtime, so the game stays on Apple silicon without a VM. Free and unofficial.',
		story: 'I like playing the game on iPad, but I thought a mouse would be better. I would have used PlayCover if the native PC client had not launched two weeks earlier. If I were not such a cheapskate, I would have just bought CrossOver. I changed my mind and built the launcher instead.',
		stack: ['macOS', 'Swift', 'Wine', 'DXMT'],
		status: 'Actively maintained',
		links: [
			{
				label: 'Project site',
				href: 'https://lumisxh.github.io/Arknights-MacOS-Client/'
			},
			{
				label: 'Source',
				href: 'https://github.com/LuMiSxh/Arknights-MacOS-Client'
			}
		],
		image: {
			src: '/work/arknights-client.webp',
			alt: 'The Arknights Client launcher showing the game artwork, Ready status and Play button.',
			caption:
				'Arknights Client launcher. Artwork © Hypergryph / Yostar.',
			width: 1200,
			height: 709
		}
	},
	{
		kind: 'featured',
		id: 'thasia',
		name: 'Thasia',
		accent: '#e0b15a',
		summary:
			'A local-first manga converter that turns folders of images into clean CBZ or EPUB files.',
		detail: 'Rust handles the processing; Tauri keeps the UI native. It handles volume sizing, partitioning and image conversion. A full Rust UI overhaul is planned, with no date yet.',
		story: 'My manga downloader saved chapters as image folders, and my storage was getting full. I looked for a better format, found CBZ, and could not find a converter with partitioning, volume sizing and the other options I wanted. So I built one.',
		stack: ['macOS', 'Windows', 'Linux', 'Rust', 'Tauri'],
		status: 'Done for now',
		links: [
			{
				label: 'Releases',
				href: 'https://github.com/LuMiSxh/Thasia/releases/latest'
			},
			{
				label: 'Source',
				href: 'https://github.com/LuMiSxh/Thasia'
			}
		],
		image: {
			src: '/work/thasia.webp',
			alt: 'The Thasia landing screen, with the app title, conversion actions, and character artwork.',
			caption: 'Thasia landing screen.',
			width: 1200,
			height: 787
		}
	},
	{
		kind: 'featured',
		id: 'protogrid',
		name: 'Protogrid',
		accent: '#b9c46f',
		summary:
			'A native factory designer for Arknights: Endfield with a tick-level simulator and live co-design over MCP.',
		detail: 'Built in Rust on Rune. Lay out facilities, belts and pipes, then simulate the factory tick by tick. An agent can edit the same session over MCP.',
		story: 'Protogrid started as an earlier attempt to auto-build factories that never matched hand-built layouts. I saw gameheads.gg, did not like its controls, and reused the rules and parts I already had.',
		stack: ['macOS', 'Windows', 'Linux', 'Rust', 'Rune'],
		status: 'Early build',
		links: [
			{
				label: 'Releases',
				href: 'https://github.com/LuMiSxh/protogrid/releases/latest'
			},
			{
				label: 'Source',
				href: 'https://github.com/LuMiSxh/protogrid'
			}
		],
		image: {
			src: '/work/protogrid.webp',
			alt: 'Protogrid factory canvas, with a production planner on the left and a simulated layout on the grid.',
			caption: 'Protogrid factory canvas.',
			width: 1200,
			height: 777
		}
	}
];

export const compactProjects: readonly CompactProject[] = [
	{
		kind: 'compact',
		id: 'kaigai',
		name: 'Kaigai',
		summary:
			'On-device live English subtitles for Japanese streams. VAD and Whisper run locally; nothing is sent to a server.',
		stack: ['macOS', 'Rust', 'Whisper'],
		status: 'Experimental',
		links: [
			{
				label: 'Source',
				href: 'https://github.com/LuMiSxh/Kaigai'
			}
		]
	},
	{
		kind: 'compact',
		id: 'typos',
		name: 'typos',
		summary:
			'A self-contained Markdown and Typst to branded PDF converter. Profiles, fonts and templates live in one binary.',
		stack: ['macOS', 'Linux', 'Windows', 'Rust'],
		status: 'Stable',
		links: [
			{
				label: 'Source',
				href: 'https://github.com/LuMiSxh/typos'
			}
		]
	}
];

export const otherProjects: readonly OtherProject[] = [
	{
		name: 'Arknights Runtime',
		note: 'The reproducible, patch-gated WineCX and DXMT runtime behind the client.',
		href: 'https://github.com/LuMiSxh/Arknights-MacOS-Runtime'
	},
	{
		name: 'MochiMatch',
		note: 'Private anime, manga and light novel recommendations with AniList and Qdrant.',
		href: 'https://github.com/LuMiSxh/MochiMatch'
	}
];
