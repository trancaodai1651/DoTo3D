import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { LocalizedText } from '../mvc/models/toolRegistry.model';

export interface IsolatedPageModule {
  id: string;
  name: LocalizedText;
  paths: readonly string[];
  Component: LazyExoticComponent<ComponentType>;
}

/**
 * Isolated Page Module Registry.
 * Each page is dynamically imported and mounted inside its own ModuleBoundary
 * so a runtime fault or code change in one module never impacts other modules.
 */
export const ISOLATED_PAGE_MODULES: readonly IsolatedPageModule[] = [
  {
    id: 'dashboard',
    name: { en: 'Dashboard', vi: 'Bảng điều khiển' },
    paths: ['/', '/admin'],
    Component: lazy(() => import('./dashboard')),
  },
  {
    id: 'downloads',
    name: { en: 'Downloads', vi: 'Tải ứng dụng' },
    paths: ['/downloads'],
    Component: lazy(() => import('./downloads')),
  },
  {
    id: 'makerworld',
    name: { en: 'MakerWorld China', vi: 'MakerWorld China' },
    paths: ['/makerworld', '/admin/makerworld'],
    Component: lazy(() => import('./makerworld')),
  },
  {
    id: 'clicker-lab',
    name: { en: 'Clicker Lab', vi: 'Clicker Lab' },
    paths: ['/clicker', '/admin/clicker'],
    Component: lazy(() => import('./clicker-lab')),
  },
  {
    id: 'clicker-generator',
    name: { en: 'Clicker Generator', vi: 'Clicker Generator' },
    paths: ['/Clicker-Generator'],
    Component: lazy(() => import('./clicker-generator')),
  },
  {
    id: 'pet-clicker',
    name: { en: 'Pet Clicker Keychain', vi: 'Clicker Móc Khóa Thú' },
    paths: ['/pet-clicker'],
    Component: lazy(() => import('./pet-clicker')),
  },
  {
    id: 'mekey-studio',
    name: { en: 'MeKey Studio', vi: 'MeKey Studio' },
    paths: ['/mekey-studio', '/admin/mekey-studio'],
    Component: lazy(() => import('./mekey-studio')),
  },
  {
    id: 'multi-color',
    name: { en: 'Multi Color', vi: 'Multi Color' },
    paths: ['/multi-color', '/admin/multi-color'],
    Component: lazy(() => import('./multi-color')),
  },
  {
    id: 'svg-layers',
    name: { en: 'SVG Layers', vi: 'SVG Layers' },
    paths: ['/svg-layers', '/admin/svg-layers'],
    Component: lazy(() => import('./svg-layers')),
  },
  {
    id: 'image-vectorizer',
    name: { en: 'Image Vectorizer', vi: 'Chuyển ảnh Vector' },
    paths: ['/image-vectorizer', '/admin/image-vectorizer'],
    Component: lazy(() => import('./image-vectorizer')),
  },
  {
    id: 'flex-keychain',
    name: { en: 'Flex Keychain Text', vi: 'Flex Keychain Text' },
    paths: ['/flex-keychain', '/admin/flex-keychain'],
    Component: lazy(() => import('./flex-keychain')),
  },
  {
    id: 'flex-organizer',
    name: { en: 'Flex Organizer', vi: 'Flex Organizer' },
    paths: ['/flex-organizer', '/admin/flex-organizer'],
    Component: lazy(() => import('./flex-organizer')),
  },
  {
    id: 'flex-lamp',
    name: { en: 'Flex Lamp', vi: 'Flex Lamp' },
    paths: ['/flex-lamp', '/admin/flex-lamp'],
    Component: lazy(() => import('./flex-lamp')),
  },
  {
    id: 'parametric-model-maker',
    name: { en: 'Model Maker', vi: 'Model Maker' },
    paths: ['/parametric-model-maker', '/admin/parametric-model-maker'],
    Component: lazy(() => import('./parametric-model-maker')),
  },
] as const;
