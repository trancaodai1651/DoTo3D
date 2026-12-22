import { useMemo, useState } from 'react';
import {
  filterTools,
  getCategoryCounts,
  TOOL_CATEGORIES,
  TOOL_REGISTRY,
  type ToolCategoryId,
} from '../models/toolRegistry.model';
import { useAppShellController } from './useAppShellController';

export type DashboardDensity = 'comfortable' | 'compact';

export function useDashboardController() {
  const { pinnedToolIds, pinnedTools, recentTools, isPinned, togglePin } =
    useAppShellController();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ToolCategoryId>('all');
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [density, setDensity] = useState<DashboardDensity>('comfortable');

  const categoryCounts = useMemo(() => getCategoryCounts(TOOL_REGISTRY), []);

  const filteredTools = useMemo(
    () =>
      filterTools(TOOL_REGISTRY, {
        query,
        category,
        onlyPinned,
        pinnedIds: pinnedToolIds,
      }),
    [query, category, onlyPinned, pinnedToolIds],
  );

  const featuredTools = useMemo(
    () => TOOL_REGISTRY.filter((tool) => tool.featured),
    [],
  );

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setOnlyPinned(false);
  };

  return {
    categories: TOOL_CATEGORIES,
    categoryCounts,
    totalTools: TOOL_REGISTRY.length,
    query,
    setQuery,
    category,
    setCategory,
    onlyPinned,
    setOnlyPinned,
    density,
    setDensity,
    filteredTools,
    featuredTools,
    pinnedTools,
    recentTools,
    isPinned,
    togglePin,
    hasActiveFilter: Boolean(query.trim() || category !== 'all' || onlyPinned),
    resetFilters,
  };
}
