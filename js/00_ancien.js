/* V2.52 (fichier depuis la V3.25) : appareil trop ancien -> message clair au lieu d'un écran vide (écrit en ancien JavaScript exprès).
   Le test de syntaxe est fait par js/00_moderne.js. */
(function(){var ok=!!window.SCANLY_MODERN;
if(ok)return;window.SCANLY_TOO_OLD=true;var m=navigator.userAgent.match(/OS (\d+)_(\d+)/),v=m?' (iOS '+m[1]+'.'+m[2]+')':'';
document.addEventListener('DOMContentLoaded',function(){var d=document.createElement('div');d.setAttribute('data-no-i18n','');
d.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;z-index:99999;background:#0B1F44;color:#F8F6F0;font:17px/1.5 -apple-system,Helvetica,Arial,sans-serif;padding:40px 24px;overflow:auto';
d.innerHTML='<h2 style="color:#D4AF7C;margin:0 0 14px">SCANIBOOK</h2><p>Ce navigateur'+v+' est trop ancien pour SCANIBOOK.</p><p><b>Sur iPhone / iPad :</b> R\u00e9glages \u203a G\u00e9n\u00e9ral \u203a Mise \u00e0 jour logicielle. Il faut iOS 14.5 ou plus r\u00e9cent (tous les iPhone depuis l\u2019iPhone 6s peuvent l\u2019installer gratuitement).</p><p><b>Sur Android :</b> mettez \u00e0 jour Chrome (Play Store) ou Samsung Internet, ou installez Firefox.</p><p><b>Sur ordinateur :</b> mettez \u00e0 jour Safari, Chrome, Edge ou Firefox.</p><p style="opacity:.7;font-size:14px">This browser is too old for SCANIBOOK. Please update iOS (14.5 or later), Android Chrome, or your browser.</p>';
document.body.appendChild(d);});})();
