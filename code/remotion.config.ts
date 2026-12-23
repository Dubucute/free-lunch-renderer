import {Config} from '@remotion/cli/config';
import path from 'path';
Config.setChromiumOpenGlRenderer('angle');
// "@story" = src/story (the film: shots, staging, props, light)
Config.overrideWebpackConfig((c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(process.cwd(), 'src/story')}}}));
