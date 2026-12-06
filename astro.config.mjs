import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
const release = JSON.parse(readFileSync(new URL('./release.json', import.meta.url), 'utf8'));
if (release.public) {
  if (!release.site || !/^https:\/\/[^/]+\/$/.test(release.site) || !release.publisher || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(release.email) || !release.disclosure?.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(release.catalogLastmod) || release.dataReviewed !== true || release.conflictReviewed !== true) {
    throw new Error('Public build requires confirmed HTTPS site, publisher, editorial email, data and conflict review.');
  }
}
export default defineConfig({ output: 'static', trailingSlash: 'always', ...(release.public ? { site: release.site } : {}), devToolbar: { enabled: false } });


