import {Config} from '@remotion/cli/config';
import {existsSync} from 'fs';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);

// The sandbox has no system Chrome. A headless Chromium binary is extracted
// from the @sparticuz/chromium npm package (see scripts/ensure-browser.mjs).
const chromium = '/tmp/chromium';
if (existsSync(chromium)) {
  Config.setBrowserExecutable(chromium);
}

// Running as root inside a container needs the sandbox disabled.
Config.setChromiumFlags({
  'no-sandbox': true,
  'disable-setuid-sandbox': true,
  'disable-dev-shm-usage': true,
  'disable-gpu': true,
});

export {};
