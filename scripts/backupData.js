import { execFile } from 'child_process';
import path from 'path';

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const output = path.resolve(`backups/data-backup-${timestamp}.tar.gz`);

execFile('mkdir', ['-p', 'backups'], (mkdirError) => {
  if (mkdirError) {
    console.error(mkdirError);
    process.exit(1);
  }
  execFile('tar', ['-czf', output, 'data'], (error) => {
    if (error) {
      console.error(error);
      process.exit(1);
    }
    console.log(`Backup saved to ${output}`);
  });
});
