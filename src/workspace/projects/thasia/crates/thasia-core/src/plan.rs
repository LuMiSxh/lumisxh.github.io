// Source: https://github.com/LuMiSxh/Thasia/blob/main/crates/thasia-core/src/plan.rs

use crate::models::ParsedImage;

/// Options that drive how output volume filenames are constructed.
#[derive(Debug, Clone)]
pub struct VolumeNaming<'a> {
    pub name: &'a str,
    pub separator: &'a str,
    pub hide_single_volume: bool,
}

/// One output volume: identifier, final filename, and the pages it contains.
#[derive(Debug)]
pub struct VolumePlan {
    pub volume_num: u32,
    pub display_name: String,
    pub pages: Vec<ParsedImage>,
}

/// Construct the user-facing filename for an output volume.
pub fn build_volume_name(naming: &VolumeNaming, vol_num: u32, total_volumes: usize) -> String {
    if total_volumes <= 1 && naming.hide_single_volume {
        naming.name.to_string()
    } else {
        format!("{}{}{}", naming.name, naming.separator, vol_num)
    }
}

/// Wrap each (volume_num, pages) group with its display name.
pub fn apply_naming(
    groups: Vec<(u32, Vec<ParsedImage>)>,
    naming: &VolumeNaming,
) -> Vec<VolumePlan> {
    let total = groups.len();
    groups
        .into_iter()
        .map(|(vol_num, pages)| VolumePlan {
            volume_num: vol_num,
            display_name: build_volume_name(naming, vol_num, total),
            pages,
        })
        .collect()
}
