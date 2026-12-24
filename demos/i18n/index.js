// 互动图里的文字怎么翻译。代码里照常写中文，外面包一层 tr：tr`第 ${r} 层` 会拿“第 {0} 层”去对照表里找译文。
// 找不到就显示中文原文。对照表在 en.json 和 ja.json，由 Demo.vue 在挂载之前换好，所以：
// 写在函数外面的句子只会算一次，不要在那里用 tr，等显示的时候再写 tr(那句话)。

/** 给一张对照表，返回 tr。两种用法：tr`带 ${数} 的句子` 和 tr(一整句中文)。 */
export const translator = (dict) => (text, ...values) => {
  const key = typeof text === 'string' ? text : text.reduce((s, part, i) => `${s}{${i - 1}}${part}`);
  return (dict?.[key] ?? key).replace(/\{(\d)\}/g, (all, i) => (i in values ? values[i] : all));
};

let current = translator(null), prefix = '';
/** 换语言。lang 是 en、ja，中文是 root */
export function setLang(lang, dict) {
  current = translator(dict);
  prefix = lang === 'root' ? '' : `/${lang}`;
}
export const tr = (text, ...values) => current(text, ...values);
/** 站内链接换成当前语言的那一页 */
export const localLink = (link) => prefix + link;
