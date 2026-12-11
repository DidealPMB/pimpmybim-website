// Documentation translations preserve markup, anchors, screenshots and technical identifiers.
(() => {
 const locales=['fr','en','es','it','pt','de'];
 const requested=localStorage.getItem('pmb-site-lang')||(navigator.language||'fr').slice(0,2).toLowerCase();
 const locale=locales.includes(requested)?requested:'en';
 const idx=locales.indexOf(locale)-1;
 if(idx<0)return;
 const root=document.querySelector('main');
 if(!root)return;
 const dict=window.PMBDocTranslations||{};
 const account=window.PMBAccountTranslations||{};
 const tr=s=>Object.prototype.hasOwnProperty.call(dict,s)?dict[s][idx]||s:Object.prototype.hasOwnProperty.call(account,s)?account[s][idx]||s:s;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
   const node=walker.currentNode;
   if(node.parentElement.closest('script,style,code,pre,.docSwitch'))continue;
   const source=node.nodeValue,key=source.trim();
   if(key)node.nodeValue=source.replace(key,tr(key));
 }
 const article=root.querySelector('.docArticle');
 if(article)article.lang='fr';
 // Until full prose coverage is complete, explicitly identify the source-language text.
 const labels=['Documentation partially translated. Some technical content remains in French.','Documentación parcialmente traducida. Parte del contenido técnico sigue en francés.','Documentazione parzialmente tradotta. Parte del contenuto tecnico resta in francese.','Documentação parcialmente traduzida. Parte do conteúdo técnico permanece em francês.','Dokumentation teilweise übersetzt. Einige technische Inhalte sind weiterhin auf Französisch.'];
 const note=document.createElement('p');note.className='docNote';note.lang=locale;note.textContent=labels[idx];
 root.querySelector('.resourceHero .wrap')?.append(note);
})();