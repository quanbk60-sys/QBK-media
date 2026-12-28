// Tô vàng từ khóa trong phụ đề. Chữ mặc định trắng; chỉ cụm viết trong *…* mới được tô.
// "*Đại kim tự tháp* Khufu" và kiểu cũ "*Đại* *kim* *tự* *tháp* Khufu" cho cùng một cụm.
const OPEN = /^[("“‘'\[]*\*/, CLOSE = /\*[.,!?:;…)"”’'\]]*$/, PUNCT = /[.,!?:;…]$/;
export const stripMarks = text => text.replace(/\*/g, '');

// → [{w, c}]: c = số thứ tự cụm (0, 1…), -1 nếu không đánh dấu
export function parseMarks(text) {
  const out = []; let n = -1, on = false, joinable = false;
  for (const raw of text.split(' ').filter(Boolean)) {
    if (!on && OPEN.test(raw)) { if (!joinable) n++; on = true; }
    const c = on ? n : -1, w = stripMarks(raw);
    joinable = false;
    if (on && CLOSE.test(raw)) { on = false; joinable = !PUNCT.test(w); }
    if (w) out.push({w, c});
  }
  return out;
}
// Mỗi dòng tối đa một cụm vàng; dòng bị đánh dấu trọn vẹn thì để trắng (vàng cả dòng thì không còn gì nổi bật).
export function goldWords(text) {
  const tk = parseMarks(text), first = tk.find(x => x.c >= 0)?.c ?? -1, whole = tk.every(x => x.c === first);
  return tk.map(x => ({w: x.w, hot: first >= 0 && !whole && x.c === first}));
}
export function markIssues(text) {
  const tk = parseMarks(text), ids = new Set(tk.map(x => x.c).filter(c => c >= 0)), out = [];
  if ((text.match(/\*/g) || []).length % 2) out.push('thiếu dấu * đóng hoặc mở');
  if (ids.size > 1) out.push('hơn một cụm *…* trong một dòng, chỉ cụm đầu được tô');
  if (ids.size && tk.every(x => x.c >= 0)) out.push('cả dòng nằm trong *…*, dòng này để trắng');
  return out;
}
// Viết lại dấu * theo từng từ, để ngắt dòng ở đâu cũng không mất nửa cụm
export const markEachWord = text => text.includes('*') ? parseMarks(text).map(x => x.c >= 0 ? x.w.replace(/^([("“‘'\[]*)(.*?)([.,!?:;…)"”’'\]]*)$/, '$1*$2*$3') : x.w).join(' ') : text;
