// Source: https://github.com/LuMiSxh/Kaigai/blob/main/src-tauri/src/events.rs

use serde::{Deserialize, Serialize};
use specta::Type;
use tauri_specta::Event;

use crate::{settings::AppSettings, state::SessionStatus};

#[derive(Debug, Clone, Serialize, Deserialize, Type, Event)]
#[serde(rename_all = "camelCase")]
pub struct SubtitleEvent {
    pub start_ms: u64,
    pub end_ms: u64,
    pub text: String,
    pub inference_ms: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize, Type, Event)]
#[serde(rename_all = "camelCase")]
pub struct SubtitlePartialEvent {
    pub stable_text: String,
    pub unstable_text: String,
    pub revision: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize, Type, Event)]
#[serde(rename_all = "camelCase")]
pub struct MetricsEvent {
    pub audio_ms: u64,
    pub chunk_ms: u64,
    pub inference_ms: Option<u64>,
    pub realtime_factor: Option<f64>,
    pub reason: String,
    pub queue_depth: usize,
    pub queue_delay_ms: u64,
    pub pcm_gap_ms: u64,
    pub capture_lag_ms: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize, Type, Event)]
#[serde(rename_all = "camelCase")]
pub struct SettingsUpdatedEvent {
    pub settings: AppSettings,
}
