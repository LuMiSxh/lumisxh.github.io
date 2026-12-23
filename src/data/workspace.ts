export type FileLanguage =
	'Markdown' | 'Rust' | 'Python' | 'Swift' | 'TOML' | 'Image';

export type TokenKind =
	| 'plain'
	| 'kw'
	| 'ty'
	| 'fn'
	| 'str'
	| 'num'
	| 'cm'
	| 'op'
	| 'attr'
	| 'heading';

export const TOKEN_CLASS: Readonly<Record<TokenKind, string>> = {
	plain: 'text-zed-text',
	kw: 'text-zed-purple',
	ty: 'text-zed-yellow',
	fn: 'text-zed-accent',
	str: 'text-zed-green',
	num: 'text-zed-modified',
	cm: 'italic text-zed-faint',
	op: 'text-zed-muted',
	attr: 'text-zed-red',
	heading: 'font-semibold text-zed-accent'
};

export interface CodeToken {
	readonly kind: TokenKind;
	readonly text: string;
	readonly href?: string;
}

export type InlineSegment =
	| { readonly type: 'text'; readonly text: string }
	| { readonly type: 'strong'; readonly text: string }
	| { readonly type: 'code'; readonly text: string }
	| {
			readonly type: 'link';
			readonly label: string;
			readonly href: string;
			readonly internalPath?: string;
	  };

export type MarkdownBlock =
	| {
			readonly type: 'heading';
			readonly level: 1 | 2 | 3;
			readonly id: string;
			readonly text: string;
	  }
	| { readonly type: 'paragraph'; readonly inlines: readonly InlineSegment[] }
	| {
			readonly type: 'list';
			readonly items: readonly (readonly InlineSegment[])[];
	  }
	| {
			readonly type: 'table';
			readonly headers: readonly (readonly InlineSegment[])[];
			readonly rows: readonly (readonly (readonly InlineSegment[])[])[];
	  }
	| { readonly type: 'image'; readonly alt: string; readonly src: string }
	| {
			readonly type: 'code';
			readonly language: FileLanguage | null;
			readonly lines: readonly string[];
	  };

export interface WorkspaceFile {
	readonly path: string;
	readonly name: string;
	readonly segments: readonly string[];
	readonly language: FileLanguage;
	readonly raw: string;
	readonly lines: readonly string[];
	readonly sourceUrl?: string;
	readonly imageSrc?: string;
	readonly imageAlt?: string;
	readonly imageWidth?: number;
	readonly imageHeight?: number;
	readonly markdownBlocks?: readonly MarkdownBlock[];
	readonly headings?: readonly {
		readonly id: string;
		readonly text: string;
		readonly level: number;
	}[];
}

export interface TreeFolder {
	readonly kind: 'folder';
	readonly name: string;
	readonly path: string;
	readonly children: readonly TreeNode[];
}

export interface TreeFile {
	readonly kind: 'file';
	readonly name: string;
	readonly path: string;
	readonly language: FileLanguage;
}

export type TreeNode = TreeFolder | TreeFile;

const RAW_FILES = import.meta.glob<string>('../workspace/**/*', {
	query: '?raw',
	import: 'default',
	eager: true
});

function detectLanguage(path: string): FileLanguage {
	if (path.endsWith('.rs')) return 'Rust';
	if (path.endsWith('.py')) return 'Python';
	if (path.endsWith('.swift')) return 'Swift';
	if (path.endsWith('.toml')) return 'TOML';
	return 'Markdown';
}

const FENCE_LANGUAGES: Readonly<Record<string, FileLanguage>> = {
	rs: 'Rust',
	rust: 'Rust',
	py: 'Python',
	python: 'Python',
	swift: 'Swift',
	toml: 'TOML'
};

function fenceLanguage(info: string): FileLanguage | null {
	return FENCE_LANGUAGES[info.toLowerCase()] ?? null;
}

