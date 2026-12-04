import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { loadFontReplacements } from '../loadFontReplacements';

describe('loadFontReplacements', () => {
  let temporaryDirectory: string;

  beforeEach(async () => {
    temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), 'spirit-tokens-font-config-'));
  });

  afterEach(async () => {
    await rm(temporaryDirectory, { recursive: true, force: true });
  });

  it('should return an empty list when no Spirit config is found', async () => {
    await expect(loadFontReplacements(undefined, { repositoryRoot: temporaryDirectory })).resolves.toEqual([]);
  });

  it('should return an empty list for an assets-only Spirit config', async () => {
    const configPath = path.join(temporaryDirectory, 'spirit.config.json');

    await writeFile(configPath, JSON.stringify({ assets: { fileKey: 'file', targets: [] } }));

    await expect(loadFontReplacements(configPath)).resolves.toEqual([]);
  });

  it('should return an empty list when tokens has no fontReplacements', async () => {
    const configPath = path.join(temporaryDirectory, 'spirit.config.json');

    await writeFile(configPath, JSON.stringify({ tokens: {} }));

    await expect(loadFontReplacements(configPath)).resolves.toEqual([]);
  });

  it('should read ordered font replacements from spirit.config.json', async () => {
    const configPath = path.join(temporaryDirectory, 'spirit.config.json');
    const fontReplacements = [
      { search: 'Inter', replace: 'General Sans' },
      { search: "'Roboto Mono', sans-serif", replace: "'Roboto Mono', monospace" },
    ];

    await writeFile(configPath, JSON.stringify({ tokens: { fontReplacements } }));

    await expect(loadFontReplacements(configPath)).resolves.toEqual(fontReplacements);
  });

  it('should read the Spirit config from a repository root like the assets exporter', async () => {
    await writeFile(
      path.join(temporaryDirectory, 'spirit.config.json'),
      JSON.stringify({
        tokens: {
          fontReplacements: [{ search: 'Inter', replace: 'General Sans' }],
        },
      }),
    );

    await expect(loadFontReplacements(undefined, { repositoryRoot: temporaryDirectory })).resolves.toEqual([
      { search: 'Inter', replace: 'General Sans' },
    ]);
  });

  it('should parse a static export default object from spirit.config.ts', async () => {
    const configPath = path.join(temporaryDirectory, 'spirit.config.ts');

    await writeFile(
      configPath,
      `export default {
  tokens: {
    fontReplacements: [
      { search: 'Inter', replace: 'General Sans' },
    ],
  },
};
`,
    );

    await expect(loadFontReplacements(configPath)).resolves.toEqual([{ search: 'Inter', replace: 'General Sans' }]);
  });

  it('should throw when tokens.fontReplacements has an invalid shape', async () => {
    const configPath = path.join(temporaryDirectory, 'spirit.config.json');

    await writeFile(configPath, JSON.stringify({ tokens: { fontReplacements: [{ search: 'Inter' }] } }));

    await expect(loadFontReplacements(configPath)).rejects.toThrow(/tokens\.fontReplacements/);
  });

  it('should not validate the search pattern when the replacement is empty', async () => {
    const configPath = path.join(temporaryDirectory, 'spirit.config.json');
    const fontReplacements = [
      { search: '(', replace: '' },
      { search: 'Inter', replace: 'Sans' },
    ];

    await writeFile(configPath, JSON.stringify({ tokens: { fontReplacements } }));

    await expect(loadFontReplacements(configPath)).resolves.toEqual(fontReplacements);
  });

  it('should throw when a search is not a valid regular expression', async () => {
    const configPath = path.join(temporaryDirectory, 'spirit.config.json');

    await writeFile(
      configPath,
      JSON.stringify({
        tokens: {
          fontReplacements: [
            { search: 'Inter', replace: 'Sans' },
            { search: '(', replace: 'x' },
          ],
        },
      }),
    );

    await expect(loadFontReplacements(configPath)).rejects.toThrow(/fontReplacements\[1\]\.search.*regular expression/);
  });

  it('should throw when tokens is not an object', async () => {
    const configPath = path.join(temporaryDirectory, 'spirit.config.json');

    await writeFile(configPath, JSON.stringify({ tokens: [] }));

    await expect(loadFontReplacements(configPath)).rejects.toThrow(/"tokens" must be an object/);
  });

  it('should wrap parse errors when reading an invalid config file', async () => {
    const configPath = path.join(temporaryDirectory, 'spirit.config.json');

    await writeFile(configPath, '{');

    await expect(loadFontReplacements(configPath)).rejects.toThrow(/Unable to read Spirit config/);
  });
});
