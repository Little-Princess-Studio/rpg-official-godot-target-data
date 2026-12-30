import { mkdir } from '@tauri-apps/plugin-fs';
import { safeWriteFile } from '@core/services/persistence';
import { RPG_GODOT_PROJECT_DATA_SLOT, RPG_GODOT_PROJECT_DATA_CONTRACT_ID, RPG_GODOT_PROJECT_DATA_CONTRACT_VERSION, STANDARD_JSON_DATA_FORMAT } from '@medot/official-rpg/project-data-contract';
import type { ProjectDataInstallContext, ProjectDataProvider } from '@medot/official-rpg/project-data-contract';
export { RPG_GODOT_PROJECT_DATA_SLOT, RPG_GODOT_PROJECT_DATA_CONTRACT_ID, RPG_GODOT_PROJECT_DATA_CONTRACT_VERSION, STANDARD_JSON_DATA_FORMAT } from '@medot/official-rpg/project-data-contract';
export type { ProjectDataInstallContext, ProjectDataProvider } from '@medot/official-rpg/project-data-contract';
import { joinPaths, normalizePath } from '@core/utils/path';
import godotAdapterSource from './resources/godot/medot_project_data.gd?raw';
import godotReadmeSource from './resources/godot/README.md?raw';

export const STANDARD_GODOT_PROJECT_DATA_SOURCE = godotAdapterSource;
export const STANDARD_GODOT_PROJECT_DATA_README = godotReadmeSource;

/** Write the Standard project's Godot 4 data adapter under `godot/`. */
export async function installStandardGodotProjectData(context: ProjectDataInstallContext): Promise<void> {
  const projectRoot = normalizePath(context.projectRoot);
  const godotDirectory = normalizePath(joinPaths(projectRoot, 'godot'));
  await mkdir(godotDirectory, { recursive: true });
  await safeWriteFile(normalizePath(joinPaths(godotDirectory, 'medot_project_data.gd')), godotAdapterSource, projectRoot);
  await safeWriteFile(normalizePath(joinPaths(godotDirectory, 'README.md')), godotReadmeSource, projectRoot);
}

export const standardGodotProjectDataProvider: ProjectDataProvider = {
  pluginId: 'rpg-official-godot-target-data',
  slotId: RPG_GODOT_PROJECT_DATA_SLOT,
  contractId: RPG_GODOT_PROJECT_DATA_CONTRACT_ID,
  contractVersion: RPG_GODOT_PROJECT_DATA_CONTRACT_VERSION,
  dataFormats: [STANDARD_JSON_DATA_FORMAT],
  install: installStandardGodotProjectData
};
