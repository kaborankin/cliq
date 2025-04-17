// Add a utility for consistent image error handling

export function handleImageError(event: React.SyntheticEvent<HTMLImageElement, Event>, fallbackSrc: string): void {
  const img = event.currentTarget;
  if (img.src !== fallbackSrc) {
    img.src = fallbackSrc;
  }
}
