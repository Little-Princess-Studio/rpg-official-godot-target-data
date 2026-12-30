# Medot Standard Godot data adapter

This directory is a generated data adapter for a Medot Standard project. It is
not a game runtime: no `project.godot` and no main scene are created, and no
gameplay, scenes, or input handling are provided. You integrate it into your own
Godot 4 project.

The adapter reads the editor-owned JSON that already exists in the project:

- `editor_project.json` for `project`, `template_id`, `maps`, and `settings`
- `data/database/variables.json` for `variables`

## Usage

Keep this `godot/` directory in the Godot project and make the editor project
root available at `res://` (the common case when this directory was generated at
the project root):

```gdscript
var data = preload("res://godot/medot_project_data.gd").new()
var err := data.load_project("res://")
if err != OK:
    push_error("Medot data load failed: %s" % error_string(err))
else:
    print(data.template_id)
    print(data.maps.keys())
    print(data.variables)
```

`load_project` first looks for `<root>/editor_project.json`, then for
`<root>/../editor_project.json`. Passing `load_project("res://godot")` therefore
also works when the generated folder sits directly under the Godot project root.
All paths are resolved relative to the supplied root.

## Errors

`load_project` returns a Godot `Error`:

- `ERR_FILE_NOT_FOUND` (or the underlying file-open error) when a required JSON
  file is missing or unreadable.
- `ERR_PARSE_ERROR` when a file is not valid JSON.
- `ERR_INVALID_DATA` when a project or table document is not a JSON dictionary.

The adapter never writes files and never starts a scene.
