/* =====================================================================
   LibraID V4.73 – ASSISTANT IA : LA RÉPONSE S'ÉCRIT SOUS VOS YEUX
   Constat (utilisateur) : « Assistant IA très long ».
   Causes : la question partait au seul modèle principal, qui met 20 à 120 s en formule gratuite, avec jusqu'à 4 essais de 150 s ;
   rien ne s'affichait avant le dernier mot ; aucun moyen d'arrêter ; assistant refermé pendant l'attente = réponse perdue.
   Maintenant (js/04_scan.js : ask ; js/01_ia.js : IA.parle) : texte affiché dès les premiers mots, second modèle après 4 s de silence,
   « Arrêter », réponse retrouvée en rouvrant l'assistant, catalogue plus court à envoyer, totaux calculés par LibraID.
   ===================================================================== */
'use strict';
if (typeof sujet51 === 'function') sujet51('add', {k473: true, v: ['4.73'], t: 'Assistant IA : réponse sans attendre', s: 'Le texte s’affiche au fur et à mesure',
  kw: 'assistant ia lent long attente arreter question reponse rapide interrompue', steps: [
    {x: 'La réponse de l’assistant s’écrit sous vos yeux, dès les premiers mots. Si une IA tarde, une autre prend le relais au bout de quelques secondes.', sel: '#hAI'},
    {x: '« Arrêter » met fin à la réponse et garde ce qui est déjà écrit. Vous pouvez aussi refermer l’assistant : la réponse vous attend à la réouverture.', sel: '#hAI'},
    {x: 'Les réponses sont courtes. Pour en savoir plus, demandez du détail ou une liste complète.', sel: '#hAI'}]});
if (typeof visite41 === 'function') visite41(S => { const v = S.find(s => s && s.sel === '#hAI'); if (v && !v.s473) { v.s473 = true; v.x += ' La réponse s’écrit au fur et à mesure.'; } return S; });
