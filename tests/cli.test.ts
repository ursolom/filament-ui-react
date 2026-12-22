/**
 * CLI (shadcn-style add): copies only the needed component source +
 * transitive deps into a temp project.
 */
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const cli = join(root, 'bin/cli.mjs');

function run(cwd: string, args: string[]): string {
  return execFileSync('node', [cli, ...args], {
    cwd,
    encoding: 'utf8',
  });
}

function tempProject(): string {
  const dir = mkdtempSync(join(tmpdir(), 'filament-cli-'));
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'proj', dependencies: { react: '^19.0.0' } }),
  );
  return dir;
}

function listFiles(dir: string, base = dir): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(abs, base));
    else out.push(abs.slice(base.length + 1));
  }
  return out.sort();
}

beforeAll(() => {
  execFileSync('node', [join(root, 'scripts/generate-registry.mjs')], {
    cwd: root,
    encoding: 'utf8',
  });
}, 60_000);

describe('filament-ui-react CLI', () => {
  it('init writes config + tokens', () => {
    const proj = tempProject();
    const out = run(proj, ['init']);
    expect(out).toContain('Initialized');
    const config = JSON.parse(
      readFileSync(join(proj, 'filament-ui-react.json'), 'utf8'),
    );
    expect(config.dir).toBe('src/components/filament-ui-react');
    expect(
      existsSync(
        join(proj, 'src/components/filament-ui-react/tokens/tokens.css'),
      ),
    ).toBe(true);
  });

  it('add button copies only button + its deps', () => {
    const proj = tempProject();
    run(proj, ['init']);
    const out = run(proj, ['add', 'button', '--no-install']);
    expect(out).toContain('@heroicons/react');
    const files = listFiles(join(proj, 'src'));
    expect(files).toContain(
      'components/filament-ui-react/components/primitives/Button.tsx',
    );
    expect(files).toContain(
      'components/filament-ui-react/components/primitives/icon-registry.ts',
    );
    expect(files).toContain(
      'components/filament-ui-react/tokens/tokens.css',
    );
    // Nothing from other categories, no editors/tables/forms.
    expect(files.some((f) => f.includes('/forms/'))).toBe(false);
    expect(files.some((f) => f.includes('/tables/'))).toBe(false);
    expect(files.length).toBeLessThan(15);
    // Icon registry pruned well below the full core registry.
    const registry = readFileSync(
      join(
        proj,
        'src/components/filament-ui-react/components/primitives/icon-registry.ts',
      ),
      'utf8',
    );
    const full = readFileSync(
      join(root, 'src/components/primitives/icon-registry.ts'),
      'utf8',
    );
    expect(registry.length).toBeLessThan(full.length);
    const config = JSON.parse(
      readFileSync(join(proj, 'filament-ui-react.json'), 'utf8'),
    );
    expect(config.installed).toEqual(['button']);
  });

  it('add text-input brings field chrome, not the whole forms category', () => {
    const proj = tempProject();
    const out = run(proj, ['add', 'text-input', '--no-install']);
    expect(out).toContain('TextInput');
    const files = listFiles(join(proj, 'src'));
    expect(
      files.some((f) => f.endsWith('components/forms/TextInput.tsx')),
    ).toBe(true);
    expect(
      files.some((f) => f.endsWith('components/forms/FieldWrapper.tsx')),
    ).toBe(true);
    expect(files.some((f) => f.includes('RichEditor'))).toBe(false);
    expect(files.some((f) => f.includes('FileUpload'))).toBe(false);
    expect(files.some((f) => f.includes('filepond'))).toBe(false);
    expect(out).not.toContain('filepond');
  });

  it('add forms category installs every form field + editor deps', () => {
    const proj = tempProject();
    const out = run(proj, ['add', 'forms', '--no-install']);
    const files = listFiles(join(proj, 'src'));
    for (const name of ['TextInput', 'Select', 'FileUpload', 'RichEditor', 'Repeater']) {
      expect(
        files.some((f) => f.endsWith(`components/forms/${name}.tsx`)),
        name,
      ).toBe(true);
    }
    expect(out).toContain('filepond');
    const config = JSON.parse(
      readFileSync(join(proj, 'filament-ui-react.json'), 'utf8'),
    );
    expect(config.installed).toContain('file-upload');
    expect(config.installed.length).toBeGreaterThan(30);
  });

  it('add hooks brings adapters, not components', () => {
    const proj = tempProject();
    run(proj, ['add', 'hooks', '--no-install']);
    const files = listFiles(join(proj, 'src'));
    expect(files.some((f) => f.endsWith('filament-ui-react/hooks.ts'))).toBe(true);
    expect(files.some((f) => f.endsWith('filament-ui-react/adapters.ts'))).toBe(true);
    expect(files.some((f) => f.includes('FileUpload'))).toBe(false);
  });

  it('copied imports resolve inside the copied tree (no barrel imports)', () => {
    const proj = tempProject();
    run(proj, ['add', 'data-table', '--no-install']);
    const base = join(proj, 'src/components/filament-ui-react');
    const files = listFiles(base).filter((f) => /\.(ts|tsx)$/.test(f));
    for (const rel of files) {
      const text = readFileSync(join(base, rel), 'utf8');
      // Barrel imports were rewritten to direct modules.
      expect(text, rel).not.toMatch(/from '\.\.\/(primitives|actions|notifications|forms|schemas)'/);
      for (const match of text.matchAll(/from '(\.[^']+)'/g)) {
        const spec = match[1];
        const target = join(base, rel, '..', spec);
        const candidates = [
          target,
          `${target}.ts`,
          `${target}.tsx`,
          `${target}.css`,
          join(target, 'index.ts'),
        ];
        expect(
          candidates.some((candidate) => existsSync(candidate)),
          `${rel} -> ${spec}`,
        ).toBe(true);
      }
    }
  });

  it('list shows categories and components', () => {
    const proj = tempProject();
    const out = run(proj, ['list', 'primitives']);
    expect(out).toContain('button');
    expect(out).toContain('Button');
  });
});
