// Builds the .ipk and the paste-in installer: node build.mjs
// Own tar writer, because tar on Windows cannot set the executable bit.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

function entry(name, body, mode, type) {
  const h = Buffer.alloc(512);
  const oct = (v, n) => v.toString(8).padStart(n - 1, '0') + '\0';
  h.write(name, 0, 100);
  h.write(oct(mode, 8), 100);
  h.write(oct(0, 8), 108);
  h.write(oct(0, 8), 116);
  h.write(oct(body.length, 12), 124);
  h.write(oct(1700000000, 12), 136);
  h.write('        ', 148);
  h.write(type, 156);
  h.write('ustar\x0000', 257, 'latin1');
  h.write('root', 265);
  h.write('root', 297);
  const sum = h.reduce((a, b) => a + b, 0);
  h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148);
  return Buffer.concat([h, body, Buffer.alloc((512 - (body.length % 512)) % 512)]);
}
const pack = (list) => gzipSync(Buffer.concat([...list, Buffer.alloc(1024)]), { level: 9 });

function tree(dir, executable, rel = '.') {
  const out = [entry(rel + '/', Buffer.alloc(0), 0o755, '5')];
  for (const n of readdirSync(dir).sort()) {
    const p = join(dir, n), r = `${rel}/${n}`;
    if (statSync(p).isDirectory()) { out.push(...tree(p, executable, r)); continue; }
    const body = readFileSync(p);
    if (body.includes(13)) throw new Error(`${r} has CRLF line endings`);
    out.push(entry(r, body, executable(r) ? 0o755 : 0o644, '0'));
  }
  return out;
}

const control = readFileSync(join(root, 'control/control'), 'utf8');
const field = (k) => control.match(new RegExp(`^${k}: (.+)$`, 'm'))[1];
const file = `${field('Package')}_${field('Version')}_${field('Architecture')}.ipk`;
const ipk = pack([
  entry('./control.tar.gz', pack(tree(join(root, 'control'), (r) => /(postinst|prerm)$/.test(r))), 0o644, '0'),
  entry('./data.tar.gz', pack(tree(join(root, 'data'), (r) => r.startsWith('./opt/bin/'))), 0o644, '0'),
  entry('./debian-binary', Buffer.from('2.0\n'), 0o644, '0'),
]);
writeFileSync(join(root, file), ipk);

const md5 = createHash('md5').update(ipk).digest('hex');
const b64 = ipk.toString('base64').replace(/.{1,76}/g, '$&\n');
writeFileSync(join(root, 'install-paste.txt'),
`cat > /tmp/bm.b64 <<'EOF'
${b64}EOF
/opt/bin/busybox base64 -d /tmp/bm.b64 > /tmp/${file}
if /opt/bin/busybox md5sum /tmp/${file} | grep -q ${md5}; then opkg remove tweak-fix-bind-loss; opkg install /tmp/${file}; else echo "PASTE DAMAGED - nothing installed, try again"; fi
`);
console.log(file, ipk.length, 'bytes', md5);
