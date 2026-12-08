//! Works out which project a folder belongs to.

use std::path::Path;

/// Files that mark the root folder of a project.
const PROJECT_MARKERS: [&str; 5] = ["package.json", "Cargo.toml", "pyproject.toml", "go.mod", "Gemfile"];

/// Walks up from `working_directory` to the nearest project root (a folder with
/// a package.json, Cargo.toml, …). A server started in `dashboard/src` still
/// belongs to `dashboard`.
pub fn find_project_name(working_directory: &Path) -> Option<String> {
    let project_root = working_directory
        .ancestors()
        .find(|folder| {
            PROJECT_MARKERS
                .iter()
                .any(|marker| folder.join(marker).exists())
        })
        .unwrap_or(working_directory);

    read_package_name(project_root).or_else(|| {
        project_root
            .file_name()
            .map(|name| name.to_string_lossy().into_owned())
    })
}

/// The "name" field from `folder/package.json`, if there is one.
fn read_package_name(folder: &Path) -> Option<String> {
    let text = std::fs::read_to_string(folder.join("package.json")).ok()?;
    let package: serde_json::Value = serde_json::from_str(&text).ok()?;

    package["name"].as_str().map(String::from)
}
