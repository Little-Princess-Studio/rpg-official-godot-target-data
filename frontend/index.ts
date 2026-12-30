import { pluginRegistry } from '@core/plugins/core/PluginRegistry';
import { registerCapabilityProvider } from '@core/plugins/core/capabilityProviders';
import type { PluginManifest } from '@core/plugins/types';
import { standardGodotProjectDataProvider } from './provider';

const manifest: PluginManifest = {
  id: 'rpg-official-godot-target-data', name: 'Official RPG Godot project data',
  version: '0.1.0', author: 'Medot Team', category: 'built-in',
  contributes: { capabilityProviders: [{ id: 'rpg-godot-data', provider: 'standardGodotProjectDataProvider', ...standardGodotProjectDataProvider }] }
};

export default async function register(): Promise<boolean> {
  const result = await pluginRegistry.register(manifest, new Map(), new Map());
  if (result) registerCapabilityProvider(manifest.id, standardGodotProjectDataProvider, standardGodotProjectDataProvider);
  return result;
}

export * from './provider';
