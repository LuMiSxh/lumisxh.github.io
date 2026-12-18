# Source: https://github.com/LuMiSxh/Arknights-MacOS-Runtime/blob/main/scripts/lock/patches.py

from typing import Any

from scripts.lock.model import Lock, Patch, PatchFile, WineBuildNewExport


def lane_patches(lock: Lock, lane: str) -> tuple[Patch, ...]:
    """Return the patches that name a file for `lane`, in registry order."""
    return tuple(patch for patch in lock.patches if lane in patch.files)


def _file_entry(file: PatchFile) -> dict[str, str]:
    return {"path": file.path, "sha256": file.sha256}


def _wine_entry(export: WineBuildNewExport, patch: Patch, order: int) -> dict[str, Any]:
    """Return one Wine entry. The key order is part of the export format."""
    entry: dict[str, Any] = {"order": order, **_file_entry(patch.files[export.lane])}
    if patch.gate is not None and not patch.default:
        entry["modifier"] = patch.gate
    entry["default"] = "on" if patch.default else "off"
    if patch.id in export.optional_patches:
        entry["optional"] = True
    if patch.gate is not None and patch.default:
        entry["opt_out"] = patch.gate
    return entry
