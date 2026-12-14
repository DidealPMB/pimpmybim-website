// Translate static account UI before authentication starts; preserve DOM and controls.
(() => {
 const locales=['fr','en','es','it','pt','de'];
 const requested=localStorage.getItem('pmb-site-lang')||(navigator.language||'fr').slice(0,2).toLowerCase();
 const locale=locales.includes(requested)?requested:'en';
 const index=locales.indexOf(locale)-1;
 const dict=window.PMBAccountTranslations||{};
 const tr=s=>Object.prototype.hasOwnProperty.call(dict,s)?(dict[s][index]||s):s;
 document.documentElement.lang=locale;
 const walker=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
   const node=walker.currentNode;
   if(node.parentElement.closest('script,style,textarea'))continue;
   const source=node.nodeValue, key=source.trim();
   if(key&&Object.prototype.hasOwnProperty.call(dict,key))node.nodeValue=source.replace(key,tr(key));
 }
 document.querySelectorAll('main [placeholder],main [aria-label]').forEach(el=>{
   for(const attr of ['placeholder','aria-label'])if(el.hasAttribute(attr))el.setAttribute(attr,tr(el.getAttribute(attr)));
 });
 document.title=tr(document.title);
 const description=document.querySelector('meta[name="description"]');
 if(description?.content)description.content=tr(description.content);
 window.dispatchEvent(new Event('pmb:documentation-translated'));
})();