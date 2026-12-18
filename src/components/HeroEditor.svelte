<script module lang="ts">
	type Language = 'Rust' | 'Python';
	type TokenKind = 'plain' | 'kw' | 'ty' | 'fn' | 'str' | 'num' | 'cm' | 'op';

	interface Token {
		readonly kind: TokenKind;
		readonly text: string;
	}

	interface EditorTab {
		readonly id: string;
		readonly project: string;
		readonly repo: string;
		readonly tabLabel: string;
		readonly breadcrumbs: readonly string[];
		readonly language: Language;
		readonly startLine: number;
		readonly defaultActiveLine: number;
		readonly caption: string;
		readonly href: string;
		readonly lines: readonly string[];
	}

	const RUST_KEYWORDS = new Set([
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
	]);

	const PYTHON_KEYWORDS = new Set([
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
	]);

	const RUST_TYPES = new Set([
		'u8',
		'u32',
		'usize',
		'f64',
		'bool',
		'str',
		'String',
		'Vec',
		'Option',
		'Some',
		'Result',
		'HashMap',
		'Path',
		'VolumeNaming',
		'VolumePlan',
		'ParsedImage',
		'ResolvedProfile',
		'ResolvedFont',
		'TyposWorld'
	]);

	const PYTHON_TYPES = new Set([
		'str',
		'int',
		'bool',
		'dict',
		'tuple',
		'list',
		'Any',
		'Lock',
		'Patch',
		'PatchFile',
		'WineBuildNewExport'
	]);

	const TOKEN_CLASS: Record<TokenKind, string> = {
		plain: 'text-[#d8dee9]',
		kw: 'text-[#c678dd]',
		ty: 'text-[#e5c07b]',
		fn: 'text-[#61afef]',
		str: 'text-[#98c379]',
		num: 'text-[#d19a66]',
		cm: 'italic text-[#6f7787]',
		op: 'text-[#8f98a8]'
	};

	function tokenizeLine(line: string, language: Language): Token[] {
		const trimmed = line.trimStart();
		if (
			(language === 'Rust' && trimmed.startsWith('//')) ||
			(language === 'Python' &&
				(trimmed.startsWith('#') ||
					(trimmed.startsWith('"""') && trimmed.endsWith('"""'))))
		) {
			return [{ kind: 'cm', text: line }];
		}

		const keywords = language === 'Rust' ? RUST_KEYWORDS : PYTHON_KEYWORDS;
		const types = language === 'Rust' ? RUST_TYPES : PYTHON_TYPES;
		const tokens: Token[] = [];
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
				while (end < line.length && /[A-Za-z0-9_]/.test(line[end])) {
					end += 1;
				}
				const word = line.slice(i, end);
				const next = line[end];
				let kind: TokenKind = 'plain';

				if (keywords.has(word)) {
					kind = 'kw';
				} else if (
					types.has(word) ||
					/^[A-Z][A-Za-z0-9]*$/.test(word)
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
			while (end < line.length && !/[A-Za-z0-9_"]/.test(line[end])) {
				end += 1;
			}
			const chunk = line.slice(i, end);
			const isWhitespace = /^\s+$/.test(chunk);
			tokens.push({ kind: isWhitespace ? 'plain' : 'op', text: chunk });
			i = end;
		}

		return tokens;
	}

	const TABS: readonly EditorTab[] = [
		{
			id: 'thasia-plan',
			project: 'Thasia',
			repo: 'thasia',
			tabLabel: 'plan.rs',
			breadcrumbs: ['crates', 'thasia-core', 'src', 'plan.rs'],
			language: 'Rust',
			startLine: 36,
			defaultActiveLine: 46,
			caption: 'volume naming and grouping',
			href: 'https://github.com/LuMiSxh/Thasia/blob/main/crates/thasia-core/src/plan.rs#L36-L59',
			lines: [
				'/// Construct the user-facing filename for an output volume.',
				'pub fn build_volume_name(',
				'    naming: &VolumeNaming,',
				'    vol_num: u32,',
				'    total_volumes: usize,',
				') -> String {',
				'    if total_volumes <= 1 && naming.hide_single_volume {',
				'        naming.name.to_string()',
				'    } else {',
				'        format!("{}{}{}", naming.name, naming.separator, vol_num)',
				'    }',
				'}',
				'',
				'/// Wrap each (volume_num, pages) group with its display name.',
				'pub fn apply_naming(',
				'    groups: Vec<(u32, Vec<ParsedImage>)>,',
				'    naming: &VolumeNaming,',
				') -> Vec<VolumePlan> {',
				'    let total = groups.len();',
				'    groups.into_iter().map(|(vol_num, pages)| VolumePlan {',
				'        volume_num: vol_num,',
				'        display_name: build_volume_name(naming, vol_num, total),',
				'        pages,',
				'    }).collect()',
				'}'
			]
		},
		{
			id: 'typos-render',
			project: 'typos',
			repo: 'typos',
			tabLabel: 'render.rs',
			breadcrumbs: ['src', 'render.rs'],
			language: 'Rust',
			startLine: 12,
			defaultActiveLine: 21,
			caption: 'profile-backed PDF compilation',
			href: 'https://github.com/LuMiSxh/typos/blob/main/src/render.rs#L12-L48',
			lines: [
				'pub(crate) fn render(',
				'    typst_content: &str,',
				'    profile: &ResolvedProfile,',
				'    source_dir: Option<&Path>,',
				') -> Result<Vec<u8>> {',
				'    let source = template::assemble(profile, typst_content)?;',
				'',
				'    let mut extra_font_bytes: Vec<Vec<u8>> = Vec::new();',
				'    for font_spec in [&profile.fonts.main, &profile.fonts.mono] {',
				'        match resolve_font(font_spec, &profile.config_dir)? {',
				'            ResolvedFont::SystemName => {}',
				'            ResolvedFont::Bytes(bytes) => {',
				'                extra_font_bytes.push(bytes);',
				'            }',
				'        }',
				'    }',
				'',
				'    let mut files: HashMap<String, Vec<u8>> = HashMap::new();',
				'    if let Some(logo_path) = &profile.layout.logo',
				'        && logo_path.is_file()',
				'    {',
				'        let bytes = std::fs::read(logo_path)?;',
				'        files.insert(template::logo_virtual_path(logo_path), bytes);',
				'    }',
				'    compile_pdf(&world, typst_content)',
				'}'
			]
		},
		{
			id: 'runtime-patches',
			project: 'Arknights Runtime',
			repo: 'arknights-macos-runtime',
			tabLabel: 'patches.py',
			breadcrumbs: ['scripts', 'lock', 'patches.py'],
			language: 'Python',
			startLine: 48,
			defaultActiveLine: 59,
			caption: 'patch-gated lock export',
			href: 'https://github.com/LuMiSxh/Arknights-MacOS-Runtime/blob/main/scripts/lock/patches.py#L48-L67',
			lines: [
				'def lane_patches(lock: Lock, lane: str) -> tuple[Patch, ...]:',
				'    """Return the patches that name a file for `lane`."""',
				'    return tuple(p for p in lock.patches if lane in p.files)',
				'',
				'',
				'def _file_entry(file: PatchFile) -> dict[str, str]:',
				'    return {"path": file.path, "sha256": file.sha256}',
				'',
				'',
				'def _wine_entry(',
				'    export: WineBuildNewExport,',
				'    patch: Patch,',
				'    order: int,',
				') -> dict[str, Any]:',
				'    """Return one Wine entry in export key order."""',
				'    entry: dict[str, Any] = {',
				'        "order": order,',
				'        **_file_entry(patch.files[export.lane]),',
				'    }',
				'    if patch.gate is not None and not patch.default:',
				'        entry["modifier"] = patch.gate',
				'    entry["default"] = "on" if patch.default else "off"',
				'    if patch.id in export.optional_patches:',
				'        entry["optional"] = True',
				'    return entry'
			]
		}
	];
</script>

<script lang="ts">
	let activeTabId = $state(TABS[0].id);
	let selectedLines = $state<Record<string, number>>(
		Object.fromEntries(TABS.map((tab) => [tab.id, tab.defaultActiveLine]))
	);

	let activeTab = $derived(
		TABS.find((tab) => tab.id === activeTabId) ?? TABS[0]
	);
	let activeLine = $derived(
		selectedLines[activeTab.id] ?? activeTab.defaultActiveLine
	);
	let tokenizedLines = $derived(
		activeTab.lines.map((line, offset) => ({
			number: activeTab.startLine + offset,
			tokens: tokenizeLine(line, activeTab.language)
		}))
	);

	function selectTab(id: string) {
		activeTabId = id;
	}

	function selectLine(lineNumber: number) {
		selectedLines[activeTab.id] = lineNumber;
	}

	function onTabKeydown(event: KeyboardEvent, index: number) {
		if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
		event.preventDefault();
		const delta = event.key === 'ArrowRight' ? 1 : -1;
		const nextIndex = (index + delta + TABS.length) % TABS.length;
		const nextTab = TABS[nextIndex];
		activeTabId = nextTab.id;
		const button = document.getElementById(`editor-tab-${nextTab.id}`);
		button?.focus();
	}
</script>

<div>
	<div
		class="window border-line bg-[#16181d] font-mono text-xs select-none"
		aria-label="Zed-style source code viewer"
	>
		<!-- Title bar -->
		<div
			class="flex h-9 items-center justify-between border-b border-[#23262e] bg-[#121418] px-3.5"
		>
			<div class="flex items-center gap-1.5" aria-hidden="true">
				<span class="h-2.5 w-2.5 rounded-full bg-[#e06c75]/80"></span>
				<span class="h-2.5 w-2.5 rounded-full bg-[#e5c07b]/80"></span>
				<span class="h-2.5 w-2.5 rounded-full bg-[#98c379]/80"></span>
			</div>

			<span class="truncate px-2 text-[11px] text-[#9aa2b1]">
				{activeTab.repo} — {activeTab.tabLabel}
			</span>

			<span class="text-[11px] text-[#6f7787]">
				{activeTab.language}
			</span>
		</div>

		<!-- Tab bar -->
		<div
			class="flex items-stretch justify-between border-b border-[#23262e] bg-[#13151a]"
		>
			<div
				class="flex min-w-0 overflow-x-auto"
				role="tablist"
				aria-label="Source files"
			>
				{#each TABS as tab, index (tab.id)}
					{@const isActive = tab.id === activeTab.id}
					<button
						id={`editor-tab-${tab.id}`}
						type="button"
						role="tab"
						aria-selected={isActive}
						aria-controls={`editor-panel-${tab.id}`}
						tabindex={isActive ? 0 : -1}
						onclick={() => selectTab(tab.id)}
						onkeydown={(event) => onTabKeydown(event, index)}
						class={[
							'relative shrink-0 cursor-pointer border-r border-[#23262e] px-3.5 py-2 text-[11px] transition-colors duration-150',
							isActive
								? 'bg-[#1a1d24] text-ink'
								: 'text-[#7c8494] hover:bg-[#171920] hover:text-[#b7bfce]'
						]}
					>
						{#if isActive}
							<span
								class="absolute inset-x-0 top-0 h-[2px] bg-accent"
								aria-hidden="true"
							></span>
						{/if}
						{tab.tabLabel}
					</button>
				{/each}
			</div>

			<span
				class="hidden items-center px-3 text-sm text-[#5c6370] sm:inline-flex"
				aria-hidden="true"
			>
				+
			</span>
		</div>

		<!-- Breadcrumb bar -->
		<div
			class="flex items-center gap-1.5 overflow-x-auto border-b border-[#1f2229] bg-[#16181d] px-4 py-1.5 text-[11px] text-[#6f7787]"
		>
			{#each activeTab.breadcrumbs as segment, idx (`${activeTab.id}-${idx}`)}
				{#if idx > 0}
					<span class="text-[#454b57]" aria-hidden="true">/</span>
				{/if}
				<span
					class={idx === activeTab.breadcrumbs.length - 1
						? 'text-[#c9d1df]'
						: ''}
				>
					{segment}
				</span>
			{/each}
		</div>

		<!-- Code buffer -->
		<div
			id={`editor-panel-${activeTab.id}`}
			role="tabpanel"
			aria-labelledby={`editor-tab-${activeTab.id}`}
			class="overflow-x-auto bg-[#181a20] py-3 select-text"
		>
			<div class="min-w-max text-[11.5px] leading-[1.6] sm:text-[12.5px]">
				{#each tokenizedLines as row (`${activeTab.id}-${row.number}`)}
					{@const isCurrent = row.number === activeLine}
					<div
						class={[
							'flex cursor-pointer pr-4 transition-colors duration-75',
							isCurrent ? 'bg-[#232731]' : 'hover:bg-[#1e2129]'
						]}
						onclick={() => selectLine(row.number)}
						role="presentation"
					>
						<span
							class={[
								'tnum w-11 shrink-0 pr-3.5 text-right select-none',
								isCurrent ? 'text-[#c9d1df]' : 'text-[#4e5563]'
							]}
							aria-hidden="true"
						>
							{row.number}
						</span>
						<span class="whitespace-pre">
							{#if row.tokens.length === 0}
								&nbsp;
							{:else}
								{#each row.tokens as token, ti (`${row.number}-${ti}`)}
									<span class={TOKEN_CLASS[token.kind]}>
										{token.text}
									</span>
								{/each}
							{/if}
						</span>
					</div>
				{/each}
			</div>
		</div>

		<!-- Status bar -->
		<div
			class="flex items-center justify-between gap-4 border-t border-[#23262e] bg-[#121418] px-3.5 py-1.5 text-[11px] text-[#7c8494]"
		>
			<div class="flex items-center gap-3">
				<span class="inline-flex items-center gap-1.5">
					<span
						class="h-1.5 w-1.5 rounded-full bg-accent"
						aria-hidden="true"
					></span>
					<span>main</span>
				</span>
				<span>{activeTab.language}</span>
			</div>

			<div class="tnum flex items-center gap-3">
				<span>Ln {activeLine}, Col 1</span>
				<span class="hidden sm:inline">UTF-8</span>
				<span class="hidden sm:inline">LF</span>
			</div>
		</div>
	</div>

	<div
		class="mt-3 flex items-baseline justify-between gap-4 font-mono text-xs leading-5 text-faint"
	>
		<p>
			{activeTab.project} — {activeTab.caption}
		</p>
		<a
			href={activeTab.href}
			target="_blank"
			rel="noreferrer"
			class="shrink-0 text-faint transition-colors duration-150 hover:text-ink"
		>
			Source
			<span aria-hidden="true">↗</span>
		</a>
	</div>
</div>
