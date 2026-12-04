export function isOfflineRuntime(): boolean {
  if (typeof document !== 'undefined' && document.body?.dataset?.offline === '1') {
    return true;
  }
  return typeof window !== 'undefined' && window.location?.protocol === 'file:';
}

export function resolveAppRoute(basePath: string, offline: boolean, route: string): string {
  const clean = route.startsWith('/') ? route.slice(1) : route;
  if (!offline) {
    return clean === '' ? basePath : `${basePath}${clean}`;
  }
  if (clean === '') return `${basePath}index.html`;
  if (clean.endsWith('.html')) return `${basePath}${clean}`;
  if (clean.endsWith('/')) return `${basePath}${clean}index.html`;
  return `${basePath}${clean}/index.html`;
}
