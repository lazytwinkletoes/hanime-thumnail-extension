import fs from 'node:fs';

/**
 * After changing, please reload the extension at `chrome://extensions`
 * @type {chrome.runtime.ManifestV3}
 */
const manifest = {
  manifest_version: 3,
  default_locale: 'en',
  name: 'Hanime Thumbnail Preview',
  version: '1.0',
  description:
    'View video previews on mouse hover on videos, currenly only works on "hanime.tv/search" path, planning to expand to other paths',
  host_permissions: ['https://hanime.tv/*'],
  permissions: ['storage'],
  action: {
    default_popup: 'popup/index.html',
    default_icon: 'hanime1.png',
  },
  icons: {
    128: 'hanime1.png',
  },
  content_scripts: [
    {
      matches: ['https://hanime.tv/*'],
      js: ['content-ui/index.iife.js'],
      css: ['content.css', 'content-ui.css'], // public folder
    },
  ],
  web_accessible_resources: [
    {
      resources: ['*.js'],
      matches: ['*://hanime.tv/*'],
    },
  ],
};

export default manifest;
