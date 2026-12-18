// Source: https://github.com/LuMiSxh/typos/blob/main/src/render.rs

use crate::config::ResolvedProfile;
use crate::error::Result;
use crate::font::{ResolvedFont, resolve as resolve_font};
use crate::template;
use crate::world::{TyposWorld, collect_fonts};
use std::collections::HashMap;
use std::path::Path;

/// Compile a Typst content string to PDF bytes using the given profile.
pub(crate) fn render(
    typst_content: &str,
    profile: &ResolvedProfile,
    source_dir: Option<&Path>,
) -> Result<Vec<u8>> {
    let source = template::assemble(profile, typst_content)?;

    let mut extra_font_bytes: Vec<Vec<u8>> = Vec::new();
    for font_spec in [&profile.fonts.main, &profile.fonts.mono] {
        match resolve_font(font_spec, &profile.config_dir)? {
            ResolvedFont::SystemName => {}
            ResolvedFont::Bytes(bytes) => extra_font_bytes.push(bytes),
        }
    }

    let mut files: HashMap<String, Vec<u8>> = HashMap::new();
    if let Some(logo_path) = &profile.layout.logo
        && logo_path.is_file()
    {
        let bytes = std::fs::read(logo_path)?;
        files.insert(template::logo_virtual_path(logo_path), bytes);
    }

    let mut search_dirs = Vec::with_capacity(2);
    if let Some(dir) = source_dir
        && !dir.as_os_str().is_empty()
    {
        search_dirs.push(dir.to_path_buf());
    }
    if search_dirs.first().is_none_or(|d| d != &profile.config_dir) {
        search_dirs.push(profile.config_dir.clone());
    }

    let fonts = collect_fonts(extra_font_bytes);
    let world = TyposWorld::new(source, fonts, files, search_dirs);
    compile_pdf(&world, typst_content)
}
