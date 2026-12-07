// vite.config.js
import { defineConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import path from 'node:path';
import fs from 'node:fs';
import { GAME_OG_META } from './common/ogMeta/replayOgMeta.js';

const gameNames = ['pinatastack'];

// Read coreVersion from commonConfig.json to cache-bust common CSS links in HTML.
const COMMON_CONFIG_PATH = path.resolve(__dirname, 'common/env/commonConfig.json');
let CORE_VERSION = 'dev';
try {
  const commonConfig = JSON.parse(fs.readFileSync(COMMON_CONFIG_PATH, 'utf-8'));
  CORE_VERSION = commonConfig?.gameConfig?.coreVersion ?? CORE_VERSION;
} catch (error) {
  console.warn('Could not read coreVersion from commonConfig.json:', error.message);
}

// SINGLE CONTROL POINT (with env override)
const GAME_ID = process.env.GAME_ID || gameNames[0];
const BUILD_OUTPUT_ROOT = process.env.BUILD_OUTPUT_ROOT
  ? path.resolve(__dirname, process.env.BUILD_OUTPUT_ROOT)
  : path.resolve(__dirname, '../MSlots-FE-Build-PreDev');
// : path.resolve(__dirname, '../MSlots-FE-Build');
const GAME_BUILD_OUT_DIR = path.resolve(BUILD_OUTPUT_ROOT, GAME_ID);

const toPosix = (p) => p.split(path.sep).join('/');

const ASSETS_ROOT = process.env.ASSETS_ROOT
  ? path.resolve(__dirname, process.env.ASSETS_ROOT)
  : path.resolve(__dirname, '../Microslots-FE-Assets');
const GAME_ASSETS_ROOT = path.resolve(ASSETS_ROOT, GAME_ID);
const GAME_ASSETS_PATTERN = `${toPosix(GAME_ASSETS_ROOT)}/**/*`;
const GAME_ASSETS_IGNORE = `!${toPosix(GAME_ASSETS_ROOT)}/**/.DS_Store`;
const GAME_ASSETS_GAMEID_PATH = path.resolve(__dirname, `src/slots/${GAME_ID}/gameassets`);

const COMMON_ROOT = path.resolve(__dirname, 'common');
const COMMON_ROOT_BUILD = path.resolve(__dirname, `../${BUILD_OUTPUT_ROOT}/common_v2`);
const COMMON_BUILD_PATTERN = `${toPosix(COMMON_ROOT_BUILD)}/**/*`;
const COMMON_BUILD_IGNORE = `!${toPosix(COMMON_ROOT_BUILD)}/**/.DS_Store`;
const COMMON_PATTERN = `${toPosix(COMMON_ROOT)}/**/*`;
const COMMON_IGNORE = `!${toPosix(COMMON_ROOT)}/**/.DS_Store`;
const COMMON_ASSETS_ROOT = path.resolve(ASSETS_ROOT, 'common');
const COMMON_ASSETS_PATTERN = `${toPosix(COMMON_ASSETS_ROOT)}/**/*`;
const COMMON_ASSETS_IGNORE = `!${toPosix(COMMON_ASSETS_ROOT)}/**/.DS_Store`;
const SHOW_STATS_OVERLAY = false; // toggle FPS stats overlay
// Helper function to recursively copy directories
function copyDirRecursive(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const files = fs.readdirSync(src);

  files.forEach((file) => {
    const srcFile = path.join(src, file);
    const destFile = path.join(dest, file);

    if (fs.lstatSync(srcFile).isDirectory()) {
      copyDirRecursive(srcFile, destFile);
    } else {
      fs.copyFileSync(srcFile, destFile);
    }
  });
}

// Plugin to copy common assets to separate folder outside game folder (build only)
function copyCommonAssetsBuildPlugin() {
  return {
    name: 'copy-common-assets-build',
    apply: 'build',
    enforce: 'post',
    writeBundle() {
      try {
        const commonBuildRoot = path.join(BUILD_OUTPUT_ROOT, 'common_v2');

        // Ensure common folder exists
        fs.mkdirSync(commonBuildRoot, { recursive: true });

        // Copy contents of common code folder directly to common/
        const sourceCommonPath = COMMON_ROOT;
        if (fs.existsSync(sourceCommonPath)) {
          const files = fs.readdirSync(sourceCommonPath);
          files.forEach(file => {
            const srcFile = path.join(sourceCommonPath, file);
            const destFile = path.join(commonBuildRoot, file);
            if (fs.lstatSync(srcFile).isDirectory()) {
              copyDirRecursive(srcFile, destFile);
            } else {
              fs.copyFileSync(srcFile, destFile);
            }
          });
          console.log(`✓ Copied common code assets to ${commonBuildRoot}`);
        }

        // Copy contents of common game assets to common/
        const sourceCommonAssetsPath = COMMON_ASSETS_ROOT;
        if (fs.existsSync(sourceCommonAssetsPath)) {
          const files = fs.readdirSync(sourceCommonAssetsPath);
          files.forEach(file => {
            const srcFile = path.join(sourceCommonAssetsPath, file);
            const destFile = path.join(commonBuildRoot, file);
            if (fs.lstatSync(srcFile).isDirectory()) {
              copyDirRecursive(srcFile, destFile);
            } else {
              fs.copyFileSync(srcFile, destFile);
            }
          });
          console.log(`✓ Copied common game assets to ${commonBuildRoot}`);
        }
      } catch (error) {
        console.error('Error copying common assets:', error);
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const isDevBuild = mode === 'development';

  return {
    base: './',
    server: {
      host: true,
      port: 8002,
      open: '/index.html?token=dummy',
      fs: {
        allow: [path.resolve(__dirname), ASSETS_ROOT, GAME_ASSETS_ROOT, COMMON_ASSETS_ROOT, GAME_ASSETS_GAMEID_PATH],
      }
    },
    define: {
      APP_VERSION: JSON.stringify(process.env.npm_package_version),
      // optional: expose it to the app if you want to know which game is running
      __GAME_ID__: JSON.stringify(GAME_ID),
      __SHOW_STATS__: JSON.stringify(SHOW_STATS_OVERLAY),
      __IS_BUILD__: JSON.stringify(!isDevBuild),
      // coreVersion (from commonConfig.json) exposed to the app to cache-bust runtime fetches.
      __CORE_VERSION__: JSON.stringify(CORE_VERSION),
    },
    resolve: {
      preserveSymlinks: true, // keep symlinked asset folders resolving relative to project root
      alias: {
        // this alias points to ONE game folder based on GAME_ID
        '@game': path.resolve(__dirname, `src/slots/${GAME_ID}`),
        '@assets': GAME_ASSETS_ROOT,
        '@commonAssets': COMMON_ASSETS_ROOT,
        '@common': COMMON_ROOT,
        '@gameAssets': GAME_ASSETS_GAMEID_PATH,

        // your other aliases
        '@core': path.resolve(__dirname, 'src/corelib'),
        '@brand': path.resolve(__dirname, 'src/brandlib'),
        '@slots': path.resolve(__dirname, 'src/slots'),
        '@types': path.resolve(__dirname, 'src/types'),
      },
    },
    plugins: [
      viteStaticCopy({
        targets: [
          // Dev mode: copy common assets to game folder for development
          // Game-level gameassets - inside assets folder
          ...(isDevBuild ? [
            // Game-specific assets - inside assets folder
            {
              src: [`${toPosix(GAME_ASSETS_GAMEID_PATH)}/**/*`, `!${toPosix(GAME_ASSETS_GAMEID_PATH)}/**/.DS_Store`],
              dest: 'gameassets',
              rename: (_name, _ext, srcPath) => path.relative(GAME_ASSETS_GAMEID_PATH, srcPath),
            },
            {
              src: [GAME_ASSETS_PATTERN, GAME_ASSETS_IGNORE],
              dest: 'assets',
              rename: (_name, _ext, srcPath) => path.relative(GAME_ASSETS_ROOT, srcPath),
            },
            {
              src: [COMMON_ASSETS_PATTERN, COMMON_ASSETS_IGNORE],
              dest: 'assets/common',
              rename: (_name, _ext, srcPath) => path.relative(COMMON_ASSETS_ROOT, srcPath),
            },
            {
              src: [COMMON_PATTERN, COMMON_IGNORE],
              dest: 'assets',
              rename: (_name, _ext, srcPath) => path.relative(COMMON_ROOT, srcPath),
            },

          ] : [
            {
              src: [`${toPosix(GAME_ASSETS_GAMEID_PATH)}/**/*`, `!${toPosix(GAME_ASSETS_GAMEID_PATH)}/**/.DS_Store`],
              dest: 'gameassets',
              rename: (_name, _ext, srcPath) => path.relative(GAME_ASSETS_GAMEID_PATH, srcPath),
            },
            {
              src: [COMMON_PATTERN, COMMON_IGNORE],
              dest: '../common_v2',
              rename: (_name, _ext, srcPath) => path.relative(COMMON_ROOT, srcPath),
            },
          ]),
        ],
        watch: isDevBuild,
      }),
      // Inject Open Graph meta tags only for replay.html
      {
        name: 'inject-og-meta',
        transformIndexHtml(html, ctx) {
          const og = GAME_OG_META[GAME_ID];
          if (!og) return html;
          const isReplay = ctx?.filename?.endsWith('replay.html');
          if (!isReplay) return html;
          const ogTitle = 'Watch Game Replay';
          const ogTags = [
            `<meta property="og:type" content="website" />`,
            `<meta property="og:site_name" content="Microslot" />`,
            `<meta property="og:title" content="${ogTitle}" />`,
            `<meta property="og:image" content="${og.image}" />`,
            `<meta property="og:image:secure_url" content="${og.image}" />`,
            `<meta property="og:image:type" content="image/png" />`,
            `<meta property="og:image:width" content="1024" />`,
            `<meta property="og:image:height" content="1024" />`,
            `<meta property="og:image:alt" content="${og.imageAlt}" />`,
            `<meta name="twitter:card" content="summary_large_image" />`,
            `<meta name="twitter:title" content="${ogTitle}" />`,
            `<meta name="twitter:image" content="${og.image}" />`,
            `<meta name="twitter:image:alt" content="${og.imageAlt}" />`,
          ].join('\n    ');
          return html.replace('</head>', `    ${ogTags}\n  </head>`);
        },
      },
      // Append coreVersion (from commonConfig.json) to common CSS links so a
      // redeploy invalidates the browser/CDN cache for changed stylesheets.
      {
        name: 'version-css-links',
        transformIndexHtml(html) {
          return html.replace(/href="([^"]+\.css)"/g, `href="$1?v=${CORE_VERSION}"`);
        },
      },
      // // Build mode only: copy common assets to separate folder outside game
      ...(!isDevBuild ? [] : []),
      // Transform HTML during build to fix paths
      ...(!isDevBuild ? [{
        name: 'transform-html-paths',
        transformIndexHtml(html) {
          // Replace assets/panel/ and assets/broadcast/ with ../common_v2/
          html = html.replace(/src="assets\/panel\//g, 'src="../common_v2/panel/');
          html = html.replace(/href="assets\/panel\//g, 'href="../common_v2/panel/');
          html = html.replace(/src="assets\/broadcast\//g, 'src="../common_v2/broadcast/');
          html = html.replace(/href="assets\/broadcast\//g, 'href="../common_v2/broadcast/');
          html = html.replace(/src="assets\/scripts\//g, 'src="../common_v2/scripts/');

          // Replace /assets/ with ./assets/
          html = html.replace(/src="\/assets\//g, 'src="../common_v2/');
          html = html.replace(/href="\/assets\//g, 'href="../common_v2/');

          html = html.replace(/src="\/assets\/common\//g, 'src="../assets/common/');
          html = html.replace(/href="\/assets\/common\//g, 'href="../assets/common/');
          return html;
        }
      }] : []),
    ],
    build: {
      minify: isDevBuild ? false : 'terser',
      terserOptions: {
        keep_classnames: true,
        keep_fnames: true,
      },
      outDir: GAME_BUILD_OUT_DIR,
      emptyOutDir: true,
      rollupOptions: {
        input: {
          index: path.resolve(__dirname, 'index.html'),
          replay: path.resolve(__dirname, 'replay.html'),
        },
        output: {
          entryFileNames: 'assets/index-canvas.js',
        },
      },
    },
  };
});