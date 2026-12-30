class_name MedotProjectData
extends RefCounted

## Godot 4 data adapter for a Medot Standard project.
##
## Loads the editor-owned JSON files into typed dictionaries. This is not a
## game runtime: it does not create scenes, nodes, or input handling.

const PROJECT_FILE := "editor_project.json"
const VARIABLES_FILE := "data/database/variables.json"

var project: Dictionary = {}
var project_root: String = ""
var project_file: String = ""
var template_id: String = ""
var maps: Dictionary = {}
var variables: Dictionary = {}
var settings: Dictionary = {}


func load_project(root: String = "res://") -> Error:
    _clear()
    var normalized_root := _normalize_root(root)
    var resolved_project_file := _resolve_file(normalized_root, PROJECT_FILE)
    var project_error := _read_dictionary(resolved_project_file, project)
    if project_error != OK:
        return project_error

    project_root = normalized_root
    project_file = resolved_project_file
    template_id = String(project.get("templateId", ""))

    var raw_maps: Variant = project.get("maps", {})
    maps = (raw_maps as Dictionary).duplicate(true) if raw_maps is Dictionary else {}

    var raw_settings: Variant = project.get("settings", {})
    settings = (raw_settings as Dictionary).duplicate(true) if raw_settings is Dictionary else {}

    var resolved_variables_file := _resolve_file(normalized_root, VARIABLES_FILE)
    var variables_error := _read_dictionary(resolved_variables_file, variables)
    if variables_error != OK:
        return variables_error

    return OK


func _clear() -> void:
    project = {}
    project_root = ""
    project_file = ""
    template_id = ""
    maps = {}
    variables = {}
    settings = {}


func _normalize_root(root: String) -> String:
    var normalized := root.strip_edges()
    if normalized.is_empty():
        return "res://"
    return normalized.trim_suffix("/")


## Resolve an editor file from the supplied root. The generated adapter lives
## under `root/godot/`, so a caller that passes that folder instead of the
## project root is supported by also checking the parent directory.
func _resolve_file(root: String, relative_path: String) -> String:
    var direct := root.path_join(relative_path)
    if FileAccess.file_exists(direct):
        return direct
    var parent_relative := root.path_join("..").path_join(relative_path)
    if FileAccess.file_exists(parent_relative):
        return parent_relative
    return direct


func _read_dictionary(path: String, target: Dictionary) -> Error:
    target.clear()
    var file := FileAccess.open(path, FileAccess.READ)
    if file == null:
        return FileAccess.get_open_error()
    var text := file.get_as_text()
    file.close()
    var parsed: Variant = JSON.parse_string(text)
    if parsed == null:
        return ERR_PARSE_ERROR
    if not parsed is Dictionary:
        return ERR_INVALID_DATA
    target.merge((parsed as Dictionary).duplicate(true), true)
    return OK
