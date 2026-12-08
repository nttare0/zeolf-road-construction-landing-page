import manifest from "./responsiveImages.json";

/** Available widths are generated from the original image dimensions. */
export function imageSrcSet(src: string): string | undefined {
  const variants = (manifest as unknown as Record<string, [string, number][]>)[src];
  return variants?.map(([url, width]) => `${url} ${width}w`).join(", ");
}