function slugify(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

function resolveLinkPath(dir: string, href: string): string | undefined {
	if (/^(?:[a-z][a-z0-9+.-]*:|[/#])/i.test(href)) return undefined;
	const resolved: string[] = dir ? dir.split('/') : [];
	for (const part of href.split('/')) {
		if (part === '..') resolved.pop();
		else if (part !== '.' && part !== '') resolved.push(part);
	}
	const path = resolved.join('/');
	return workspaceKnownPaths.has(path) ? path : undefined;
}

function parseInlines(input: string, dir: string): InlineSegment[] {
	const segments: InlineSegment[] = [];
	const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
	let lastIndex = 0;

	for (const match of input.matchAll(pattern)) {
		const idx = match.index ?? 0;
		if (idx > lastIndex) {
			segments.push({ type: 'text', text: input.slice(lastIndex, idx) });
		}
		const token = match[0];
		if (token.startsWith('**') && token.endsWith('**')) {
			segments.push({ type: 'strong', text: token.slice(2, -2) });
		} else if (token.startsWith('`') && token.endsWith('`')) {
			segments.push({ type: 'code', text: token.slice(1, -1) });
		} else {
			const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
			if (linkMatch) {
				const [, label, href] = linkMatch;
				segments.push({
					type: 'link',
					label,
					href,
					internalPath: resolveLinkPath(dir, href)
				});
			}
		}
		lastIndex = idx + token.length;
	}

	if (lastIndex < input.length) {
		segments.push({ type: 'text', text: input.slice(lastIndex) });
	}
	return segments;
}

function splitTableRow(line: string): string[] {
	return line
		.trim()
		.replace(/^\|/, '')
		.replace(/\|$/, '')
		.split('|')
		.map((cell) => cell.trim());
}

export function parseMarkdown(
	raw: string,
	path: string
): {
	blocks: MarkdownBlock[];
	headings: { id: string; text: string; level: number }[];
} {
	const dir = path.slice(0, Math.max(0, path.lastIndexOf('/')));
	const lines = raw.replace(/\r\n/g, '\n').split('\n');
	const blocks: MarkdownBlock[] = [];
	const headings: { id: string; text: string; level: number }[] = [];
	let i = 0;

	while (i < lines.length) {
		const line = lines[i].trim();
		if (!line) {
			i += 1;
			continue;
		}

		const fenceMatch = /^```\s*([\w+-]*)\s*$/.exec(line);
		if (fenceMatch) {
			const codeLines: string[] = [];
			i += 1;
			while (i < lines.length && lines[i].trim() !== '```') {
				codeLines.push(lines[i]);
				i += 1;
			}
			i += 1;
			blocks.push({
				type: 'code',
				language: fenceLanguage(fenceMatch[1]),
				lines: codeLines
			});
			continue;
		}

		const headingMatch = /^(#{1,3})\s+(.+)$/.exec(line);
		if (headingMatch) {
			const level = headingMatch[1].length as 1 | 2 | 3;
			const text = headingMatch[2].trim();
			const id = slugify(text);
			headings.push({ id, text, level });
			blocks.push({ type: 'heading', level, id, text });
			i += 1;
			continue;
		}

		const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(line);
		if (imgMatch) {
			blocks.push({ type: 'image', alt: imgMatch[1], src: imgMatch[2] });
			i += 1;
			continue;
		}

		if (
			line.startsWith('|') &&
			i + 1 < lines.length &&
			/^\|[\s:|-]+\|$/.test(lines[i + 1].trim())
		) {
			const headers = splitTableRow(line).map((cell) =>
				parseInlines(cell, dir)
			);
			i += 2;
			const rows: InlineSegment[][][] = [];
			while (i < lines.length && lines[i].trim().startsWith('|')) {
				rows.push(
					splitTableRow(lines[i]).map((cell) =>
						parseInlines(cell, dir)
					)
				);
				i += 1;
			}
			blocks.push({ type: 'table', headers, rows });
			continue;
		}

		if (line.startsWith('- ')) {
			const items: InlineSegment[][] = [];
			while (i < lines.length && lines[i].trim().startsWith('- ')) {
				items.push(parseInlines(lines[i].trim().slice(2), dir));
				i += 1;
			}
			blocks.push({ type: 'list', items });
			continue;
		}

		const paragraphLines: string[] = [line];
		i += 1;
		while (
			i < lines.length &&
			lines[i].trim() !== '' &&
			!lines[i].trim().startsWith('#') &&
			!lines[i].trim().startsWith('- ') &&
			!lines[i].trim().startsWith('|') &&
			!lines[i].trim().startsWith('![') &&
			!lines[i].trim().startsWith('```')
		) {
			paragraphLines.push(lines[i].trim());
			i += 1;
		}
		blocks.push({
			type: 'paragraph',
			inlines: parseInlines(paragraphLines.join(' '), dir)
		});
	}

	return { blocks, headings };
}

function extractSourceUrl(raw: string): string | undefined {
	const firstLine = raw.split('\n', 1)[0] ?? '';
	const match = /^(?:\/\/|#)\s*Source:\s*(https:\/\/\S+)/.exec(
		firstLine.trim()
	);
	return match?.[1];
}

const IMAGE_ASSETS: readonly WorkspaceFile[] = [
	{
		path: 'projects/arknights-client/screenshot.webp',
		name: 'screenshot.webp',
		segments: ['projects', 'arknights-client', 'screenshot.webp'],
		language: 'Image',
		raw: '',
		lines: [],
		imageSrc: '/work/arknights-client.webp',
		imageAlt:
			'The Arknights Client launcher showing artwork of Amiya and Perlica, Ready status and Play button.',
		imageWidth: 1200,
		imageHeight: 665
	},
	{
		path: 'projects/thasia/screenshot.webp',
		name: 'screenshot.webp',
		segments: ['projects', 'thasia', 'screenshot.webp'],
		language: 'Image',
		raw: '',
		lines: [],
		imageSrc: '/work/thasia.webp',
		imageAlt:
			'The Thasia landing screen, with the app title, conversion actions, and character artwork.',
		imageWidth: 1200,
		imageHeight: 663
	},
	{
		path: 'avatar.png',
		name: 'avatar.png',
		segments: ['avatar.png'],
		language: 'Image',
		raw: '',
		lines: [],
		imageSrc: '/brand/avatar.png',
		imageAlt: 'LuMiSxh avatar',
		imageWidth: 192,
		imageHeight: 192
	}
];

const rawEntries = Object.entries(RAW_FILES).map(([key, raw]) => ({
	path: key.replace(/^\.\.\/workspace\//, ''),
	raw: raw.replace(/\r\n/g, '\n').trimEnd()
}));

const workspaceKnownPaths: ReadonlySet<string> = new Set([
	...rawEntries.map((entry) => entry.path),
	...IMAGE_ASSETS.map((asset) => asset.path)
]);

const textFiles: WorkspaceFile[] = rawEntries.map(({ path, raw }) => {
	const segments = path.split('/');
	const name = segments[segments.length - 1];
	const language = detectLanguage(path);
	const lines = raw.split('\n');
	const sourceUrl = extractSourceUrl(raw);

	if (language === 'Markdown') {
		const { blocks, headings } = parseMarkdown(raw, path);
		return {
			path,
			name,
			segments,
			language,
			raw,
			lines,
			sourceUrl,
			markdownBlocks: blocks,
			headings
		};
	}

	return {
		path,
		name,
		segments,
		language,
		raw,
		lines,
		sourceUrl
	};
});

export const workspaceFiles: readonly WorkspaceFile[] = [
	...textFiles,
	...IMAGE_ASSETS
].sort((a, b) => a.path.localeCompare(b.path));

export type LineDiffStatus = 'added' | 'modified' | null;

export function computeLineDiffs(
	originalLines: readonly string[],
	currentLines: readonly string[]
): readonly LineDiffStatus[] {
	return currentLines.map((line, i) => {
		if (i >= originalLines.length) return 'added';
		if (line !== originalLines[i]) return 'modified';
		return null;
	});
}

export const workspaceFileMap: ReadonlyMap<string, WorkspaceFile> = new Map(
	workspaceFiles.map((file) => [file.path, file])
);

export const WORKSPACE_ROOT_NAME = 'lumisxh.github.io';

function buildTree(files: readonly WorkspaceFile[]): TreeFolder {
	interface MutableFolder {
		name: string;
		path: string;
		folders: Map<string, MutableFolder>;
		files: TreeFile[];
	}

	const root: MutableFolder = {
		name: WORKSPACE_ROOT_NAME,
		path: '',
		folders: new Map(),
		files: []
	};

	for (const file of files) {
		let current = root;
		for (let i = 0; i < file.segments.length - 1; i += 1) {
			const seg = file.segments[i];
			const folderPath = file.segments.slice(0, i + 1).join('/');
			let next = current.folders.get(seg);
			if (!next) {
				next = {
					name: seg,
					path: folderPath,
					folders: new Map(),
					files: []
				};
				current.folders.set(seg, next);
			}
			current = next;
		}
		current.files.push({
			kind: 'file',
			name: file.name,
			path: file.path,
			language: file.language
		});
	}

	// A folder whose only child is a folder shows as one `a/b` row keyed by
	// the innermost path, as in Zed's project panel.
	function freeze(folder: MutableFolder): TreeFolder {
		const subFolders = Array.from(folder.folders.values())
			.sort((a, b) => a.name.localeCompare(b.name))
			.map((sub) => {
				const frozen = freeze(sub);
				const [only, ...others] = frozen.children;
				if (only?.kind !== 'folder' || others.length > 0) return frozen;
				return { ...only, name: `${frozen.name}/${only.name}` };
			});

		const sortedFiles = [...folder.files].sort((a, b) =>
			a.name.localeCompare(b.name)
		);
		return {
			kind: 'folder',
			name: folder.name,
			path: folder.path,
			children: [...subFolders, ...sortedFiles]
		};
	}

	return freeze(root);
}

export const workspaceTree: TreeFolder = buildTree(workspaceFiles);

export function listDirectory(dir: string): readonly string[] {
	const prefix = dir ? `${dir}/` : '';
	const entries = new Set<string>();
	for (const file of workspaceFiles) {
		if (!file.path.startsWith(prefix)) continue;
		const rest = file.path.slice(prefix.length);
		const slash = rest.indexOf('/');
		entries.add(slash === -1 ? rest : rest.slice(0, slash + 1));
	}
	return [...entries].sort(
		(a, b) =>
			Number(b.endsWith('/')) - Number(a.endsWith('/')) ||
			a.localeCompare(b)
	);
}

const KEYWORDS: Record<
	Exclude<FileLanguage, 'Markdown' | 'TOML' | 'Image'>,
	ReadonlySet<string>
> = {
	Rust: new Set([
		'pub',
		'crate',
		'fn',
		'let',
		'mut',
		'if',
		'else',
		'for',
		'in',
		'match',
		'return',
		'use',
		'struct',
		'enum',
		'impl',
		'const',
		'true',
		'false'
	]),
	Python: new Set([
		'def',
		'return',
		'if',
		'else',
		'elif',
		'for',
		'in',
		'and',
		'or',
		'not',
		'is',
		'None',
		'True',
		'False',
		'from',
		'import'
	]),
	Swift: new Set([
		'import',
		'package',
		'private',
		'public',
		'enum',
		'struct',
		'static',
		'func',
		'let',
		'var',
		'guard',
		'else',
		'return',
		'try',
		'async',
		'throws',
		'nil'
	])
};

const URL_PATTERN = /https?:\/\/[^\s"'`<>)\]]+/g;

function splitTokenUrls(tokens: CodeToken[]): CodeToken[] {
	const result: CodeToken[] = [];
	for (const token of tokens) {
		if (
			!token.text.includes('http://') &&
			!token.text.includes('https://')
		) {
			result.push(token);
			continue;
		}
		let last = 0;
		for (const match of token.text.matchAll(URL_PATTERN)) {
			const idx = match.index ?? 0;
			if (idx > last) {
				result.push({
					kind: token.kind,
					text: token.text.slice(last, idx)
				});
			}
			const url = match[0];
			result.push({ kind: token.kind, text: url, href: url });
			last = idx + url.length;
		}
		if (last < token.text.length) {
			result.push({ kind: token.kind, text: token.text.slice(last) });
		}
	}
	return result;
}

export function tokenizeLine(
	line: string,
	language: FileLanguage
): CodeToken[] {
	return splitTokenUrls(tokenizeLineRaw(line, language));
}

function tokenizeLineRaw(line: string, language: FileLanguage): CodeToken[] {
	if (language === 'Image') return [];
	const trimmed = line.trimStart();

	if (language === 'Markdown') {
		if (trimmed.startsWith('#')) {
			return [{ kind: 'heading', text: line }];
		}
		return [{ kind: 'plain', text: line }];
	}

	if (language === 'TOML') {
		if (trimmed.startsWith('#')) return [{ kind: 'cm', text: line }];
		if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
			const leading = line.slice(0, line.length - trimmed.length);
			return [
				...(leading ? [{ kind: 'plain' as const, text: leading }] : []),
				{ kind: 'op', text: '[' },
				{ kind: 'attr', text: trimmed.slice(1, -1) },
				{ kind: 'op', text: ']' }
			];
		}
		const eq = line.indexOf('=');
		if (eq !== -1) {
			const key = line.slice(0, eq);
			const rest = line.slice(eq + 1);
			return [
				{ kind: 'attr', text: key },
				{ kind: 'op', text: '=' },
				...tokenizeCodeValues(rest, new Set())
			];
		}
		return tokenizeCodeValues(line, new Set());
	}

	if (
		((language === 'Rust' || language === 'Swift') &&
			trimmed.startsWith('//')) ||
		(language === 'Python' &&
			(trimmed.startsWith('#') ||
				(trimmed.startsWith('"""') && trimmed.endsWith('"""'))))
	) {
		return [{ kind: 'cm', text: line }];
	}

	if (
		(language === 'Rust' && trimmed.startsWith('#[')) ||
		(language === 'Swift' && trimmed.startsWith('@'))
	) {
		return [{ kind: 'attr', text: line }];
	}

	return tokenizeCodeValues(line, KEYWORDS[language]);
}

function tokenizeCodeValues(
	line: string,
	keywords: ReadonlySet<string>
): CodeToken[] {
	const tokens: CodeToken[] = [];
	let i = 0;

	while (i < line.length) {
		const ch = line[i];

		if (ch === '"') {
			let end = i + 1;
			while (end < line.length) {
				if (line[end] === '\\') {
					end += 2;
				} else if (line[end] === '"') {
					end += 1;
					break;
				} else {
					end += 1;
				}
			}
			tokens.push({ kind: 'str', text: line.slice(i, end) });
			i = end;
			continue;
		}

		if (/[0-9]/.test(ch)) {
			let end = i + 1;
			while (end < line.length && /[0-9_.]/.test(line[end])) end += 1;
			tokens.push({ kind: 'num', text: line.slice(i, end) });
			i = end;
			continue;
		}

		if (/[A-Za-z_]/.test(ch)) {
			let end = i + 1;
			while (end < line.length && /[A-Za-z0-9_]/.test(line[end]))
				end += 1;
			const word = line.slice(i, end);
			const next = line[end];
			let kind: TokenKind = 'plain';

			if (keywords.has(word)) {
				kind = 'kw';
			} else if (
				/^[A-Z][A-Za-z0-9]*$/.test(word) ||
				[
					'u8',
					'u32',
					'u64',
					'usize',
					'f64',
					'bool',
					'str',
					'int',
					'dict',
					'tuple'
				].includes(word)
			) {
				kind = 'ty';
			} else if (next === '(' || next === '!') {
				kind = 'fn';
			}

			tokens.push({ kind, text: word });
			i = end;
			continue;
		}

		let end = i + 1;
		while (end < line.length && !/[A-Za-z0-9_"]/.test(line[end])) end += 1;
		const chunk = line.slice(i, end);
		tokens.push({
			kind: /^\s+$/.test(chunk) ? 'plain' : 'op',
			text: chunk
		});
		i = end;
	}

	return tokens;
}
