// Run from any working directory. The original game map is never overwritten.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import './bridge.js';
const read = async file => JSON.parse(await readFile(new URL(file, import.meta.url), 'utf8'));
const map = await read('The_Last_Beacon.ldtk');
const source = await read('Source.json');
const folder = new URL('Exports/', import.meta.url);
await mkdir(folder,{recursive:true});
for (const level of map.levels) {
    const data = KHMap.convert(map,source,level);
    const name = level.identifier.replace(/[^a-zA-Z0-9_]/g, '_') + '.json';
    await writeFile(new URL(name,folder), JSON.stringify(data,null,4)+'\n');
    console.log('LDtk/Exports/' + name, '—', data.Objects.length, 'colliders');
}
