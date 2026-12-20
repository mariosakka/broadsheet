import { execFileSync } from 'node:child_process';

execFileSync('git', ['config', 'core.hooksPath', 'scripts/hooks'], { stdio: 'inherit' });
console.log('core.hooksPath set to scripts/hooks');
