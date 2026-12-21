export function getHandleDocumentSize(
  pixelSize: number,
  screenScale: number,
): number {
  if (!Number.isFinite(pixelSize) || pixelSize <= 0) {
    return 0;
  }

  if (!Number.isFinite(screenScale) || screenScale <= 0) {
    return pixelSize;
  }

  return pixelSize / screenScale;
}
