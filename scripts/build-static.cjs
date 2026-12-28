const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const output = path.join(root,'public');
const basePath = process.env.PAGES_BASE_PATH || '';
if (basePath && !/^\/[\w.-]+(?:\/[\w.-]+)*$/.test(basePath)) throw new Error('Invalid Pages base path');
const entryFiles = ['index.html','teklif-formu.html','web-tasarim.html','mobil-uygulama.html','dijital-reklam.html','hero.css','hero.js','theme.css','portfolio.css','portfolio.js','micro-slats.css','micro-slats.js','navigation.js','experience.css','experience.js','welcome-modal.css','welcome-modal.js','service-pages.css','mail-delivery.js','teklif-formu.js','sitemap.xml','robots.txt','kurumsal-teknoloji-hero-bg-v4.webp'];
entryFiles.push(...fs.readdirSync(root).filter(file => file.endsWith('.html') && !entryFiles.includes(file)));
entryFiles.push('content-pages.css','order-demo.js','measurement-config.js','measurement.js');
const files = new Set(entryFiles);
files.add('contact-validation.js');
files.add('translations.js');
files.add('language.js');
files.add('ozel-yazilim.html');
for (const file of entryFiles.filter(name=>/\.(html|css|js)$/.test(name))) {
  const source = fs.readFileSync(path.join(root,file),'utf8');
  for (const match of source.matchAll(/images\/[a-zA-Z0-9_./-]+/g)) {
    if (!match[0].endsWith('/') && path.extname(match[0])) files.add(match[0]);
  }
}
files.add('licenses/react-bits.txt');
files.add('images/SCREENSHOT-SOURCES.txt');
// Only this generated directory is replaced. No source or user attachment is removed.
if(path.dirname(output)!==root || path.basename(output)!=='public')throw new Error('Invalid output directory');
if(fs.existsSync(output)&&!fs.existsSync(path.join(output,'.generated-by-temel-build')))throw new Error('Refusing to overwrite an unmanaged public directory');
fs.rmSync(output,{recursive:true,force:true});fs.mkdirSync(output,{recursive:true});
fs.writeFileSync(path.join(output,'.generated-by-temel-build'),'Generated static website.\n');
for(const relative of files){
  const source=path.resolve(root,relative),destination=path.resolve(output,relative);
  if(!source.startsWith(root+path.sep)||!destination.startsWith(output+path.sep))throw new Error('Invalid asset path');
  fs.mkdirSync(path.dirname(destination),{recursive:true});fs.copyFileSync(source,destination);
}
const pages = [...files].filter(file => file.endsWith('.html'));
require('./localize-static.cjs').generateEnglish(root, output, pages);
// Extension pages are ready-made per language (privacy policies in English only) and copied as they are.
fs.cpSync(path.join(root,'extensions-tr'),path.join(output,'extensions'),{recursive:true});
fs.cpSync(path.join(root,'extensions'),path.join(output,'en/extensions'),{recursive:true});
if (basePath) {
  for (const relative of fs.readdirSync(output, {recursive:true}).filter(file => file.endsWith('.html'))) {
    const file = path.join(output,relative);
    const html = fs.readFileSync(file,'utf8')
      .replace(/<html\b/i, `<html data-site-base="${basePath}"`)
      .replace(/(<a\b[^>]*?\shref=["'])https:\/\/temeltechnology\.com(?=\/)/gi, '$1')
      .replace(/(\s(?:href|src|poster)=["'])\/(?!\/)/gi, `$1${basePath}/`)
      .replace(/(\ssrcset=["'])([^"']+)/gi, (_, attribute, candidates) =>
        attribute + candidates.replace(/(^|,\s*)\/(?!\/)/g, `$1${basePath}/`));
    fs.writeFileSync(file,html);
  }
}
console.log(`Static site built: ${files.size} files plus ${pages.length} English pages. Server code and secrets are excluded.`);
