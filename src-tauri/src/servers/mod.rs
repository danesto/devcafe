//! Finding, describing and stopping the servers running on this Mac.
//! Mirrors src/features/servers on the frontend.

pub mod commands;
mod details;
mod kill;
mod project;
mod scan;
pub mod watcher;
