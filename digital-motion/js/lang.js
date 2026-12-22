// Språk: samme lagrede valg som resten av nettsiden, ellers nettleseren; kan byttes med knappen eller <html data-lang="en">.
const nordic=/^(nb|nn|no)\b/i;let saved=null;try{saved=localStorage.getItem('lang')}catch{}
export let lang=saved||document.documentElement.dataset.lang||((navigator.languages||[navigator.language||'']).some(l=>nordic.test(l))?'no':'en');
export const t=(no,en)=>lang==='en'?en:no;
export function setLang(l){lang=l;try{localStorage.setItem('lang',l)}catch{}}
