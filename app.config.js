// Gives every Android build made on GitHub a higher number, so it installs over the last one.
module.exports = ({ config }) => ({ ...config, android: { ...config.android, versionCode: Number(process.env.GITHUB_RUN_NUMBER) || 1 } });
