import { deflateRawSync } from "node:zlib";
type Entry = { name: string; data: Buffer };
const crcTable = (() => { const table = new Uint32Array(256); for (let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);table[n]=c>>>0;}return table; })();
function crc32(data: Buffer) { let c=0xffffffff; for(const b of data)c=crcTable[(c^b)&0xff]^(c>>>8); return (c^0xffffffff)>>>0; }
export function makeZip(entries: Entry[]) {
  const locals: Buffer[]=[]; const centrals: Buffer[]=[]; let offset=0;
  for(const entry of entries){
    const name=Buffer.from(entry.name.replaceAll("/", "_").replaceAll("\\", "_"),"utf8"); const raw=entry.data; const compressed=deflateRawSync(raw); const crc=crc32(raw);
    const local=Buffer.alloc(30); local.writeUInt32LE(0x04034b50,0); local.writeUInt16LE(20,4); local.writeUInt16LE(0,6); local.writeUInt16LE(8,8); local.writeUInt32LE(crc,14); local.writeUInt32LE(compressed.length,18); local.writeUInt32LE(raw.length,22); local.writeUInt16LE(name.length,26); local.writeUInt16LE(0,28);
    locals.push(local,name,compressed);
    const central=Buffer.alloc(46); central.writeUInt32LE(0x02014b50,0); central.writeUInt16LE(20,4); central.writeUInt16LE(20,6); central.writeUInt16LE(0,8); central.writeUInt16LE(8,10); central.writeUInt32LE(crc,16); central.writeUInt32LE(compressed.length,20); central.writeUInt32LE(raw.length,24); central.writeUInt16LE(name.length,28); central.writeUInt16LE(0,30); central.writeUInt16LE(0,32); central.writeUInt16LE(0,34); central.writeUInt16LE(0,36); central.writeUInt32LE(0,38); central.writeUInt32LE(offset,42);
    centrals.push(central,name); offset+=local.length+name.length+compressed.length;
  }
  const centralSize=centrals.reduce((n,b)=>n+b.length,0); const end=Buffer.alloc(22); end.writeUInt32LE(0x06054b50,0); end.writeUInt16LE(0,4); end.writeUInt16LE(0,6); end.writeUInt16LE(entries.length,8); end.writeUInt16LE(entries.length,10); end.writeUInt32LE(centralSize,12); end.writeUInt32LE(offset,16); end.writeUInt16LE(0,20);
  return Buffer.concat([...locals,...centrals,end]);
}
