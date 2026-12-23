# Cluster (Panels)

First accessible cluster item (landing redirect target,).

- Docs: /docs/components/cluster
- Markdown: /ai/cluster.md
- Source: src/components/panels/Cluster.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add cluster
```

```tsx
import { Cluster } from 'filament-ui-react/components/panels/cluster';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| cluster * | `ClusterConfig` | — |
| activeItemId | `string` | — |
| onItemSelect | `(item: ClusterItem) => void` | — |
| onLandingRedirect | `(firstItem: ClusterItem) => void` | — |
| subNavigation | `ReactNode` | — |
| subNavigationPosition | `'start' \| 'end' \| 'top'` | — |
