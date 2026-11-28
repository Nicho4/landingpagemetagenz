import fs from "node:fs";
import path from "node:path";
import { MemoriesGallery } from "./MemoriesGallery";

const IMAGES_DIR = path.join(process.cwd(), "public", "Images");
const MEMORY_FILE_PATTERN = /^memories(\d+)\.(webp|jpe?g|png)$/i;

// Scan public/Images at render/build time so adding memoriesN.* updates the gallery automatically.
function getMemoryPhotos(): string[] {
  let filenames: string[];
  try {
    filenames = fs.readdirSync(IMAGES_DIR);
  } catch {
    return [];
  }

  return filenames
    .map((name) => {
      const match = name.match(MEMORY_FILE_PATTERN);
      return match ? { name, num: parseInt(match[1], 10) } : null;
    })
    .filter((entry): entry is { name: string; num: number } => entry !== null)
    .sort((a, b) => a.num - b.num)
    .map((entry) => `/Images/${entry.name}`);
}

export function Memories() {
  const photos = getMemoryPhotos();
  return <MemoriesGallery photos={photos} />;
}
