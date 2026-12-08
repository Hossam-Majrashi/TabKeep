import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    plugins: [tailwindcss()],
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
              strict_min_version: '109.0',
              data_collection_permissions: {
                required: ['none'],
              },
            },
          },
        }
      : {
          author: 'Hossam Hassan Majrashi <Hossam.Majrashi@gmail.com>',
        }),
  }),
});
