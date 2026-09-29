export interface ToolInfo {
  path: string;
  name: string;
  description: string;
  icon: 'compress' | 'resize' | 'convert' | 'stack';
}

export const TOOLS: ToolInfo[] = [
  { path: '/compress-image', name: 'Compress Image', description: 'Shrink JPG, PNG, WebP and AVIF files without visible quality loss.', icon: 'compress' },
  { path: '/image-resizer', name: 'Image Resizer', description: 'Resize by exact pixels, percentage or common presets.', icon: 'resize' },
  { path: '/jpg-to-webp', name: 'JPG to WebP', description: 'Convert JPG photos to WebP for smaller, faster web pages.', icon: 'convert' },
  { path: '/png-to-webp', name: 'PNG to WebP', description: 'Convert PNG to WebP and keep transparency.', icon: 'convert' },
  { path: '/webp-to-jpg', name: 'WebP to JPG', description: 'Turn WebP images into universally compatible JPGs.', icon: 'convert' },
  { path: '/image-to-jpg', name: 'Image to JPG', description: 'Convert PNG, WebP, AVIF, GIF or BMP to JPG.', icon: 'convert' },
  { path: '/bulk-image-compressor', name: 'Bulk Compressor', description: 'Compress dozens of images at once and download a ZIP.', icon: 'stack' },
];

export const CONVERTERS = TOOLS.filter((t) => t.icon === 'convert');

export function tool(path: string): ToolInfo {
  return TOOLS.find((t) => t.path === path)!;
}
