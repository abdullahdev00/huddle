const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Enable package exports for Firebase v10/v11/v12 & pnpm subpaths
config.resolver.unstable_enablePackageExports = true;
if (!config.resolver.sourceExts.includes('mjs')) {
  config.resolver.sourceExts.push('mjs', 'cjs');
}

module.exports = config;
