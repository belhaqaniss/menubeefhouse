import translations from './menu-translations.json';
export const languages=[{code:'fr',locale:'fr-FR',label:'FR',name:'Français'},{code:'en',locale:'en-IE',label:'EN',name:'English'},{code:'es',locale:'es-ES',label:'ES',name:'Español'},{code:'it',locale:'it-IT',label:'IT',name:'Italiano'},{code:'zh',locale:'zh-CN',label:'中文',name:'简体中文'},{code:'ar',locale:'ar-MA',label:'العربية',name:'العربية',dir:'rtl'},{code:'el',locale:'el-GR',label:'ΕΛ',name:'Ελληνικά'},{code:'de',locale:'de-DE',label:'DE',name:'Deutsch'}];
export function languageIndex(code){return Math.max(0,languages.findIndex(l=>l.code===code||(code==='zh-CN'&&l.code==='zh')));}
// Keep names and descriptions separate from the shared numeric price.
// New custom brunch text without translations falls back to the server's English text.
export function translate(pair,lang){return lang<2?pair[lang]:(translations[pair[1]]?.[lang-2]??pair[1]??pair[0]??'');}
export const itemName=(item,lang)=>translate(item.slice(0,2),lang);
export const itemDescription=(item,lang)=>translate(item.slice(3,5),lang);
