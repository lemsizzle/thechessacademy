// Export/resize built-in generated assets without changing their artwork.
const sharp = require('sharp');
const fs = require('node:fs/promises');
const path = require('node:path');
const sourceDir = process.argv[2];
if (!sourceDir) throw new Error('Pass the generated image directory.');
const sources = {
  gingerbread: 'exec-a718c1f4-0d1d-4e72-8f5f-0daee9948416.png',
  elf: 'exec-fe1ab345-417b-4144-8cd0-064ada755df7.png',
  reindeer: 'exec-344d84a3-ceb5-4c71-9baa-002950823a3c.png',
  snowman: 'exec-ab350616-0807-4b87-a254-5181d8f5c52e.png',
  santa: 'exec-3e64a047-f65f-4f12-baad-14aefee9a5dd.png',
  badge: 'exec-fd59e277-7f6d-422b-be07-61bd537fab55.png'
};
(async () => {
  await fs.mkdir('public/bots/christmas', { recursive: true });
  await fs.mkdir('work/christmas', { recursive: true });
  const previews = [];
  for (const [name, file] of Object.entries(sources)) {
    const source = path.join(sourceDir, file);
    if (!(await sharp(source).metadata()).hasAlpha) throw new Error(`${name} must preserve transparency.`);
    const dest = name === 'badge' ? 'public/badges/seasonal/jingle-bell-grandmaster.webp' : `public/bots/christmas/${name}.webp`;
    await sharp(source).resize(480,480,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).webp({quality:86}).toFile(dest);
    previews.push({ input: await sharp(dest).resize(240,240).png().toBuffer(), left:(previews.length%3)*240, top:Math.floor(previews.length/3)*240 });
    console.log(`${dest}: ${(await fs.stat(dest)).size} bytes`);
  }
  await sharp({create:{width:720,height:480,channels:4,background:'#111827'}}).composite(previews).png().toFile('work/christmas/lineup.png');
})();
