import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

const read = async name => JSON.parse(await readFile(new URL('../fixtures/' + name, import.meta.url), 'utf8'));

const map = await read('feeder-map.json');
const report = await read('disturbance.json');
test('波形序列绑定在接线和设备启动校验上', () => {
  assert(map.lines.every(([, a, b]) => map.nodes.includes(a) && map.nodes.includes(b)));
  for (const frame of report.frames) {
    const device = map.meters.find(m => m.id === frame.meter);
    assert(device?.modes.includes(frame.kind));
    assert(report.clocks.some(clock => clock.meter === frame.meter && clock.boot === frame.boot));
    if (frame.kind === 'wave') {
      assert.equal(frame.v.length, frame.i.length);
      assert(frame.preSamples < frame.v.length);
    }
  }
});
test('关键信号确实横跨开关位置待定时段', () => {
  const [low, high] = map.switches.tie.changedWithinMs;
  assert(report.frames.filter(f => f.t > low && f.t < high).length >= 2);
  assert(report.frames.some(f => f.truncated));
});
const extra = await read('campaign.json');
test('附加运行资料中的设备和时间可相互核对', () => {
  for (const chunk of extra.chunks) {
    assert.equal(chunk.bytes.length % 4, 0);
    assert(extra.mount.some(item => item.partBoot === chunk.partBoot));
  }
  const last = extra.chunks.at(-1);
  assert(extra.mount.some(item => item.partBoot !== last.partBoot && item.recv < last.recv));
  assert(Buffer.from(extra.chunks[0].bytes).readInt16LE(6) < 0);
});
