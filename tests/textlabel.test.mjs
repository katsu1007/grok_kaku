import test from 'node:test';
import assert from 'node:assert/strict';
import { labelOf, textLabels } from '../js/textlabel.js';

test('近い字が、先に並んでいる遠い字より優先される', () => {
  const box = [[0, 0, 0.8, 1.0]];
  const farFirst = textLabels(box, [{ t: '消火栓', x: 1.1, y: 0.5 }, { t: '自販機', x: 0.4, y: 0.5 }]);
  const nearFirst = textLabels(box, [{ t: '自販機', x: 0.4, y: 0.5 }, { t: '消火栓', x: 1.1, y: 0.5 }]);
  assert.deepEqual(farFirst, ['自販機']);
  assert.deepEqual(nearFirst, ['自販機']);
});

test('あぶれた字は、次に近い箱に付く', () => {
  const boxes = [[0, 0, 0.8, 1.0], [2.2, 0, 3.0, 1.0]];
  const names = textLabels(boxes, [
    { t: '自販機', x: 0.4, y: 0.5 },
    { t: '消火栓', x: 2.0, y: 0.5 },
  ]);
  assert.deepEqual(names, ['自販機', '消火栓']);
});

test('同じ大きさの列には、隣の1つまでしか名前が広がらない', () => {
  const stalls = [0, 1, 2, 3].map(i => [i * 0.98, 0, i * 0.98 + 0.9, 1.2]);
  assert.deepEqual(textLabels(stalls, [{ t: 'ロッカー', x: -0.25, y: 0.6 }]), ['ロッカー', 'ロッカー', null, null]);
});

test('2つに分けて描いた箱には、同じ名前が付く', () => {
  const pair = [[0, 0, 0.4, 1.5], [0.45, 0, 0.85, 1.5]];
  assert.deepEqual(textLabels(pair, [{ t: 'パンフレット', x: 0.2, y: 0.2 }]), ['パンフレットスタンド', 'パンフレットスタンド']);
});

test('注意書きや場所の名前は、物の名前にしない', () => {
  assert.equal(labelOf('コピー禁止'), null);
  assert.equal(labelOf('ダストボックス置場'), null);
  assert.deepEqual(textLabels([[2, 2, 3.2, 2.8]], [{ t: 'コピー禁止', x: 3.3, y: 2.4 }]), [null]);
  assert.equal(labelOf('コピー').name, '複合機');
});
