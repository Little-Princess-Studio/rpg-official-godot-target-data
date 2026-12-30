/// <reference types="node" />

import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameProject } from '@core/store/useProjectStore';

const fsMocks = vi.hoisted(() => ({
  mkdirMock: vi.fn()
}));

const persistenceMocks = vi.hoisted(() => ({
  safeWriteFileMock: vi.fn()
}));

vi.mock('@tauri-apps/plugin-fs', () => ({
  mkdir: fsMocks.mkdirMock
}));

vi.mock('@core/services/persistence', () => ({
  safeWriteFile: persistenceMocks.safeWriteFileMock
}));

import {
  RPG_GODOT_PROJECT_DATA_CONTRACT_ID,
  RPG_GODOT_PROJECT_DATA_CONTRACT_VERSION,
  RPG_GODOT_PROJECT_DATA_SLOT,
  STANDARD_GODOT_PROJECT_DATA_README,
  STANDARD_GODOT_PROJECT_DATA_SOURCE,
  STANDARD_JSON_DATA_FORMAT,
  installStandardGodotProjectData,
  standardGodotProjectDataProvider
} from './provider';

const normalizeSlashes = (value: string): string => value.replace(/\\/g, '/');
const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

function makeProject(projectPath: string): GameProject {
  return {
    projectPath,
    templateId: 'standard',
    assetConfig: {
      tilesetsDir: '',
      dataDir: '',
      pluginsDir: '',
      globalTileSize: 32
    },
    maps: {}
  };
}

function installContext(projectRoot: string) {
  return {
    projectRoot,
    project: makeProject(projectRoot),
    target: { pluginId: 'rpg-official-godot-target', engineId: 'godot-standard' }
  };
}

describe('standard Godot project data provider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(globalThis, 'window', {
      value: { navigator: { platform: 'Linux x86_64' } },
      configurable: true
    });
    fsMocks.mkdirMock.mockResolvedValue(undefined);
    persistenceMocks.safeWriteFileMock.mockResolvedValue(undefined);
  });

  it('declares the project data slot, contract version, and exact data format', () => {
    expect(standardGodotProjectDataProvider).toMatchObject({
      pluginId: 'rpg-official-godot-target-data',
      slotId: RPG_GODOT_PROJECT_DATA_SLOT,
      contractId: RPG_GODOT_PROJECT_DATA_CONTRACT_ID,
      contractVersion: RPG_GODOT_PROJECT_DATA_CONTRACT_VERSION,
      dataFormats: [STANDARD_JSON_DATA_FORMAT]
    });
    expect(RPG_GODOT_PROJECT_DATA_SLOT).toBe('rpg.godot.project-data');
    expect(RPG_GODOT_PROJECT_DATA_CONTRACT_VERSION).toBe('1');
    expect(STANDARD_JSON_DATA_FORMAT).toBe('medot.standard-json.v1');
  });

  it('emits the committed adapter bytes and README, never a game runtime', async () => {
    await installStandardGodotProjectData(installContext('/tmp/standard-project'));

    expect(fsMocks.mkdirMock).toHaveBeenCalledWith('/tmp/standard-project/godot', { recursive: true });
    expect(persistenceMocks.safeWriteFileMock.mock.calls).toEqual([
      ['/tmp/standard-project/godot/medot_project_data.gd', STANDARD_GODOT_PROJECT_DATA_SOURCE, '/tmp/standard-project'],
      ['/tmp/standard-project/godot/README.md', STANDARD_GODOT_PROJECT_DATA_README, '/tmp/standard-project']
    ]);

    // The extracted adapter is a byte-preserving move: changing these digests
    // changes what every generated Standard project receives.
    expect(sha256(STANDARD_GODOT_PROJECT_DATA_SOURCE)).toBe('56492f01adca2c25ff1050883a123a2390c2c9cb173aea6b7089f1420cd4e44d');
    expect(sha256(STANDARD_GODOT_PROJECT_DATA_README)).toBe('8732387cbfb2c4a0f7f1605828a8d253c86488f026394c912ce3364defb26032');
  });

  it('materializes the same bytes on disk so a reopened project keeps them', async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), 'medot-rpg-godot-data-'));
    const projectRoot = join(tempRoot, 'project');
    fsMocks.mkdirMock.mockImplementation(async (targetPath: string, options?: { recursive?: boolean }) => {
      await mkdir(targetPath, { recursive: options?.recursive ?? false });
    });
    persistenceMocks.safeWriteFileMock.mockImplementation(async (targetPath: string, content: string) => {
      await mkdir(dirname(targetPath), { recursive: true });
      await writeFile(targetPath, content, 'utf8');
    });

    try {
      const normalizedRoot = normalizeSlashes(projectRoot);
      await installStandardGodotProjectData(installContext(normalizedRoot));

      const adapter = await readFile(join(projectRoot, 'godot', 'medot_project_data.gd'), 'utf8');
      const readme = await readFile(join(projectRoot, 'godot', 'README.md'), 'utf8');
      expect(adapter).toBe(STANDARD_GODOT_PROJECT_DATA_SOURCE);
      expect(readme).toBe(STANDARD_GODOT_PROJECT_DATA_README);
      await expect(readFile(join(projectRoot, 'project.godot'), 'utf8')).rejects.toThrow();
      await expect(readFile(join(projectRoot, 'main.tscn'), 'utf8')).rejects.toThrow();
    } finally {
      await rm(tempRoot, { recursive: true, force: true });
    }
  });
});
