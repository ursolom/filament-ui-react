/** Package-manager install commands shown on every component page. */
export const PACKAGE_MANAGERS = [
  { id: 'npm', command: (pkg: string) => `npm install ${pkg}` },
  { id: 'bun', command: (pkg: string) => `bun add ${pkg}` },
  { id: 'pnpm', command: (pkg: string) => `pnpm add ${pkg}` },
  { id: 'yarn', command: (pkg: string) => `yarn add ${pkg}` },
] as const;

export const installCommand = (manager: string, pkg = 'filament-ui-react') =>
  PACKAGE_MANAGERS.find((m) => m.id === manager)?.command(pkg) ??
  `npm install ${pkg}`;
