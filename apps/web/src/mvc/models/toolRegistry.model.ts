export type ToolCategoryId =
  | 'all'
  | 'keychains'
  | 'vector'
  | 'parametric'
  | 'lighting'
  | 'library';

export type ToolIconId =
  | 'download'
  | 'wand'
  | 'key'
  | 'paw'
  | 'palette'
  | 'layers'
  | 'scan-vector'
  | 'type'
  | 'organizer'
  | 'lamp'
  | 'code-model';

export interface LocalizedText {
  en: string;
  vi: string;
}

export interface ToolCategory {
  id: ToolCategoryId;
  label: LocalizedText;
  description: LocalizedText;
}

export interface ToolDefinition {
  id: string;
  to: string;
  aliases: string[];
  mark: string;
  icon: ToolIconId;
  category: Exclude<ToolCategoryId, 'all'>;
  name: LocalizedText;
  description: LocalizedText;
  badges: string[];
  featured?: boolean;
  keywords: string[];
}

export const TOOL_CATEGORIES: readonly ToolCategory[] = [
  {
    id: 'all',
    label: { en: 'All Modules', vi: 'Tất cả Module' },
    description: {
      en: 'Every isolated 3D creation workspace in DoTo3D.',
      vi: 'Toàn bộ module thiết kế và xuất file 3D trong DoTo3D.',
    },
  },
  {
    id: 'keychains',
    label: { en: 'Clickers & Keychains', vi: 'Clicker & Móc khóa' },
    description: {
      en: 'MX switch clickers, batch text keychains, and articulated keychain builders.',
      vi: 'Clicker switch MX, móc khóa chữ hàng loạt và móc khóa khớp nối.',
    },
  },
  {
    id: 'vector',
    label: { en: 'Color & Vector Layers', vi: 'Đa màu & Vector SVG' },
    description: {
      en: 'Multi-color AMS layer splitting, SVG region extrusion, and bitmap vectorizing.',
      vi: 'Tách lớp in nhiều màu AMS, dựng khối SVG và chuyển ảnh sang vector.',
    },
  },
  {
    id: 'parametric',
    label: { en: 'Parametric & OpenSCAD', vi: 'Tham số & OpenSCAD' },
    description: {
      en: 'OpenSCAD wavy text model maker and exact-dimension modular organizers.',
      vi: 'Model Maker OpenSCAD chữ lượn sóng và khay chia ngăn theo kích thước.',
    },
  },
  {
    id: 'lighting',
    label: { en: 'Lighting & Shades', vi: 'Đèn & Chao đèn' },
    description: {
      en: 'Printable lamp shades from patterns, images, or imported STL/OBJ meshes.',
      vi: 'Tạo chao đèn in 3D từ hoa văn, ảnh đơn sắc hoặc mô hình 3D nhập vào.',
    },
  },
  {
    id: 'library',
    label: { en: 'Model Library', vi: 'Kho mẫu 3MF' },
    description: {
      en: 'Inspect MakerWorld China print profiles and download native 3MF files.',
      vi: 'Xem cấu hình bàn in MakerWorld China và tải trực tiếp file 3MF.',
    },
  },
] as const;

