// Documentation translations preserve markup, anchors and technical identifiers.
(() => {
 const locales=['fr','en','es','it','pt','de'];
 let saved;
 try { saved=localStorage.getItem('pmb-site-lang'); } catch {}
 const requested=(saved||navigator.language||'fr').slice(0,2).toLowerCase();
 const locale=locales.includes(requested)?requested:'en';
 const idx=locales.indexOf(locale)-1;
 const root=document.querySelector('main');
 if(!root)return;
 document.documentElement.lang=locale;
 const article=root.querySelector('.docArticle, article');
 if(article)article.lang=locale;
 if(idx<0){window.dispatchEvent(new Event('pmb:documentation-translated'));return;}
 const dict=window.PMBDocTranslations||{};
 const account=window.PMBAccountTranslations||{};
 const missing=new Set();
 const tr=s=>{
   for(const catalog of [dict,account]){
     if(Object.prototype.hasOwnProperty.call(catalog,s)){
       const value=catalog[s]?.[idx];
       if(typeof value==='string'&&value.trim())return value;
     }
   }
   missing.add(s);
   return s;
 };
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
   const node=walker.currentNode;
   if(node.parentElement.closest('script,style,code,pre,.docSwitch'))continue;
   const source=node.nodeValue,key=source.trim();
   if(key)node.nodeValue=source.replace(key,()=>tr(key));
 }
 for(const element of root.querySelectorAll('[alt],[title],[aria-label]')){
   for(const attr of ['alt','title','aria-label']){
     const value=element.getAttribute(attr);
     if(value?.trim())element.setAttribute(attr,tr(value.trim()));
   }
 }
 document.title=tr(document.title);
 const description=document.querySelector('meta[name="description"]');
 if(description?.content)description.content=tr(description.content);
 window.dispatchEvent(new Event('pmb:documentation-translated'));
 // Display the partial-translation notice only when a required translation is missing.
 const labels=['Documentation partially translated. Some technical content remains in French.','Documentación parcialmente traducida. Parte del contenido técnico sigue en francés.','Documentazione parzialmente tradotta. Parte del contenuto tecnico resta in francese.','Documentação parcialmente traduzida. Parte do conteúdo técnico permanece em francês.','Dokumentation teilweise übersetzt. Einige technische Inhalte sind weiterhin auf Französisch.'];
 if(!missing.size)return;
 console.warn('[PMB documentation] Missing translations',locale,[...missing]);
 const note=document.createElement('p');note.className='docNote';note.lang=locale;note.textContent=labels[idx];
 const noticeHost=root.querySelector('.resourceHero .wrap, .blogHero .wrap, .articleHero .wrap, .articleHero');
 noticeHost?.append(note);
})();
