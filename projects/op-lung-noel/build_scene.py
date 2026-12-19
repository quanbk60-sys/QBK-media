"""Dựng scene3d.json cho video ốp lưng Noel (quang-cao-25d, kiểu tối giản sang trọng)."""
import json
L = 0.3  # narration lead: video time = caption time + L
caps = json.load(open('captions-audio.json', encoding='utf8'))
HL = {'Nền xanh pastel dịu mắt,': 'Nền xanh *pastel* dịu mắt,', 'lấm tấm chấm tuyết trắng.': 'lấm tấm chấm *tuyết* trắng.',
      'đính hạt châu đỏ, vàng.': 'đính hạt *châu* đỏ, vàng.', 'Trên đỉnh là ngôi sao vàng,': 'Trên đỉnh là ngôi *sao* vàng,',
      'phía dưới là dòng chữ': 'phía dưới là dòng *chữ*', 'Giá gốc 55 nghìn,': 'Giá gốc *55* nghìn,',
      'giảm 68 phần trăm,': 'giảm *68* phần trăm,', 'chỉ còn 17 nghìn rưỡi.': 'chỉ còn *17* nghìn rưỡi.', 'Săn deal ngay hôm nay nhé!': 'Săn *deal* ngay hôm nay nhé!'}
items = [{'start': c['start'], 'end': c['end'], 'text': HL.get(c['text'], c['text'])} for c in caps]
P = 'product.png'
# điểm trong ảnh (tỉ lệ): sao, thân cây, hạt châu đỏ, tuyết góc phải, chữ Merry Christmas
STAR, TREE, BEAD, SNOW, MC = [0.50, 0.35], [0.50, 0.60], [0.44, 0.71], [0.62, 0.25], [0.50, 0.885]
def ph(focus, keys, **kw): return dict(type='photo', src=P, focus=focus, keys=keys, **kw)
shots = [
 # 0 Giáng sinh này: cận ngôi sao trên nền tối, vệt sáng
 dict(start=0, end=1.15, bg='dark', texts=[ph(STAR, [{'t': 0, 'x': 0.5, 'y': 0.45, 's': 1.9, 'r': -8}, {'t': 1.15, 'x': 0.5, 'y': 0.44, 's': 2.0, 'r': -4}]),
      dict(type='streak', y=0.5, **{'from': 0.1})], sfx=[dict(kind='whoosh', t=0)]),
 # 1 ốp lưng của bạn đã lên đồ chưa: 24.12 khổng lồ sau ốp, ốp lùi về
 dict(start=1.15, end=3.05, bg='dark', texts=[dict(type='bignum', text='24|12', y=0.165, size=0.19, **{'from': 0.35}),
      ph([0.5, 0.5], [{'t': 0, 'x': 0.5, 'y': 0.55, 's': 0.6}, {'t': 0.9, 'x': 0.5, 'y': 0.52, 's': 0.36}], reflect=True, float=0.004),
      dict(type='txt', text='MERRY CHRISTMAS', y=0.115, size=0.02, font='bld', spaced=0.22, cps=16, **{'from': 0.8})],
      sfx=[dict(kind='whoosh', t=0), dict(kind='thud', t=0.55)]),
 # 2 Nền xanh pastel dịu mắt: chớp sang phông sáng, ốp xoay vào
 dict(start=3.05, end=4.35, bg='light', texts=[dict(type='flash', dur=0.4, **{'from': -0.2}),
      dict(type='txt', text='Ốp lưng Noel', y=0.135, size=0.075, color='#16161a', cps=16, **{'from': 0.1}),
      ph([0.5, 0.5], [{'t': 0, 'x': 0.55, 'y': 0.5, 's': 0.42, 'sx': 0.35, 'r': -6}, {'t': 1.0, 'x': 0.5, 'y': 0.5, 's': 0.42, 'sx': 1, 'r': 0}], shadow=True, float=0.004)],
      sfx=[dict(kind='whoosh', t=0)]),
 # 3 lấm tấm chấm tuyết trắng: cận góc tuyết, lia chậm
 dict(start=4.35, end=5.85, bg='light', texts=[ph(SNOW, [{'t': 0, 'x': 0.55, 'y': 0.45, 's': 1.15}, {'t': 1.5, 'x': 0.47, 'y': 0.47, 's': 1.25}])], sfx=[dict(kind='whoosh', t=0)]),
 # 4 Cây thông xoắn: cận cây trên nền tối, đẩy máy
 dict(start=5.85, end=7.62, bg='dark', texts=[ph(TREE, [{'t': 0, 'x': 0.5, 'y': 0.44, 's': 1.45, 'r': 3}, {'t': 1.77, 'x': 0.5, 'y': 0.44, 's': 1.6, 'r': 0}]),
      dict(type='streak', y=0.42, dur=0.8, **{'from': 0.5})], sfx=[dict(kind='whoosh', t=0)]),
 # 5 hạt châu đỏ, vàng: cận hạt châu, tiền cảnh mờ
 dict(start=7.62, end=9.2, bg='light', texts=[ph(BEAD, [{'t': 0, 'x': 0.48, 'y': 0.42, 's': 1.9}, {'t': 1.58, 'x': 0.52, 'y': 0.44, 's': 2.0}])],
      sfx=[dict(kind='whoosh', t=0)]),
 # 6 ngôi sao vàng: sao xoay nhẹ dưới đèn
 dict(start=9.2, end=10.4, bg='dark', texts=[ph(STAR, [{'t': 0, 'x': 0.5, 'y': 0.44, 's': 1.6, 'r': 6}, {'t': 1.2, 'x': 0.5, 'y': 0.44, 's': 1.85, 'r': -2}]),
      dict(type='streak', y=0.44, dur=0.8, **{'from': 0.3})], sfx=[dict(kind='whoosh', t=0)]),
 # 7 Merry Christmas: lia xuống dòng chữ
 dict(start=10.4, end=12.95, bg='light', texts=[ph(MC, [{'t': 0, 'x': 0.5, 'y': 0.2, 's': 1.5}, {'t': 1.0, 'x': 0.5, 'y': 0.47, 's': 1.6}, {'t': 2.55, 'x': 0.5, 'y': 0.47, 's': 1.7}])], sfx=[dict(kind='whoosh', t=0)]),
 # 8 giá: giá gốc, tem -68%, giá còn 17.500đ
 dict(start=12.95, end=16.75, bg='end', texts=[dict(type='flash', dur=0.35, **{'from': -0.15}),
      ph([0.5, 0.5], [{'t': 0, 'x': 0.5, 'y': 0.34, 's': 0.36, 'o': 0}, {'t': 0.3, 'o': 1}], reflect=0.18, float=0.005),
      dict(type='txt', text='Giá gốc 55.000đ', y=0.615, size=0.04, color='#e2e2e8', **{'from': 0.1, 'to': 2.35}),
      dict(type='badge', text='-68%', x=0.76, y=0.2, size=0.3, color='#ff3d68', fs=0.26, **{'from': 1.3}),
      dict(type='price', old='55.000đ', now='17.500', unit='đ', y=0.565, **{'from': 2.4})],
      sfx=[dict(kind='whoosh', t=0), dict(kind='pop', t=1.15), dict(kind='chime', t=2.25)]),
 # 9 màn kết
 dict(start=16.75, end=20.2, bg='end', texts=[dict(type='bignum', text='24|12', y=0.145, size=0.175),
      ph([0.5, 0.5], [{'t': 0, 'x': 0.5, 'y': 0.455, 's': 0.33}], reflect=True, reflectAt=0.985, float=0.005),
      dict(type='txt', text='Ốp lưng Noel', y=0.682, size=0.05, **{'from': 1.0}),
      dict(type='btn', text='SĂN DEAL NGAY', y=0.775, sub='Chỉ còn 17.500đ · giảm 68%', **{'from': 1.3})],
      sfx=[dict(kind='chime', t=1.3)]),
]
scene = {'style': 'quang-cao-25d', 'theme': 'mini', 'fps': 30, 'captionWords': 8,
         'music': {'synth': {'bpm': 112, 'mood': 'chill'}},
         'narration': {'path': 'audio/narration.wav', 'lead': L},
         'captions': {'lead': L, 'items': items}, 'shots': shots}
json.dump(scene, open('scene3d.json', 'w'), ensure_ascii=False, indent=1)
print('ok', shots[-1]['end'])