export const TOOL_REGISTRY: readonly ToolDefinition[] = [
  {
    id: 'makerworld',
    to: '/makerworld',
    aliases: ['/admin/makerworld'],
    mark: 'MW',
    icon: 'download',
    category: 'library',
    name: { en: 'MakerWorld China', vi: 'MakerWorld China' },
    description: {
      en: 'Browse China model links, inspect print profiles, materials and download 3MF files.',
      vi: 'Dán liên kết mẫu MakerWorld China, xem cấu hình bàn in, vật tư và tải file 3MF.',
    },
    badges: ['3MF', 'Profiles', 'CN'],
    featured: true,
    keywords: ['makerworld', 'china', 'bambu', '3mf', 'download', 'tai mau'],
  },
  {
    id: 'clicker-lab',
    to: '/clicker',
    aliases: ['/admin/clicker'],
    mark: 'CL',
    icon: 'wand',
    category: 'keychains',
    name: { en: 'Clicker Lab', vi: 'Clicker Lab' },
    description: {
      en: 'Turn images, SVG vectors, icons and text into printable MX switch clicker models.',
      vi: 'Biến hình ảnh, vector SVG, icon và chữ thành mô hình clicker switch MX sẵn sàng in.',
    },
    badges: ['3MF / STL', 'Multi-Color'],
    featured: true,
    keywords: ['clicker', 'mx', 'switch', 'keycap', 'image', 'svg', 'moc khoa'],
  },
  {
    id: 'clicker-generator',
    to: '/Clicker-Generator',
    aliases: [],
    mark: 'CG',
    icon: 'wand',
    category: 'keychains',
    name: { en: 'Clicker Generator', vi: 'Clicker Generator' },
    description: {
      en: 'Reference studio layout to prepare artwork and generate printable clicker geometry.',
      vi: 'Giao diện xưởng chuẩn hóa giúp chuẩn bị ảnh và tạo khối clicker in 3D nhanh chóng.',
    },
    badges: ['3MF / STL', 'Reference'],
    keywords: ['clicker', 'generator', 'reference', 'keycap'],
  },
  {
    id: 'pet-clicker',
    to: '/pet-clicker',
    aliases: [],
    mark: 'PC',
    icon: 'paw',
    category: 'keychains',
    name: { en: 'Pet Clicker Keychain', vi: 'Clicker Móc Khóa Thú' },
    description: {
      en: 'Create a personalized MX clicker with a pet face, raised name and ring hole.',
      vi: 'Tạo móc khóa clicker switch MX với mặt thú, tên nổi và lỗ gắn khoen.',
    },
    badges: ['3MF / STL', 'MX'],
    featured: true,
    keywords: ['goat', 'hedgehog', 'pony', 'cat', 'rabbit', 'bear', 'de', 'nhim', 'ngua', 'meo', 'tho', 'gau', 'moc khoa thu', 'switch'],
  },
  {
    id: 'mekey-studio',
    to: '/mekey-studio',
    aliases: ['/admin/mekey-studio'],
    mark: 'MK',
    icon: 'key',
    category: 'keychains',
    name: { en: 'MeKey Studio', vi: 'MeKey Studio' },
    description: {
      en: 'Batch-create custom multi-color text keychains with curated fonts, borders and bed packing.',
      vi: 'Tạo hàng loạt móc khóa chữ đa màu với bộ font chọn lọc, viền nổi và xếp bàn in tự động.',
    },
    badges: ['3MF', 'Batch', 'Fonts'],
    featured: true,
    keywords: ['mekey', 'keychain', 'name', 'moc khoa', 'chu', 'ten', 'batch'],
  },
  {
    id: 'flex-keychain',
    to: '/flex-keychain',
    aliases: ['/admin/flex-keychain'],
    mark: 'FK',
    icon: 'type',
    category: 'keychains',
    name: { en: 'Flex Keychain Text', vi: 'Flex Keychain Text' },
    description: {
      en: 'Build modular or compact articulated keychains with custom legends and rings.',
      vi: 'Tạo móc khóa khớp nối linh hoạt hoặc nhỏ gọn với chữ nổi và khoen treo.',
    },
    badges: ['Articulated', 'STL / 3MF'],
    keywords: ['flex', 'keychain', 'text', 'moc khoa', 'khop noi'],
  },
  {
    id: 'multi-color',
    to: '/multi-color',
    aliases: ['/admin/multi-color'],
    mark: 'MC',
    icon: 'palette',
    category: 'vector',
    name: { en: 'Multi Color', vi: 'Multi Color' },
    description: {
      en: 'Split flat-color raster artwork into clean, printable multi-filament 3D layers.',
      vi: 'Tách ảnh màu phẳng thành các lớp hình học sắc nét phục vụ in nhiều màu AMS.',
    },
    badges: ['AMS', 'Layers', '3MF'],
    keywords: ['multi', 'color', 'ams', 'filament', 'da mau', 'tach mau'],
  },
  {
    id: 'svg-layers',
    to: '/svg-layers',
    aliases: ['/admin/svg-layers'],
    mark: 'SV',
    icon: 'layers',
    category: 'vector',
    name: { en: 'SVG Layers', vi: 'SVG Layers' },
    description: {
      en: 'Separate SVG paths and regions into individually extruded printable model layers.',
      vi: 'Tách các vùng vector SVG thành từng lớp khối 3D với độ dày và màu độc lập.',
    },
    badges: ['SVG', 'Extrude', '3MF'],
    keywords: ['svg', 'vector', 'layers', 'extrude', 'lop'],
  },
  {
    id: 'image-vectorizer',
    to: '/image-vectorizer',
    aliases: ['/admin/image-vectorizer'],
    mark: 'IV',
    icon: 'scan-vector',
    category: 'vector',
    name: { en: 'Image Vectorizer', vi: 'Chuyển ảnh Vector' },
    description: {
      en: 'Trace bitmap images into crisp clean SVG contours ready for 3D extrusion.',
      vi: 'Chuyển ảnh PNG/JPG thành đường vector SVG sắc nét sẵn sàng dựng khối 3D.',
    },
    badges: ['Trace', 'SVG'],
    keywords: ['vectorizer', 'trace', 'png', 'svg', 'chuyen anh'],
  },
  {
    id: 'parametric-model-maker',
    to: '/parametric-model-maker',
    aliases: ['/admin/parametric-model-maker'],
    mark: 'PM',
    icon: 'code-model',
    category: 'parametric',
    name: { en: 'Model Maker (OpenSCAD)', vi: 'Model Maker (OpenSCAD)' },
    description: {
      en: 'Customize wavy 3D text, edit live OpenSCAD code with bundled fonts and export 3MF/STL.',
      vi: 'Tùy biến chữ 3D lượn sóng, chỉnh sửa mã OpenSCAD trực tiếp kèm kho font và xuất 3MF/STL.',
    },
    badges: ['OpenSCAD', 'Wavy Text', '3MF'],
    featured: true,
    keywords: ['openscad', 'scad', 'wavy', 'text', 'code', 'model maker'],
  },
  {
    id: 'flex-organizer',
    to: '/flex-organizer',
    aliases: ['/admin/flex-organizer'],
    mark: 'FO',
    icon: 'organizer',
    category: 'parametric',
    name: { en: 'Flex Organizer', vi: 'Flex Organizer' },
    description: {
      en: 'Design modular drawer and desk organizers with exact millimeter dimensions and dividers.',
      vi: 'Thiết kế khay chia ngăn bàn làm việc và ngăn kéo theo đúng kích thước milimet.',
    },
    badges: ['Parametric', 'Dividers'],
    keywords: ['organizer', 'tray', 'divider', 'khay', 'ngan keo'],
  },
  {
    id: 'flex-lamp',
    to: '/flex-lamp',
    aliases: ['/admin/flex-lamp'],
    mark: 'FL',
    icon: 'lamp',
    category: 'lighting',
    name: { en: 'Flex Lamp', vi: 'Flex Lamp' },
    description: {
      en: 'Create printable lamp shades from procedural patterns, monochrome images or STL/OBJ models.',
      vi: 'Tạo chao đèn in 3D từ họa tiết tham số, ảnh đơn sắc hoặc mô hình STL / OBJ nhập vào.',
    },
    badges: ['MH001', 'STL / 3MF'],
    keywords: ['flex', 'lamp', 'shade', 'mh001', 'chao den', 'pattern'],
  },
] as const;

