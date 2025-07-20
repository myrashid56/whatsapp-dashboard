import archiver from 'archiver';
import fs from 'fs';
import path from 'path';

const output = fs.createWriteStream('whatsapp-cloud-api-saas-deployment.zip');
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
  console.log('✅ Deployment package created: whatsapp-cloud-api-saas-deployment.zip');
  console.log(`📦 Size: ${(archive.pointer() / 1024 / 1024).toFixed(2)} MB`);
});

archive.on('error', (err) => {
  throw err;
});

archive.pipe(output);

// Add essential files for deployment
const filesToInclude = [
  // Core application files
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'vite.config.ts',
  'drizzle.config.ts',
  'postcss.config.js',
  'tailwind.config.ts',
  'components.json',
  
  // Deployment files
  'DEPLOYMENT.md',
  'README.md',
  '.env.example',
  'ecosystem.config.js',
  'deploy.sh',
  
  // Source directories
  'client/',
  'server/',
  'shared/',
  
  // Exclude node_modules and other build artifacts
];

const directoriesToInclude = ['client', 'server', 'shared'];

// Add individual files
filesToInclude.forEach(file => {
  if (fs.existsSync(file) && !fs.lstatSync(file).isDirectory()) {
    archive.file(file, { name: file });
  }
});

// Add directories
directoriesToInclude.forEach(dir => {
  if (fs.existsSync(dir)) {
    archive.directory(dir + '/', dir + '/');
  }
});

archive.finalize();