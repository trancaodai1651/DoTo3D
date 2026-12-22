import {
  Box,
  Code2,
  Download,
  KeyRound,
  LampCeiling,
  Layers3,
  Palette,
  PawPrint,
  ScanLine,
  SquareStack,
  Type,
  WandSparkles,
} from 'lucide-react';
import type { ToolIconId } from '../models/toolRegistry.model';

const ICON_MAP: Record<ToolIconId, typeof Box> = {
  download: Download,
  wand: WandSparkles,
  key: KeyRound,
  paw: PawPrint,
  palette: Palette,
  layers: Layers3,
  'scan-vector': ScanLine,
  type: Type,
  organizer: SquareStack,
  lamp: LampCeiling,
  'code-model': Code2,
};

export function ToolIcon({
  icon,
  size = 18,
  className,
}: {
  icon: ToolIconId;
  size?: number;
  className?: string;
}) {
  const IconComponent = ICON_MAP[icon] ?? Box;
  return <IconComponent size={size} className={className} aria-hidden="true" />;
}