export function normalizeRoutePath(pathname: string): string {
  const cleaned = pathname.trim().replace(/\/+$/, '');
  return cleaned || '/';
}

export function findToolByPath(pathname: string): ToolDefinition | undefined {
  const normalized = normalizeRoutePath(pathname);
  return TOOL_REGISTRY.find((tool) => {
    if (normalizeRoutePath(tool.to) === normalized) return true;
    return tool.aliases.some((alias) => {
      const normalizedAlias = normalizeRoutePath(alias);
      return (
        normalized === normalizedAlias ||
        normalized.startsWith(`${normalizedAlias}/`)
      );
    });
  });
}

export interface ToolFilterOptions {
  query?: string;
  category?: ToolCategoryId;
  onlyPinned?: boolean;
  pinnedIds?: readonly string[];
}

export function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function filterTools(
  tools: readonly ToolDefinition[],
  options: ToolFilterOptions,
): ToolDefinition[] {
  const category = options.category ?? 'all';
  const query = normalizeSearchText(options.query ?? '');
  const pinnedSet = new Set(options.pinnedIds ?? []);

  return tools.filter((tool) => {
    if (category !== 'all' && tool.category !== category) return false;
    if (options.onlyPinned && !pinnedSet.has(tool.id)) return false;
    if (!query) return true;

    const haystack = normalizeSearchText(
      [
        tool.id,
        tool.mark,
        tool.name.en,
        tool.name.vi,
        tool.description.en,
        tool.description.vi,
        ...tool.badges,
        ...tool.keywords,
      ].join(' '),
    );

    return haystack.includes(query);
  });
}

export function getCategoryCounts(
  tools: readonly ToolDefinition[],
): Record<ToolCategoryId, number> {
  const counts: Record<ToolCategoryId, number> = {
    all: tools.length,
    keychains: 0,
    vector: 0,
    parametric: 0,
    lighting: 0,
    library: 0,
  };
  for (const tool of tools) {
    counts[tool.category] += 1;
  }
  return counts;
}
