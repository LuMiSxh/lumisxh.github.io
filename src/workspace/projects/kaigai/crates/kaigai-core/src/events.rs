// Source: https://github.com/LuMiSxh/Kaigai/blob/main/crates/kaigai-core/src/events.rs

//! Typed runtime events pushed from background workers to the GPUI frontend.

use serde::{Deserialize, Serialize};

use crate::settings::AppSettings;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum SessionStatus {
    Idle,
    Starting,
    Loading,
    Buffering,
    Running,
    Reconnecting,
    Stopping,
    Failed,
}

impl SessionStatus {
    #[must_use]
    pub const fn is_active(self) -> bool {
        !matches!(self, Self::Idle | Self::Failed)
    }

    #[must_use]
    pub const fn loading_label(self) -> Option<&'static str> {
        match self {
            Self::Starting => Some("Starting…"),
            Self::Loading => Some("Loading model…"),
            Self::Buffering => Some("Buffering audio…"),
            Self::Reconnecting => Some("Reconnecting…"),
            Self::Stopping => Some("Stopping…"),
            Self::Idle | Self::Running | Self::Failed => None,
        }
    }
}

#[derive(Debug, Clone)]
pub struct MetricsSnapshot {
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

#[derive(Debug, Clone)]
pub enum AppEvent {
    SessionState(SessionStatus),
    SettingsUpdated(Box<AppSettings>),
    Subtitle {
        start_ms: u64,
        end_ms: u64,
        text: String,
        inference_ms: u64,
    },
    Partial {
        stable_text: String,
        unstable_text: String,
        revision: u64,
    },
    ClearSubtitles,
    SessionError {
        message: String,
        safari_permission_required: bool,
    },
    Metrics(MetricsSnapshot),
    Diagnostics(String),
    Download(DownloadEvent),
}
