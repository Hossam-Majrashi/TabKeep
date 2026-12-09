import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

/**
 * TabKeep never uses React's `dangerouslySetInnerHTML`. Replacing ReactDOM's
 * internal `domElement.innerHTML = key` fallback eliminates unsafe innerHTML
 * assignment warnings in Mozilla addons-linter while keeping the bundle
 * 100% reproducible from source.
 */
function stripReactDangerousInnerHtml() {
  return {
    name: 'strip-react-dangerous-inner-html',
    transform(code: string, id: string) {
      if (!id.includes('react-dom')) return null;
      if (!code.includes('domElement.innerHTML = key')) return null;
      return {
        code: code.replaceAll(
          'domElement.innerHTML = key',
          "(() => { throw new Error('dangerouslySetInnerHTML is disabled in TabKeep'); })()",
        ),
        map: null,
      };
    },
  };
}

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    plugins: [tailwindcss(), stripReactDangerousInnerHtml()],
  }),
  manifest: ({ browser }) => ({
    name: 'TabKeep',
    description:
      'Save open tabs into organized groups and restore them with one click.',
    homepage_url: 'https://hossam-majrashi.github.io/Works/',
    permissions: ['tabs', 'storage'],
    ...(browser === 'firefox'
      ? {
          developer: {
            name: 'Hossam Hassan Majrashi',
            url: 'https://hossam-majrashi.github.io/Works/',
          },
          browser_specific_settings: {
            gecko: {
              id: 'tabkeep@hossam-majrashi.github.io',
              strict_min_version: '140.0',
              data_collection_permissions: {
                required: ['none'],
              },
            },
            gecko_android: {
              strict_min_version: '142.0',
            },
          },
        }
      : {
          author: 'Hossam Hassan Majrashi <Hossam.Majrashi@gmail.com>',
        }),
  }),
});
