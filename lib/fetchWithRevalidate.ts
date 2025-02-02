export async function fetchWithRevalidate(url: string, options: RequestInit = {}) {
  return fetch(url, {
    ...options,
    next: { 
      revalidate: 3600 // Revalidate every hour
    }
  });
}