import { ConfigError, loadSpiritConfig, type LoadSpiritConfigOptions } from '@alma-oss/spirit-exporter-config';

import type { FontReplacement } from '../core/types';

export type LoadFontReplacementsOptions = LoadSpiritConfigOptions;

const isFontReplacement = (value: unknown): value is FontReplacement =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as FontReplacement).search === 'string' &&
  typeof (value as FontReplacement).replace === 'string';

const readFontReplacements = (config: unknown, configPath: string): FontReplacement[] => {
  if (typeof config !== 'object' || config === null || Array.isArray(config)) {
    throw new ConfigError(`Spirit config at ${configPath} must contain a JSON object.`);
  }

  const { tokens } = config as { tokens?: unknown };

  if (tokens === undefined) {
    return [];
  }

  if (typeof tokens !== 'object' || tokens === null || Array.isArray(tokens)) {
    throw new ConfigError(`Spirit config at ${configPath}: "tokens" must be an object.`);
  }

  const { fontReplacements } = tokens as { fontReplacements?: unknown };

  if (fontReplacements === undefined) {
    return [];
  }

  if (!Array.isArray(fontReplacements) || !fontReplacements.every(isFontReplacement)) {
    throw new ConfigError(
      `Spirit config at ${configPath}: "tokens.fontReplacements" must be an array of { search: string, replace: string }.`,
    );
  }

  fontReplacements.forEach(({ search, replace }, index) => {
    if (!search || !replace) {
      return;
    }

    try {
      // `search` is applied as a regular expression, so a typo should fail here with the config path and index
      RegExp(search.trim(), 'g');
    } catch (error) {
      throw new ConfigError(
        `Spirit config at ${configPath}: "tokens.fontReplacements[${index}].search" is not a valid regular expression: ${String(error)}`,
        { cause: error },
      );
    }
  });

  return fontReplacements;
};

/**
 * Reads `tokens.fontReplacements` from the root Spirit config via the shared exporter config loader.
 * Missing config or missing key yields an empty list so font names stay as they are in the source.
 *
 * @param configPath - Optional path to a Spirit config file.
 * @param options - Optional `repositoryRoot`, matching the assets exporter loader.
 */
export const loadFontReplacements = async (
  configPath?: string,
  options: LoadFontReplacementsOptions = {},
): Promise<FontReplacement[]> => {
  const loaded = await loadSpiritConfig(configPath, options);

  if (!loaded) {
    return [];
  }

  return readFontReplacements(loaded.config, loaded.filepath);
};
