# Medot RPG Godot data provider

Source package for the `rpg.godot.project-data` capability used by
`rpg-official-godot-target`.

## Descriptor

- `pluginId`: `rpg-official-godot-target-data`
- `templateIds`: `[]` (the package contributes a capability, not a project template)
- `composition.kind`: `feature`
- `composition.provides`: slot `rpg.godot.project-data`, contract
  `rpg.godot.project-data` version `1`, data format `medot.standard-json.v1`

## Provider

`frontend/provider.ts` exports `standardGodotProjectDataProvider` and its
`ProjectDataProvider` contract. Installing it writes:

- `godot/medot_project_data.gd` (the Godot 4 data adapter)
- `godot/README.md` (usage notes)

The provider never writes `project.godot`, a main scene, gameplay code, or a
runtime. The target package owns engine selection and run configuration; this
package owns only the emitted adapter bytes.

## Tests

```bash
npx vitest run vendor/rpg-official-godot-target-data/frontend
npm run template:pack -- vendor/rpg-official-godot-target-data
```
