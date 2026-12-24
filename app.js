/* Muraja'a — cartes de révision (QCM, récitation, audio, suivi) */
'use strict';

const VERSION = '2.35.0';
/* ---------- Comptes (prénom + code rapide, sur cet appareil) ---------- */
const ACC_KEY = 'murajaa_accounts', SES_KEY = 'murajaa_session';
const accounts = () => { try { return JSON.parse(localStorage.getItem(ACC_KEY)) || []; } catch (e) { return []; } };
const EMBED = new URLSearchParams(location.search).get('embed') === '1';   // ouvert depuis l'appli d'un partenaire : pas de connexion
const JEUX = EMBED && new URLSearchParams(location.search).get('jeux') === '1';   // espace « Jeux » pour une appli partenaire
if (EMBED && !accounts().some(a => a.id === 'embed')) { try { localStorage.setItem(ACC_KEY, JSON.stringify([...accounts(), { id: 'embed', name: 'Élève', key: 'coranRevision_embed', pin: '', cl: '' }])); } catch (e) {} }
const ME = accounts().find(a => a.id === (EMBED ? 'embed' : localStorage.getItem(SES_KEY))) || null;
const STORE_KEY = ME ? ME.key : 'coranRevision_v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = n => Math.floor(Math.random() * n);
const pick = a => a[rand(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad3 = n => String(n).padStart(3, '0');
const today = () => new Date().toLocaleDateString('sv');

/* ---------- Modes ---------- */
const ICONS = {"cards": "<path d=\"M3.604 7.197l7.138 -3.109a.96 .96 0 0 1 1.27 .527l4.924 11.902a1 1 0 0 1 -.514 1.304l-7.137 3.109a.96 .96 0 0 1 -1.271 -.527l-4.924 -11.903a1 1 0 0 1 .514 -1.304l0 .001\" /> <path d=\"M15 4h1a1 1 0 0 1 1 1v3.5\" /> <path d=\"M20 6c.264 .112 .52 .217 .768 .315a1 1 0 0 1 .53 1.311l-2.298 5.374\" />", "book-2": "<path d=\"M19 4v16h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12\" /> <path d=\"M19 16h-12a2 2 0 0 0 -2 2\" /> <path d=\"M9 8h6\" />", "list-check": "<path d=\"M3.5 5.5l1.5 1.5l2.5 -2.5\" /> <path d=\"M3.5 11.5l1.5 1.5l2.5 -2.5\" /> <path d=\"M3.5 17.5l1.5 1.5l2.5 -2.5\" /> <path d=\"M11 6l9 0\" /> <path d=\"M11 12l9 0\" /> <path d=\"M11 18l9 0\" />", "chart-bar": "<path d=\"M3 13a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -6\" /> <path d=\"M15 9a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -10\" /> <path d=\"M9 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -14\" /> <path d=\"M4 20h14\" />", "settings": "<path d=\"M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065\" /> <path d=\"M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" />", "adjustments-horizontal": "<path d=\"M12 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /> <path d=\"M4 6l8 0\" /> <path d=\"M16 6l4 0\" /> <path d=\"M6 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /> <path d=\"M4 12l2 0\" /> <path d=\"M10 12l10 0\" /> <path d=\"M15 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /> <path d=\"M4 18l11 0\" /> <path d=\"M19 18l1 0\" />", "arrows-shuffle": "<path d=\"M18 4l3 3l-3 3\" /> <path d=\"M18 20l3 -3l-3 -3\" /> <path d=\"M3 7h3a5 5 0 0 1 5 5a5 5 0 0 0 5 5h5\" /> <path d=\"M21 7h-5a4.978 4.978 0 0 0 -3 1m-4 8a4.984 4.984 0 0 1 -3 1h-3\" />", "stopwatch": "<path d=\"M5 13a7 7 0 1 0 14 0a7 7 0 0 0 -14 0\" /> <path d=\"M14.5 10.5l-2.5 2.5\" /> <path d=\"M17 8l1 -1\" /> <path d=\"M14 3h-4\" />", "player-track-next": "<path d=\"M3 5v14l8 -7l-8 -7\" /> <path d=\"M14 5v14l8 -7l-8 -7\" />", "player-track-prev": "<path d=\"M21 5v14l-8 -7l8 -7\" /> <path d=\"M10 5v14l-8 -7l8 -7\" />", "puzzle": "<path d=\"M4 7h3a1 1 0 0 0 1 -1v-1a2 2 0 0 1 4 0v1a1 1 0 0 0 1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 0 1 1h1a2 2 0 0 1 0 4h-1a1 1 0 0 0 -1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-1a2 2 0 0 0 -4 0v1a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1h1a2 2 0 0 0 0 -4h-1a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1\" />", "forms": "<path d=\"M12 3a3 3 0 0 0 -3 3v12a3 3 0 0 0 3 3\" /> <path d=\"M6 3a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3\" /> <path d=\"M13 7h7a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-7\" /> <path d=\"M5 7h-1a1 1 0 0 0 -1 1v8a1 1 0 0 0 1 1h1\" /> <path d=\"M17 12h.01\" /> <path d=\"M13 12h.01\" />", "map-pin": "<path d=\"M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" /> <path d=\"M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0\" />", "arrows-sort": "<path d=\"M3 9l4 -4l4 4m-4 -4v14\" /> <path d=\"M21 15l-4 4l-4 -4m4 4v-14\" />", "headphones": "<path d=\"M4 15a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2l0 -3\" /> <path d=\"M15 15a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2l0 -3\" /> <path d=\"M4 15v-3a8 8 0 0 1 16 0v3\" />", "microphone": "<path d=\"M9 5a3 3 0 0 1 3 -3a3 3 0 0 1 3 3v5a3 3 0 0 1 -3 3a3 3 0 0 1 -3 -3l0 -5\" /> <path d=\"M5 10a7 7 0 0 0 14 0\" /> <path d=\"M8 21l8 0\" /> <path d=\"M12 17l0 4\" />", "abc": "<path d=\"M3 16v-6a2 2 0 1 1 4 0v6\" /> <path d=\"M3 13h4\" /> <path d=\"M10 8v6a2 2 0 1 0 4 0v-1a2 2 0 1 0 -4 0v1\" /> <path d=\"M20.732 12a2 2 0 0 0 -3.732 1v1a2 2 0 0 0 3.726 1.01\" />", "ear": "<path d=\"M6 10a7 7 0 1 1 13 3.6a10 10 0 0 1 -2 2a8 8 0 0 0 -2 3a4.5 4.5 0 0 1 -6.8 1.4\" /> <path d=\"M10 10a3 3 0 1 1 5 2.2\" />", "brain": "<path d=\"M15.5 13a3.5 3.5 0 0 0 -3.5 3.5v1a3.5 3.5 0 0 0 7 0v-1.8\" /> <path d=\"M8.5 13a3.5 3.5 0 0 1 3.5 3.5v1a3.5 3.5 0 0 1 -7 0v-1.8\" /> <path d=\"M17.5 16a3.5 3.5 0 0 0 0 -7h-.5\" /> <path d=\"M19 9.3v-2.8a3.5 3.5 0 0 0 -7 0\" /> <path d=\"M6.5 16a3.5 3.5 0 0 1 0 -7h.5\" /> <path d=\"M5 9.3v-2.8a3.5 3.5 0 0 1 7 0v10\" />", "volume": "<path d=\"M15 8a5 5 0 0 1 0 8\" /> <path d=\"M17.7 5a9 9 0 0 1 0 14\" /> <path d=\"M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5\" />", "eye": "<path d=\"M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0\" /> <path d=\"M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6\" />", "eye-off": "<path d=\"M10.585 10.587a2 2 0 0 0 2.829 2.828\" /> <path d=\"M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87\" /> <path d=\"M3 3l18 18\" />", "player-play": "<path d=\"M7 4v16l13 -8l-13 -8\" />", "player-pause": "<path d=\"M6 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -12\" /> <path d=\"M14 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -12\" />", "player-stop": "<path d=\"M5 7a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -10\" />", "repeat": "<path d=\"M4 12v-3a3 3 0 0 1 3 -3h13m-3 -3l3 3l-3 3\" /> <path d=\"M20 12v3a3 3 0 0 1 -3 3h-13m3 3l-3 -3l3 -3\" />", "download": "<path d=\"M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2\" /> <path d=\"M7 11l5 5l5 -5\" /> <path d=\"M12 4l0 12\" />", "upload": "<path d=\"M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2\" /> <path d=\"M7 9l5 -5l5 5\" /> <path d=\"M12 4l0 12\" />", "check": "<path d=\"M5 12l5 5l10 -10\" />", "x": "<path d=\"M18 6l-12 12\" /> <path d=\"M6 6l12 12\" />", "circle-check": "<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\" /> <path d=\"M9 12l2 2l4 -4\" />", "circle-x": "<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\" /> <path d=\"M10 10l4 4m0 -4l-4 4\" />", "alert-circle": "<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\" /> <path d=\"M12 8v4\" /> <path d=\"M12 16h.01\" />", "flame": "<path d=\"M12 10.941c2.333 -3.308 .167 -7.823 -1 -8.941c0 3.395 -2.235 5.299 -3.667 6.706c-1.43 1.408 -2.333 3.294 -2.333 5.588c0 3.704 3.134 6.706 7 6.706c3.866 0 7 -3.002 7 -6.706c0 -1.712 -1.232 -4.403 -2.333 -5.588c-2.084 3.353 -3.257 3.353 -4.667 2.235\" />", "trophy": "<path d=\"M8 21l8 0\" /> <path d=\"M12 17l0 4\" /> <path d=\"M7 4l10 0\" /> <path d=\"M17 4v8a5 5 0 0 1 -10 0v-8\" /> <path d=\"M3 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /> <path d=\"M17 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" />", "star": "<path d=\"M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873l-6.158 -3.245\" />", "palette": "<path d=\"M12 21a9 9 0 0 1 0 -18c4.97 0 9 3.582 9 8c0 1.06 -.474 2.078 -1.318 2.828c-.844 .75 -1.989 1.172 -3.182 1.172h-2.5a2 2 0 0 0 -1 3.75a1.3 1.3 0 0 1 -1 2.25\" /> <path d=\"M7.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> <path d=\"M11.5 7.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> <path d=\"M15.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" />", "target-arrow": "<path d=\"M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> <path d=\"M12 7a5 5 0 1 0 5 5\" /> <path d=\"M13 3.055a9 9 0 1 0 7.941 7.945\" /> <path d=\"M15 6v3h3l3 -3h-3v-3l-3 3\" /> <path d=\"M15 9l-3 3\" />", "device-gamepad-2": "<path d=\"M12 5h3.5a5 5 0 0 1 0 10h-5.5l-4.015 4.227a2.3 2.3 0 0 1 -3.923 -2.035l1.634 -8.173a5 5 0 0 1 4.904 -4.019h3.4\" /> <path d=\"M14 15l4.07 4.284a2.3 2.3 0 0 0 3.925 -2.023l-1.6 -8.232\" /> <path d=\"M8 9v2\" /> <path d=\"M7 10h2\" /> <path d=\"M14 10h2\" />", "device-floppy": "<path d=\"M6 4h10l4 4v10a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2\" /> <path d=\"M10 14a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /> <path d=\"M14 4l0 4l-6 0l0 -4\" />", "trash": "<path d=\"M4 7l16 0\" /> <path d=\"M10 11l0 6\" /> <path d=\"M14 11l0 6\" /> <path d=\"M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12\" /> <path d=\"M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3\" />", "grip-vertical": "<path d=\"M8 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> <path d=\"M8 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> <path d=\"M8 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> <path d=\"M14 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> <path d=\"M14 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> <path d=\"M14 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" />", "chevron-right": "<path d=\"M9 6l6 6l-6 6\" />", "list-details": "<path d=\"M13 5h8\" /> <path d=\"M13 9h5\" /> <path d=\"M13 15h8\" /> <path d=\"M13 19h5\" /> <path d=\"M3 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4\" /> <path d=\"M3 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4\" />", "refresh": "<path d=\"M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4\" /> <path d=\"M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4\" />", "confetti": "<path d=\"M4 5h2\" /> <path d=\"M5 4v2\" /> <path d=\"M11.5 4l-.5 2\" /> <path d=\"M18 5h2\" /> <path d=\"M19 4v2\" /> <path d=\"M15 9l-1 1\" /> <path d=\"M18 13l2 -.5\" /> <path d=\"M18 19h2\" /> <path d=\"M19 18v2\" /> <path d=\"M14 16.518l-6.518 -6.518l-4.39 9.58a1 1 0 0 0 1.329 1.329l9.579 -4.39\" />", "star-filled": "<path d=\"M8.243 7.34l-6.38 .925l-.113 .023a1 1 0 0 0 -.44 1.684l4.622 4.499l-1.09 6.355l-.013 .11a1 1 0 0 0 1.464 .944l5.706 -3l5.693 3l.1 .046a1 1 0 0 0 1.352 -1.1l-1.091 -6.355l4.624 -4.5l.078 -.085a1 1 0 0 0 -.633 -1.62l-6.38 -.926l-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z\" />", "route": "<path d=\"M3 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /> <path d=\"M19 7a2 2 0 1 0 0 -4a2 2 0 0 0 0 4\" /> <path d=\"M11 19h5.5a3.5 3.5 0 0 0 0 -7h-8a3.5 3.5 0 0 1 0 -7h4.5\" />", "blocks": "<path d=\"M14 4a1 1 0 0 1 1 -1h5a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1l0 -5\" /> <path d=\"M3 14h12a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h3a2 2 0 0 1 2 2v12\" />"};
const ic = (n, cls = '') => n.endsWith('-filled')
  ? `<svg class="ic ${cls}" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">${ICONS[n] || ''}</svg>`
  : `<svg class="ic ${cls}" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const MODES = {
  suivante:   { label: 'Verset suivant',   icon: 'player-track-next', g: 'quiz', d: 'Trouve le verset qui vient juste après' },
  precedente: { label: 'Verset précédent', icon: 'player-track-prev', g: 'quiz', d: 'Trouve le verset qui vient juste avant' },
  complete:   { label: 'Compléter',      icon: 'puzzle', g: 'quiz', d: 'Choisis la fin du verset' },
  mot:        { label: 'Mot manquant',   icon: 'forms', g: 'quiz', d: 'Retrouve le mot qui manque' },
  sourate:    { label: 'Quelle sourate', icon: 'map-pin', g: 'quiz', d: 'De quelle sourate vient le verset ?' },
  ordre:      { label: 'Remettre en ordre', icon: 'arrows-sort', g: 'quiz', d: 'Fais glisser 4 versets dans l’ordre' },
  motamot:    { label: 'Mot à mot',      icon: 'blocks', g: 'quiz', d: 'Reconstitue le verset en touchant les mots dans l’ordre' },
  erreur:     { label: 'Trouve l’erreur', icon: 'zoom-exclamation', g: 'quiz', d: 'Un mot a été remplacé : touche-le' },
  faux:       { label: 'Vrai ou faux',   icon: 'help-circle', g: 'quiz', d: 'Ce verset est-il écrit correctement ?' },
  numero:     { label: 'Numéro du verset', icon: 'hash', g: 'quiz', d: 'Retrouve le numéro du verset' },
  trad:       { label: 'Traduction → verset', icon: 'language', g: 'quiz', d: 'Retrouve le verset à partir du français' },
  intrus:     { label: 'L’intrus',       icon: 'list-details', g: 'quiz', d: 'Quel verset n’est pas de la sourate ?' },
  ordsou:     { label: 'Ordre des sourates', icon: 'list-check', g: 'quiz', d: 'Remets les sourates dans l’ordre du Coran' },
  diff:       { label: 'Quelle différence ?', icon: 'zoom-exclamation', g: 'quiz', d: 'Deux versets qui se ressemblent : touche le mot qui change' },
  apres:      { label: 'Sourate suivante', icon: 'list-check', g: 'quiz', d: 'Quelle sourate vient juste après ?' },
  premlettre: { label: 'Première lettre', icon: 'abc', g: 'quiz', d: 'Choisis la lettre par laquelle commence le verset' },
  ecoute:     { label: 'Écoute',         icon: 'headphones', g: 'quiz', d: 'Écoute et reconnais le verset' },
  recite:     { label: 'Réciter',        icon: 'microphone', g: 'recit', d: 'Récite la suite ou la fin du verset' },
  lettres:    { label: 'Premières lettres', icon: 'abc', g: 'recit', d: 'Récite avec seulement la 1re lettre de chaque mot' },
  echo:       { label: 'Écho',           icon: 'ear', g: 'memo', d: 'Écoute le verset, puis répète-le sans le texte' },
  efface:     { label: 'Effacement',     icon: 'brain', g: 'memo', d: 'Le texte s’efface petit à petit : tiens jusqu’au bout !' },
};
const GROUPS = { quiz: 'Quiz', recit: 'Récitation', memo: 'Mémorisation (jeux)' };
const QUICK = ['suivante', 'precedente', 'complete', 'mot', 'sourate'];   // modes du défi chrono
const RECITERS = {
  'Alafasy_128kbps': { n: 'Mishary Alafasy', d: ['Alafasy_128kbps'] },
  'Ghamadi_40kbps': { n: 'Saad Al-Ghamidi', d: ['Ghamadi_40kbps'] },
  'Saood_ash-Shuraym_128kbps': { n: 'Saoud Ash-Shuraim', d: ['Saood_ash-Shuraym_128kbps', 'Saood_ash-Shuraym_64kbps'] },
  'Ayman_Sowaid_64kbps': { n: 'Ayman Suwaid', d: ['Ayman_Sowaid_64kbps'] },
  'Abdul_Basit_Murattal_192kbps': { n: 'Abdul Basit (murattal)', d: ['Abdul_Basit_Murattal_192kbps'] },
  'Husary_128kbps': { n: 'Mahmoud Al-Husary', d: ['Husary_128kbps'] },
  'Minshawy_Murattal_128kbps': { n: 'Al-Minshawi (murattal)', d: ['Minshawy_Murattal_128kbps'] },
  'MaherAlMuaiqly128kbps': { n: 'Maher Al-Muaiqly', d: ['MaherAlMuaiqly128kbps'] },
};
// Début de chaque juz [sourate, aya]
const JUZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
const HIZB = [[1,1],[2,75],[2,142],[2,203],[2,253],[3,15],[3,93],[3,171],[4,24],[4,88],[4,148],[5,27],[5,82],[6,36],[6,111],[7,1],[7,88],[7,171],[8,41],[9,34],[9,93],[10,26],[11,6],[11,84],[12,53],[13,19],[15,1],[16,51],[17,1],[17,99],[18,75],[20,1],[21,1],[22,1],[23,1],[24,21],[25,21],[26,111],[27,56],[28,51],[29,46],[31,22],[33,31],[34,24],[36,28],[37,145],[39,32],[40,41],[41,47],[43,24],[46,1],[48,18],[51,31],[55,1],[58,1],[62,1],[67,1],[72,1],[78,1],[87,1]];
const juzOf = (s, a) => { let j = 1; for (let i = 0; i < JUZ.length; i++) { const [js, ja] = JUZ[i]; if (s > js || (s === js && a >= ja)) j = i + 1; } return j; };
// Première aya de chaque page du mushaf de Médine (604 pages), d'après les données MIT de quran-qcf4
const PAGES = [[1,1],[2,1],[2,6],[2,17],[2,25],[2,30],[2,38],[2,49],[2,58],[2,62],[2,70],[2,77],[2,84],[2,89],[2,94],[2,102],[2,106],[2,113],[2,120],[2,127],[2,135],[2,142],[2,146],[2,154],[2,164],[2,170],[2,177],[2,182],[2,187],[2,191],[2,197],[2,203],[2,211],[2,216],[2,220],[2,225],[2,231],[2,234],[2,238],[2,246],[2,249],[2,253],[2,257],[2,260],[2,265],[2,270],[2,275],[2,282],[2,283],[3,1],[3,10],[3,16],[3,23],[3,30],[3,38],[3,46],[3,53],[3,62],[3,71],[3,78],[3,84],[3,92],[3,101],[3,109],[3,116],[3,122],[3,133],[3,141],[3,149],[3,154],[3,158],[3,166],[3,174],[3,181],[3,187],[3,195],[4,1],[4,7],[4,12],[4,15],[4,20],[4,24],[4,27],[4,34],[4,38],[4,45],[4,52],[4,60],[4,66],[4,75],[4,80],[4,87],[4,92],[4,95],[4,102],[4,106],[4,114],[4,122],[4,128],[4,135],[4,141],[4,148],[4,155],[4,163],[4,171],[4,176],[5,3],[5,6],[5,10],[5,14],[5,18],[5,24],[5,32],[5,37],[5,42],[5,46],[5,51],[5,58],[5,65],[5,71],[5,78],[5,84],[5,91],[5,96],[5,104],[5,109],[5,114],[6,1],[6,9],[6,19],[6,28],[6,36],[6,45],[6,53],[6,60],[6,69],[6,74],[6,82],[6,91],[6,95],[6,102],[6,111],[6,119],[6,125],[6,131],[6,138],[6,143],[6,147],[6,152],[6,158],[7,1],[7,12],[7,23],[7,31],[7,38],[7,44],[7,52],[7,58],[7,68],[7,74],[7,82],[7,88],[7,96],[7,105],[7,121],[7,131],[7,138],[7,144],[7,150],[7,156],[7,160],[7,164],[7,171],[7,179],[7,188],[7,196],[8,1],[8,9],[8,17],[8,26],[8,34],[8,41],[8,46],[8,53],[8,62],[8,70],[9,1],[9,7],[9,14],[9,21],[9,27],[9,32],[9,37],[9,41],[9,48],[9,55],[9,62],[9,69],[9,73],[9,80],[9,87],[9,94],[9,100],[9,107],[9,112],[9,118],[9,123],[10,1],[10,7],[10,15],[10,21],[10,26],[10,34],[10,43],[10,54],[10,62],[10,71],[10,79],[10,89],[10,98],[10,107],[11,6],[11,13],[11,20],[11,29],[11,38],[11,46],[11,54],[11,63],[11,72],[11,82],[11,89],[11,98],[11,109],[11,118],[12,5],[12,15],[12,23],[12,31],[12,38],[12,44],[12,53],[12,64],[12,70],[12,79],[12,87],[12,96],[12,104],[13,1],[13,6],[13,14],[13,19],[13,29],[13,35],[13,43],[14,6],[14,11],[14,19],[14,25],[14,34],[14,43],[15,1],[15,16],[15,32],[15,52],[15,71],[15,91],[16,7],[16,15],[16,27],[16,35],[16,43],[16,55],[16,65],[16,73],[16,80],[16,88],[16,94],[16,103],[16,111],[16,119],[17,1],[17,8],[17,18],[17,28],[17,39],[17,50],[17,59],[17,67],[17,76],[17,87],[17,97],[17,105],[18,5],[18,16],[18,21],[18,28],[18,35],[18,46],[18,54],[18,62],[18,75],[18,84],[18,98],[19,1],[19,12],[19,26],[19,39],[19,52],[19,65],[19,77],[19,96],[20,13],[20,38],[20,52],[20,65],[20,77],[20,88],[20,99],[20,114],[20,126],[21,1],[21,11],[21,25],[21,36],[21,45],[21,58],[21,73],[21,82],[21,91],[21,102],[22,1],[22,6],[22,16],[22,24],[22,31],[22,39],[22,47],[22,56],[22,65],[22,73],[23,1],[23,18],[23,28],[23,43],[23,60],[23,75],[23,90],[23,105],[24,1],[24,11],[24,21],[24,28],[24,32],[24,37],[24,44],[24,54],[24,59],[24,62],[25,3],[25,12],[25,21],[25,33],[25,44],[25,56],[25,68],[26,1],[26,20],[26,40],[26,61],[26,84],[26,112],[26,137],[26,160],[26,184],[26,207],[27,1],[27,14],[27,23],[27,36],[27,45],[27,56],[27,64],[27,77],[27,89],[28,6],[28,14],[28,22],[28,29],[28,36],[28,44],[28,51],[28,60],[28,71],[28,78],[28,85],[29,7],[29,15],[29,24],[29,31],[29,39],[29,46],[29,53],[29,64],[30,6],[30,16],[30,25],[30,33],[30,42],[30,51],[31,1],[31,12],[31,20],[31,29],[32,1],[32,12],[32,21],[33,1],[33,7],[33,16],[33,23],[33,31],[33,36],[33,44],[33,51],[33,55],[33,63],[34,1],[34,8],[34,15],[34,23],[34,32],[34,40],[34,49],[35,4],[35,12],[35,19],[35,31],[35,39],[35,45],[36,13],[36,28],[36,41],[36,55],[36,71],[37,1],[37,25],[37,52],[37,77],[37,103],[37,127],[37,154],[38,1],[38,17],[38,27],[38,43],[38,62],[38,84],[39,6],[39,11],[39,22],[39,32],[39,41],[39,48],[39,57],[39,68],[39,75],[40,8],[40,17],[40,26],[40,34],[40,41],[40,50],[40,59],[40,67],[40,78],[41,1],[41,12],[41,21],[41,30],[41,39],[41,47],[42,1],[42,11],[42,16],[42,23],[42,32],[42,45],[42,52],[43,11],[43,23],[43,34],[43,48],[43,61],[43,74],[44,1],[44,19],[44,40],[45,1],[45,14],[45,23],[45,33],[46,6],[46,15],[46,21],[46,29],[47,1],[47,12],[47,20],[47,30],[48,1],[48,10],[48,16],[48,24],[48,29],[49,5],[49,12],[50,1],[50,16],[50,36],[51,7],[51,31],[51,52],[52,15],[52,32],[53,1],[53,27],[53,45],[54,7],[54,28],[54,50],[55,19],[55,42],[55,70],[56,17],[56,51],[56,77],[57,4],[57,12],[57,19],[57,25],[58,1],[58,7],[58,12],[58,22],[59,4],[59,10],[59,17],[60,1],[60,6],[60,12],[61,6],[62,1],[62,9],[63,5],[64,1],[64,10],[65,1],[65,6],[66,1],[66,8],[67,1],[67,13],[67,27],[68,17],[68,43],[69,9],[69,36],[70,11],[70,41],[71,11],[72,1],[72,14],[73,1],[73,20],[74,19],[74,48],[75,20],[76,6],[76,26],[77,20],[78,1],[78,31],[79,17],[80,1],[80,41],[82,1],[83,5],[83,34],[84,25],[86,1],[87,11],[88,23],[89,23],[90,19],[92,10],[94,3],[96,13],[98,6],[100,6],[103,1],[106,1],[109,1],[112,1]];
const idxOf = (list, s, a) => { let k = 1; for (let i = 0; i < list.length; i++) { const [ls, la] = list[i]; if (s > ls || (s === ls && a >= la)) k = i + 1; else break; } return k; };
const THEMES = {
  emeraude:  { name: 'Émeraude & or',  sw: ['#0b1f19', '#fbf7ee', '#c9a24a'], meta: '#0f2a22' },
  manuscrit: { name: 'Manuscrit',      sw: ['#efe2c4', '#f8efd9', '#9b2c1f'], meta: '#e6d5ae', font: 'Cormorant+Garamond:wght@500;600;700' },
  minimal:   { name: 'Minimal clair',  sw: ['#f5f5f7', '#ffffff', '#1d4fd8'], meta: '#f5f5f7', font: 'Inter:wght@400;600;700' },
  nuit:      { name: 'Nuit étoilée',   sw: ['#0d1033', '#171b4a', '#f4e3a1'], meta: '#0d1033', font: 'Nunito:wght@400;600;800' },
  ludique:   { name: 'Ludique',        sw: ['#eafaf3', '#ffffff', '#16a36b'], meta: '#eafaf3', font: 'Baloo+2:wght@500;700;800' },
  desert:    { name: 'Sable du désert', sw: ['#f3e3c7', '#fffaf1', '#b8561b'], meta: '#f3e3c7', font: 'Lora:wght@500;600;700' },
  medina:    { name: 'Médina bleue',   sw: ['#dbe9fb', '#ffffff', '#2d6cdf'], meta: '#2d6cdf', font: 'Quicksand:wght@500;600;700' },
  oled:      { name: 'Noir OLED',      sw: ['#000000', '#0d0d0d', '#7dff9b'], meta: '#000000', font: 'Inter:wght@400;600&family=JetBrains+Mono:wght@500;700' },
};
function applyTheme() {
  const t = JEUX ? 'luqman' : EMBED ? 'daralquran' : THEMES[S.settings.theme] ? S.settings.theme : 'emeraude', th = JEUX ? { meta: '#0d4a44' } : EMBED ? { meta: '#0b3430' } : THEMES[t];
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name=theme-color]').setAttribute('content', th.meta);
  let l = document.getElementById('themeFont');
  if (th.font) {
    if (!l) { l = document.createElement('link'); l.id = 'themeFont'; l.rel = 'stylesheet'; l.crossOrigin = 'anonymous'; document.head.appendChild(l); }
    l.href = `https://fonts.googleapis.com/css2?family=${th.font}&display=swap`;
  } else if (l) l.remove();
}
Object.assign(ICONS, {
  'user': '<path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" />',
  'logout': '<path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" /><path d="M9 12h12l-3 -3" /><path d="M18 15l3 -3" />',
  'plus': '<path d="M12 5l0 14" /><path d="M5 12l14 0" />',
  'wifi-off': '<path d="M12 18l.01 0" /><path d="M9.172 15.172a4 4 0 0 1 5.656 0" /><path d="M6.343 12.343a7.963 7.963 0 0 1 3.864 -2.14m4.163 .155a7.965 7.965 0 0 1 3.287 2" /><path d="M3.515 9.515a12 12 0 0 1 3.544 -2.455m3.101 -.92a12 12 0 0 1 10.325 3.374" /><path d="M3 3l18 18" />',
  'bell': '<path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6" /><path d="M9 17v1a3 3 0 0 0 6 0v-1" />',
  'hash': '<path d="M5 9l14 0" /><path d="M5 15l14 0" /><path d="M11 4l-4 16" /><path d="M17 4l-4 16" />',
  'language': '<path d="M4 5h7" /><path d="M9 3v2c0 4.418 -2.239 8 -5 8" /><path d="M5 9c-.003 2.144 2.952 3.908 6.7 4" /><path d="M12 20l4 -9l4 9" /><path d="M19.1 18h-6.2" />',
  'zoom-exclamation': '<path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" /><path d="M21 21l-6 -6" /><path d="M10 13v.01" /><path d="M10 7v3" />',
  'help-circle': '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" /><path d="M12 17l0 .01" /><path d="M12 13.5a1.5 1.5 0 0 1 1 -1.5a2.6 2.6 0 1 0 -3 -4" />',
  'text-size': '<path d="M3 7v-2h13v2" /><path d="M10 5v14" /><path d="M12 19h-4" /><path d="M15 13v-1h6v1" /><path d="M18 12v7" /><path d="M17 19h2" />',
});
const SRS_STEPS = [10 * 60e3, 864e5, 3 * 864e5, 7 * 864e5, 16 * 864e5, 35 * 864e5, 90 * 864e5, 180 * 864e5];

/* ---------- State ---------- */
const defaultState = () => ({
  selected: [],
  modes: { premlettre: true, diff: true, apres: true, ordsou: true, intrus: true, erreur: true, faux: true, numero: true, trad: true, suivante: true, precedente: true, complete: true, mot: true, sourate: true, ordre: true, motamot: true, ecoute: true, recite: true, lettres: true, echo: true, efface: true },
  best: 0, goalDone: {},
  current: 'mix',
  settings: { theme: 'nuit', trad: true, pieges: true, level: 'normal', tajweed: true, reciter: 'Alafasy_128kbps', reciteType: 'mix', voice: true, goal: 20, opening: true, arScale: 1, cacheListen: true, remindAt: '20:00', readSpeed: 1 },
  srs: {}, days: {}, surah: {}, total: { n: 0, ok: 0 },
});
let S = load();
let pathOn = !!(S.path && S.path.active);
if (S.settings.tajweed === undefined) S.settings.tajweed = true;
if (!S.settings.level) S.settings.level = S.settings.pieges === false ? 'facile' : 'normal';
const LEVEL = () => S.settings.level;
if (!RECITERS[S.settings.reciter]) S.settings.reciter = 'Alafasy_128kbps';
if (!S.srsV2) { for (const k in S.srs) { const r = S.srs[k]; if (r.b > 0) r.b = Math.max(1, r.b - 1); } S.srsV2 = 1; }
if (S.ranges) { S.iv = S.iv || {}; for (const k in S.ranges) S.iv[k] = [S.ranges[k]]; delete S.ranges; }
function load() {
  try { const d = JSON.parse(localStorage.getItem(STORE_KEY)); if (d) return cleanState(d); } catch (e) {}
  return defaultState();
}
// Une sauvegarde peut venir d'un code collé ou d'un fichier : on ne garde que des valeurs du bon type (jamais de texte libre affiché)
function cleanState(d) {
  const def = defaultState(), obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, num = (x, v = 0) => typeof x === 'number' && isFinite(x) ? x : v;
  const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi, date = x => /^\d{4}-\d\d-\d\d$/.test(x), arr = x => Array.isArray(x) ? x : [], isS = x => int(x, 1, 114);
  const map = (o, okK, f) => { const r = {}; for (const [k, v] of Object.entries(obj(o))) if (okK(k)) r[k] = f(v); return r; };
  const st = obj(d.settings), se = { ...def.settings }, T = { ...def.settings, readS: 1, mushaf: false, pathSize: 5, pathPass: 90 };
  for (const k in T) if (typeof st[k] === typeof T[k]) se[k] = st[k];
  if (!/^\d\d:\d\d$/.test(se.remindAt)) se.remindAt = '20:00';
  if (!isS(se.readS)) delete se.readS;
  if (!THEMES[se.theme]) se.theme = def.settings.theme;
  if (!['facile', 'normal', 'difficile'].includes(se.level)) se.level = 'normal';
  if (!['mix', 'suite', 'fin'].includes(se.reciteType)) se.reciteType = 'mix';
  if (!RECITERS[se.reciter]) se.reciter = def.settings.reciter;
  if (['sel', 'order', 'reverse', 'custom', 'classic'].includes(st.pathKind)) se.pathKind = st.pathKind;
  if (Array.isArray(st.pathRanges)) se.pathRanges = st.pathRanges.filter(r => Array.isArray(r) && isS(r[0]) && isS(r[1])).map(r => [r[0], r[1]]);
  const vk = k => /^\d{1,3}:\d{1,3}$/.test(k), sk = k => /^\d{1,3}$/.test(k), cnt = v => ({ n: num(obj(v).n), ok: num(obj(v).ok) });
  const iv = map(d.iv, sk, l => arr(l).filter(r => Array.isArray(r) && int(r[0], 1, 286) && int(r[1], 1, 286)).map(r => [r[0], r[1]])); for (const k in iv) if (!iv[k].length) delete iv[k];
  const out = { ...def, settings: se, modes: { ...def.modes }, selected: [...new Set(arr(d.selected).filter(isS))].sort((a, b) => a - b), iv,
    current: ['mix', 'defi', 'mast'].includes(d.current) || MODES[d.current] ? d.current : 'mix', best: num(d.best), total: cnt(d.total),
    srs: map(d.srs, vk, r => ({ b: Math.max(0, Math.min(SRS_STEPS.length - 1, num(obj(r).b))), n: num(obj(r).n), k: num(obj(r).k), d: num(obj(r).d) })),
    days: map(d.days, date, v => num(v)), surah: map(d.surah, sk, cnt), goalDone: map(d.goalDone, date, () => 1),
    mast: map(d.mast, sk, v => ({ c: num(obj(v).c), d: date(obj(v).d) ? v.d : '', h: num(obj(v).h) })), recentIds: arr(d.recentIds).filter(x => int(x, 0, 6235)) };
  for (const k in def.modes) if (typeof obj(d.modes)[k] === 'boolean') out.modes[k] = d.modes[k];
  if (d.srsV2) out.srsV2 = 1;
  if (d.ranges && !d.iv) out.iv = map(d.ranges, sk, r => [r]);
  for (const k of ['_u', '_r']) if (num(d[k])) out[k] = d[k];
  for (const k of ['lastBackup', 'lastOpening']) if (date(d[k])) out[k] = d[k];
  const ot = obj(d.okToday); if (date(ot.d)) out.okToday = { d: ot.d, ids: arr(ot.ids).filter(x => int(x, 0, 6235)) };
  const P = obj(d.path);
  if (isS(P.s) && int(P.size, 1, 50) && int(P.bi, 0, 286) && int(P.st, 0, 4)) { const seq = arr(P.seq).filter(isS); out.path = { s: P.s, seq: seq.length ? seq : [P.s], k: int(P.k, 0, 113) ? P.k : 0, size: P.size, bi: P.bi, st: P.st, hist: arr(P.hist).filter(x => x === 0 || x === .5 || x === 1), active: !!P.active, done: !!P.done }; }
  return out;
}
const save = keep => { if (!ME) return; if (!keep) S._u = Date.now(); localStorage.setItem(STORE_KEY, JSON.stringify(S)); if (typeof schedFb === 'function') schedFb(); };
applyTheme();
const applyScale = () => document.documentElement.style.setProperty('--as', S.settings.arScale || 1);
applyScale();

/* ---------- Data ---------- */
let SURAHS = [], AYAS = [], AYA_IDX = new Map(), INV = new Map(), DF = new Map();

function norm(t) {
  return t.replace(/ٰ/g, 'ا')
    .replace(/[ؐ-ًؚ-ٟۖ-ۭـ]/g, '')
    .replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '')
    .replace(/[^ء-ي\s]/g, '').replace(/\s+/g, ' ').trim();
}
// clé de comparaison tolérante (orthographe uthmani vs standard)
const key = w => w.replace(/[اوي]/g, '');

function tokens(ar) {
  const out = [];
  for (const t of ar.split(/\s+/)) {
    if (!t) continue;
    if (!norm(t) && out.length) out[out.length - 1] += ' ' + t; else out.push(t);
  }
  return out;
}

const TJ = new Map();
async function loadTajweed() {
  try { const f = await (await fetch('data/tajweed.json')).json(); AYAS.forEach((a, i) => { if (f[i] && f[i].length && !TJ.has(a.ar)) TJ.set(a.ar, f[i]); }); } catch (e) {}
}
function tjText(text) {
  if (!S.settings.tajweed) return text;
  const sp = TJ.get(text); if (!sp) return text;
  let out = '', p = 0;
  for (let i = 0; i < sp.length; i += 3) { const a = sp[i], b = sp[i + 1]; if (a < p) continue; out += text.slice(p, a) + `<span class="tj-${sp[i + 2]}">${text.slice(a, b)}</span>`; p = b; }
  return out + text.slice(p);
}
const TJ_INFO = {
  h: ['Hamzat al-wasl', 'Ne se prononce pas quand on enchaîne avec le mot d’avant. Se prononce seulement si on commence la lecture par ce mot.'],
  l: ['Lam solaire (shamsiyya)', 'Le lam ne se prononce pas : on passe directement à la lettre suivante, qui porte la chadda.'],
  s: ['Lettre muette', 'Cette lettre est écrite mais ne se prononce pas.'],
  n: ['Madd naturel (tabi‘i)', 'Allonger 2 temps, pas plus.'],
  p: ['Madd permis (‘arid / lin)', 'À l’arrêt sur ce mot : allonger 2, 4 ou 6 temps (garder la même durée partout). En enchaînant : 2 temps.'],
  o: ['Madd obligatoire (muttasil / munfasil)', 'Allonger 4 ou 5 temps, car une hamza suit la lettre de madd (dans le même mot ou au début du mot suivant).'],
  m: ['Madd nécessaire (lazim)', 'Allonger obligatoirement 6 temps.'],
  q: ['Qalqala', 'Faire « rebondir » la lettre (ق ط ب ج د) quand elle est sans voyelle, plus fort à l’arrêt.'],
  g: ['Ghunna', 'Nasaliser (son du nez) le ن ou le م avec chadda pendant 2 temps.'],
  f: ['Ikhfa', 'Cacher le ن sakin / tanwin : son du nez pendant 2 temps, langue prête pour la lettre suivante.'],
  c: ['Ikhfa labial (shafawi)', 'م sakin suivi de ب : lèvres fermées doucement, son du nez pendant 2 temps.'],
  a: ['Idgham avec ghunna', 'Le ن sakin / tanwin se fond dans la lettre suivante (ي ن م و) avec son du nez pendant 2 temps.'],
  u: ['Idgham sans ghunna', 'Le ن sakin / tanwin se fond complètement dans le ل ou le ر, sans son du nez.'],
  w: ['Idgham labial (shafawi)', 'م sakin suivi de م : les fondre en un seul م avec chadda et son du nez pendant 2 temps.'],
  i: ['Iqlab', 'Le ن sakin / tanwin devant ب se transforme en م caché : son du nez pendant 2 temps.'],
  d: ['Idgham mutajanisayn', 'Deux lettres de même point de sortie : la première se fond dans la seconde.'],
  b: ['Idgham mutaqaribayn', 'Deux lettres proches : la première se fond dans la seconde.']
};
const TJ_MARKS = /[\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2]/g, TJ_TANW = /[\u064B-\u064D\u08F0-\u08F2]/, TJ_HAMZA = /[ءأإؤئآ\u0654\u0655]/;
function tjCtx(span) {   // retrouve le texte du verset et la place de la lettre colorée
  const len = root => { const r = document.createRange(); r.setStart(root, 0); r.setEndBefore(span); return r.toString().length; };
  const mw = span.closest('.mw');
  if (mw) {
    const x = AYA_IDX.get(mw.dataset.s + ':' + mw.dataset.a); if (!x) return null;
    const ws = x.ar.split(' '); let off = 0; for (let j = 0; j < +mw.dataset.w; j++) off += ws[j].length + 1;
    off += len(mw); return { t: x.ar, a: off, b: off + span.textContent.length };
  }
  const box = span.closest('.ar, .ra, p, div'); if (!box) return null;
  const a = len(box); return { t: box.textContent, a, b: a + span.textContent.length };
}
function tjRefine(span, k) {
  const inf = TJ_INFO[k], c = tjCtx(span); if (!c) return inf;
  const sps = TJ.get(c.t); if (sps) for (let i = 0; i < sps.length; i += 3) if (sps[i] <= c.a && c.a < sps[i + 1]) { c.a = sps[i]; c.b = sps[i + 1]; break; }   // règle complète, même coupée entre deux mots
  const seg = c.t.slice(c.a, c.b), L = [...seg.replace(TJ_MARKS, '')].filter(ch => ch !== ' ' && ch !== 'ـ');
  const sameWord = !seg.includes(' ');
  if (k === 'o') {
    let after = c.t.slice(c.b), w = after.split(' ')[0];
    const inWord = TJ_HAMZA.test(w), nx = after.startsWith(' ') ? after.slice(1) : after.slice(after.indexOf(' ') + 1);
    const nextHamza = after.indexOf(' ') >= 0 && TJ_HAMZA.test([...nx.replace(TJ_MARKS, '')][0] || '');
    if (inWord) return ['Madd muttasil (lié)', 'La hamza est dans le même mot que la lettre de madd. Allonger 4 ou 5 temps (obligatoire), toujours la même durée.'];
    if (nextHamza) return ['Madd munfasil (séparé)', 'La lettre de madd termine le mot et la hamza commence le mot suivant. Allonger 4 ou 5 temps (permis), en gardant la même durée dans toute la lecture.'];
    return inf;
  }
  if ('fauiycwg'.includes(k)) {
    const first = L[0], tanwin = TJ_TANW.test(seg) || (k === 'i' && seg.includes('\u06E2') && first !== 'ن'), next = L[L.length - 1];
    let what = tanwin ? 'un tanwin (ً ٍ ٌ)' : first === 'ن' ? 'un ن sakin' : first === 'م' ? 'un م sakin' : null;
    if (k === 'g') what = first === 'ن' ? 'un ن avec chadda' : first === 'م' ? 'un م avec chadda' : null;
    if (!what) return inf;
    const where = k === 'g' ? '' : ` devant ${next} (${sameWord ? 'dans le même mot' : 'dans le mot suivant'})`;
    return [inf[0] + ' · ' + (tanwin ? 'tanwin' : first === 'ن' ? 'noun sakina' : 'mim'), `Ici : ${what}${where}. ` + inf[1]];
  }
  return inf;
}
function tjPop(span, k) {
  const inf = tjRefine(span, k); if (!inf) return;
  const mw = span.closest('.mw'); if (mw) { wordPop(mw, `<div class="wtj"><b class="tj-${k}">● ${inf[0]}</b><div>${inf[1]}</div></div>`); return; }
  $('#tjpop')?.remove();
  const p = document.createElement('div'); p.id = 'tjpop';
  p.innerHTML = `<b class="tj-${k}">● ${inf[0]}</b><div>${inf[1]}</div>`;
  document.body.appendChild(p);
  const r = span.getBoundingClientRect(), w = Math.min(320, innerWidth - 20);
  p.style.width = w + 'px';
  p.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px';
  const top = r.bottom + 8; p.style.top = (top + p.offsetHeight > innerHeight - 70 ? r.top - p.offsetHeight - 8 : top) + 'px';
  clearTimeout(tjPop.t); tjPop.t = setTimeout(() => p.remove(), 6000);
}
document.addEventListener('click', e => {
  const sp = e.target.closest('[class^="tj-"]');
  if (sp && !sp.classList.contains('tjdot')) { e.stopPropagation(); e.preventDefault(); tjPop(sp, sp.className.slice(3, 4)); return; }
  $('#tjpop')?.remove(); if (!e.target.closest('.mw')) $('#wpop')?.remove();
}, true);

/* ---------- Lire : toucher un mot = phonétique + sens ---------- */
let WORDS = null;
function loadWords() {
  return WORDS || (WORDS = Promise.all([fetch('data/words.json').then(r => r.json()), fetch('data/gloss-fr.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))]).then(([w, fr]) => ({ G: w.G, w: w.w, fr })));
}
// Phonétique adaptée à la lecture française (à partir de la translittération quran.com)
function frPh(t) {
  const V = 'aiuāīūeo', SUN = '(th|dh|sh|ṣ|ḍ|ṭ|ẓ|t|d|r|z|s|n)';
  let s = t.replace(/'/g, '');
  s = s.replace(/^l-/, 'al-');                                   // article en début de mot
  s = s.replace(new RegExp('l-' + SUN, 'g'), (m, c) => c + '-' + c); // lettres solaires : ar-raḥmân
  s = s.replace(new RegExp('([' + V + '])s(?=[' + V + '])', 'g'), '$1ss'); // s entre voyelles
  s = s.replace(/sh/g, 'ch').replace(/j/g, 'dj');
  s = s.replace(new RegExp('ay(?![' + V + 'y])', 'g'), 'aï').replace(new RegExp('aw(?![' + V + 'w])', 'g'), 'a\u0001');
  s = s.replace(/([aā])i/g, '$1ï');
  s = s.replace(/ū/g, 'oû').replace(/u/g, 'ou').replace(/ā/g, 'â').replace(/ī/g, 'î').replace(/\u0001/g, 'ou').replace(/(l-l|ll)ah/g, '$1âh');
  s = s.replace(/(a|i)n$/, '$1ne');                              // évite la nasale : houdane, mine
  return s;
}
async function wordPop(el, tj = '') {
  const s = +el.dataset.s, a = +el.dataset.a, wi = +el.dataset.w, x = AYA_IDX.get(s + ':' + a); if (!x) return;
  $('#tjpop')?.remove(); $('#wpop')?.remove();
  const p = document.createElement('div'); p.id = 'wpop'; document.body.appendChild(p);
  const ar = x.ar.split(' ')[wi];
  p.innerHTML = `<div class="wa ar">${esc(ar)}</div><div class="wm">…</div>${tj}`;
  const place = () => {
    const r = el.getBoundingClientRect(), w = Math.min(300, innerWidth - 20);
    p.style.width = w + 'px';
    p.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px';
    const top = r.bottom + 8; p.style.top = (top + p.offsetHeight > innerHeight - 20 ? Math.max(10, r.top - p.offsetHeight - 8) : top) + 'px';
  };
  place();
  const D = await loadWords(), row = D.w[AYAS.indexOf(x)], e = row && row[wi];
  if (!$('#wpop')) return;
  if (!e) p.innerHTML = `<div class="wa ar">${esc(ar)}</div><div class="wm">Pas de données pour ce mot.</div>${tj}`;
  else {
    const fr = D.fr[e[1]], en = D.G[e[1]];
    p.innerHTML = `<div class="wa ar">${esc(ar)}</div><div class="wt">${esc(frPh(e[0]))}</div><div class="wm">${esc(fr || en)}</div>${fr ? '' : '<small>sens en anglais (quran.com)</small>'}${tj}`;
  }
  place(); clearTimeout(wordPop.t); wordPop.t = setTimeout(() => p.remove(), 9000);
}
async function loadData() {
  const res = await fetch('data/quran.json');
  const raw = await res.json();
  raw.forEach((s, si) => {
    SURAHS.push({ i: si + 1, ar: s.n, tr: s.t, fr: s.f, type: s.m, count: s.v.length, juz: juzOf(si + 1, 1) });
    s.v.forEach((v, vi) => {
      const tk = tokens(v[0]);
      const nw = tk.map(norm);
      const a = { id: AYAS.length, s: si + 1, a: vi + 1, ar: v[0], fr: v[1], tk, nw };
      AYA_IDX.set(a.s + ':' + a.a, a);
      AYAS.push(a);
    });
  });
  loadTajweed();
  for (const a of AYAS) { const k = tkey(a); if (!SAME.has(k)) SAME.set(k, []); SAME.get(k).push(a); }
  // index inversé pour retrouver les ayat proches (mutashabihat)
  for (const a of AYAS) for (const w of new Set(a.nw)) {
    if (!w) continue;
    DF.set(w, (DF.get(w) || 0) + 1);
    if (!INV.has(w)) INV.set(w, []);
    INV.get(w).push(a.id);
  }
}
const aya = (s, a) => AYA_IDX.get(s + ':' + a);
const tkey = a => a.nw.join(' ');
let SAME = new Map();   // texte normalisé → ayat identiques (ex. فبأي آلاء ربكما تكذبان)
const sameText = a => SAME.get(tkey(a)) || [a];
const next = x => aya(x.s, x.a + 1);
const prev = x => aya(x.s, x.a - 1);
const surahName = s => SURAHS[s - 1].tr;

function similar(target, n = 3, opts = {}) {
  const { exclude = new Set(), filter = null, words = target.nw } = opts;
  const N = AYAS.length, score = new Map();
  for (const w of new Set(words)) {
    const df = DF.get(w); if (!df || df > 700) continue;
    const idf = Math.log(N / df);
    for (const id of INV.get(w)) score.set(id, (score.get(id) || 0) + idf);
  }
  const res = [];
  for (const [id, sc] of score) {
    const b = AYAS[id];
    if (id === target.id || exclude.has(id) || (filter && !filter(b))) continue;
    let s2 = sc;
    if (b.nw[0] === words[0]) s2 += 3;
    if (b.nw[0] === words[0] && b.nw[1] === words[1]) s2 += 4;
    s2 /= 1 + 0.03 * Math.abs(b.nw.length - words.length);
    res.push([id, s2]);
  }
  res.sort((x, y) => y[1] - x[1]);
  return res.slice(0, n).map(r => AYAS[r[0]]);
}

/* ---------- Pool & SRS ---------- */
let POOL = [];
// sélection : sourates cochées + plages d'ayat (S.iv[s] = [[de, à], …], absent = sourate entière)
function ivOf(s) { if (!S.selected.includes(s)) return []; return (S.iv && S.iv[s]) || [[1, SURAHS[s - 1].count]]; }
function setIv(s, list) {
  const n = SURAHS[s - 1].count; S.iv = S.iv || {};
  list = list.map(([f, t]) => [Math.max(1, Math.min(f, t)), Math.min(n, Math.max(f, t))]).filter(([f, t]) => f <= t).sort((x, y) => x[0] - y[0]);
  const m = []; for (const r of list) { const l = m[m.length - 1]; if (l && r[0] <= l[1] + 1) l[1] = Math.max(l[1], r[1]); else m.push(r.slice()); }
  if (!m.length) { S.selected = S.selected.filter(x => x !== s); delete S.iv[s]; return; }
  if (!S.selected.includes(s)) S.selected = [...S.selected, s].sort((a, b) => a - b);
  if (m.length === 1 && m[0][0] === 1 && m[0][1] === n) delete S.iv[s]; else S.iv[s] = m;
}
function subIv(list, f, t) { const out = []; for (const [a, b] of list) { if (b < f || a > t) out.push([a, b]); else { if (a < f) out.push([a, f - 1]); if (b > t) out.push([t + 1, b]); } } return out; }
const range = s => { const l = ivOf(s); return l.length ? [l[0][0], l[l.length - 1][1]] : [1, SURAHS[s - 1].count]; };
const inSel = a => ivOf(a.s).some(([f, t]) => a.a >= f && a.a <= t);
// juz / hizb : étendues d'ayat (index dans AYAS)
function divSpans(list) { return list.map(([s, a], i) => [aya(s, a).id, i + 1 < list.length ? aya(...list[i + 1]).id - 1 : AYAS.length - 1]); }
function spanCount(st, en) { let k = 0; for (let i = st; i <= en; i++) if (inSel(AYAS[i])) k++; return k; }
function toggleSpan(st, en, forceAdd) {
  const full = !forceAdd && spanCount(st, en) === en - st + 1;
  const per = {}; for (let i = st; i <= en; i++) { const a = AYAS[i]; const p = per[a.s] || (per[a.s] = [a.a, a.a]); p[1] = a.a; }
  for (const k in per) { const s2 = +k, [f, t] = per[k]; setIv(s2, full ? subIv(ivOf(s2), f, t) : [...ivOf(s2), [f, t]]); }
  save(); buildPool(); renderSurahs();
}
let POOL_IDS = new Set();
const selPool = () => AYAS.filter(inSel);   // les versets cochés (le parcours restreint temporairement POOL)
function buildPool() { POOL = mast ? selPool().filter(a => a.s === mast.s) : pathView ? pathVerses() : selPool(); POOL_IDS = new Set(POOL.map(a => a.id)); }
const inPool = a => !!a && POOL_IDS.has(a.id);
const rec = a => S.srs[a.s + ':' + a.a];

// ayat vues récemment : on évite de les reproposer tout de suite
const recent = (S.recentIds || []).slice();
function rememberCard(q) {
  for (const a of [q.target, q.show, ...(q.seq || [])]) if (a) { const i = recent.indexOf(a.id); if (i >= 0) recent.splice(i, 1); recent.push(a.id); }
  const max = Math.max(3, Math.min(60, Math.floor(POOL.length * 0.7)));
  while (recent.length > max) recent.shift();
  S.recentIds = recent.slice();
}
let weakMode = false;
const isWeak = a => { const r = rec(a); return !!r && r.n > r.k && r.b <= 1; };
const weakList = () => POOL.filter(isWeak).sort((x, y) => (rec(x).b - rec(y).b) || ((rec(y).n - rec(y).k) - (rec(x).n - rec(x).k)));
function updateWeakBar() {
  const el = $('#weakBar'); if (!el) return;
  el.hidden = !weakMode;
  if (weakMode) el.innerHTML = `<span>${ic('target-arrow')} Zones faibles : ${weakList().length} versets fragiles</span><button data-weakoff>Quitter</button>`;
}
function pickTarget(filter, tgt = a => a) {
  let cand = POOL.filter(filter);
  if (!cand.length) return null;
  if (weakMode) { const wk = cand.filter(isWeak); if (wk.length) cand = wk; else { weakMode = false; toast('Plus aucune zone faible, bravo !'); updateWeakBar(); } }
  const rs = new Set(recent), near = a => { const t = tgt(a); return rs.has(a.id) || rs.has(t.id) || (next(a) && rs.has(next(a).id)) || (prev(a) && rs.has(prev(a).id)); };
  const c1 = cand.filter(a => !near(a)), c2 = cand.filter(a => !rs.has(a.id) && !rs.has(tgt(a).id));
  cand = c1.length ? c1 : c2.length ? c2 : cand;
  // déjà réussies aujourd'hui : on les laisse tranquilles (sauf s'il n'y a plus rien d'autre)
  const okSet = new Set(S.okToday && S.okToday.d === today() ? S.okToday.ids : []);
  const c3 = cand.filter(a => !okSet.has(a.id)); if (c3.length) cand = c3;
  const now = Date.now();
  const due = cand.filter(a => { const r = rec(a); return r && r.d <= now; }).sort((x, y) => rec(x).d - rec(y).d);
  const fresh = cand.filter(a => !rec(a));
  const r = Math.random();
  if (fresh.length && (r < 0.5 || !due.length)) {
    // nouvelles ayat : on répartit entre TOUTES les sourates cochées (une sourate = une chance égale)
    const by = new Map(); for (const a of fresh) { if (!by.has(a.s)) by.set(a.s, []); by.get(a.s).push(a); }
    return pick(pick([...by.values()]));
  }
  if (due.length) return pick(due.slice(0, 15));
  const w = cand.map(a => 1 / (1 + ((rec(a) || {}).b || 0)));
  let t = Math.random() * w.reduce((x, y) => x + y, 0);
  for (let i = 0; i < cand.length; i++) { t -= w[i]; if (t <= 0) return cand[i]; }
  return pick(cand);
}

function grade(a, g) { // g: 'ok' | 'mid' | 'ko'
  const k = a.s + ':' + a.a, r = S.srs[k] || { b: 0, n: 0, k: 0 };
  r.n++; if (g === 'ok') { r.k++; if (!S.okToday || S.okToday.d !== today()) S.okToday = { d: today(), ids: [] }; if (!S.okToday.ids.includes(a.id)) S.okToday.ids.push(a.id); }
  r.b = g === 'ok' ? Math.min(r.b + 1, SRS_STEPS.length - 1) : g === 'mid' ? Math.max(1, r.b - 1) : 0;
  r.d = Date.now() + SRS_STEPS[r.b];
  S.srs[k] = r;
  const st = S.surah[a.s] || { n: 0, ok: 0 }; st.n++; if (g === 'ok') st.ok++; S.surah[a.s] = st;
  S.total.n++; if (g === 'ok') S.total.ok++;
  S.days[today()] = (S.days[today()] || 0) + 1;
  session.n++; if (g === 'ok') session.ok++;
  save(); updateSession();
}

/* ---------- Audio ---------- */
// pas d'audio automatique tant que tu n'as pas touché l'écran (ouverture de l'appli)
let userActed = false;
addEventListener('pointerdown', () => { userActed = true; }, { once: true, capture: true });
let player = new Audio(), pre = new Audio(); pre.preload = 'auto';   // 2 lecteurs : l'aya suivante est déjà chargée => écoute fluide
const dirIdx = {};
function recDirs() { return (RECITERS[S.settings.reciter] || RECITERS.Alafasy_128kbps).d; }
function audioUrl(a, k) { return `https://everyayah.com/data/${recDirs()[k]}/${pad3(a.s)}${pad3(a.a)}.mp3`; }
const needsBasmala = a => a.a === 1 && a.s !== 1 && a.s !== 9;   // début de sourate : on récite d'abord la basmala
function play(a, then, fromReader, nextA, skipB) {
  if (!fromReader && typeof readStop === 'function') readStop();
  if (!skipB && needsBasmala(a)) return play(aya(1, 1), () => play(a, then, fromReader, nextA, true), fromReader, a, true);
  clearInterval(window._pt); player.pause(); player.onended = null;
  let k = dirIdx[S.settings.reciter] || 0;
  const start = () => {
    const u = audioUrl(a, k);
    if (pre.dataset.u === u && pre.readyState >= 3) { const t = player; player = pre; pre = t; pre.onended = pre.onerror = null; pre.pause(); pre.dataset.u = ''; }
    else player.src = u;
    player.onerror = () => { const n = recDirs().length; if (k + 1 < n) { k++; dirIdx[S.settings.reciter] = k; start(); } else toast('Audio indisponible pour ce récitateur'); };
    // on enchaîne un peu AVANT la fin du fichier (le silence final est coupé) => pas de trou entre les ayat
    let fired = false; const fire = () => { if (fired) return; fired = true; clearInterval(window._pt); if (then) then(); };
    clearInterval(window._pt);
    player.onended = fire;
    try { player.currentTime = 0; } catch (e) {}
    { const sp = fromReader ? (S.settings.readSpeed || 1) : 1; player.defaultPlaybackRate = sp; player.playbackRate = sp; }   // la vitesse est remise à 1 à chaque nouveau fichier : on la réapplique
    player.play().catch(() => {});
    if (then) window._pt = setInterval(() => { if (!player.paused && player.duration > 0 && player.duration - player.currentTime <= 0.15) fire(); }, 25);
    if (S.settings.cacheListen) setTimeout(() => cacheAudio(u), 1500);
    if (nextA) { const nx = needsBasmala(nextA) && !skipB && nextA !== a ? aya(1, 1) : nextA, nu = audioUrl(nx, k); if (pre.dataset.u !== nu) { pre.dataset.u = nu; pre.src = nu; pre.load(); }
      cacheAudio(nu); }   // téléchargé tout de suite dans le cache : le mobile ne précharge pas toujours, le cache oui
  };
  start();
}

/* ---------- (suite audio) ---------- */
const AUDIO_CACHE = 'murajaa-audio';
async function cacheAudio(url) {
  try { const c = await caches.open(AUDIO_CACHE); if (await c.match(url)) return true; const r = await fetch(url, { mode: 'cors' }); if (!r.ok) return false; await c.put(url, r); return true; } catch (e) { return false; }
}
function stopAudio() { clearInterval(window._pt); player.onended = null; player.pause(); pre.pause(); }
function toast(msg) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2500); }
function playSeq(list) { let i = 0; const go = () => { if (i < list.length) { const x = list[i++]; play(x, go, undefined, list[i]); } }; go(); }

/* ---------- Helpers d'affichage ---------- */
function arSize(text) { const l = text.length; return l > 380 ? 'xs' : l > 160 ? 'small' : ''; }
function arBlock(text, extra = '') { return `<div class="ar ${arSize(text)} ${extra}">${tjText(text)}</div>`; }
function frBlock(a) { return S.settings.trad ? `<div class="fr">${esc(a.fr)}</div>` : ''; }
function refLine(a) { return `<div class="ref">${esc(surahName(a.s))} · ${a.s}:${a.a} <button class="play" data-play="${a.s}:${a.a}" aria-label="Écouter">${ic('volume')}</button></div>`; }
// préfixes minimaux pour distinguer des propositions (versets qui se ressemblent)
function distinctPrefixes(list, min = 5, max = 40) {
  for (let L = min; L <= max; L++) {
    const keys = list.map(t => t.slice(0, L).map(w => norm(w)).join(' '));
    if (new Set(keys).size === keys.length) return list.map(t => t.slice(0, L).join(' ') + (t.length > L ? ' …' : ''));
  }
  return list.map(t => t.join(' '));
}
function distinctSuffixes(list, min = 5, max = 40) {
  const rev = distinctPrefixes(list.map(t => t.slice().reverse()), min, max);
  return list.map((t, i) => { const L = Math.min(t.length, rev[i].replace(' …', '').split(' ').length); return (t.length > L ? '… ' : '') + t.slice(t.length - L).join(' '); });
}
const fill = (arr, more) => { const ids = new Set(arr.map(x => x.id)); for (const m of more) if (arr.length < 4 && !ids.has(m.id)) { arr.push(m); ids.add(m.id); } return arr; };
function distractorsFor(correct, exclude = [], ok = () => true) {
  const ex = new Set([correct.id, ...exclude.map(x => x.id)]);
  const seen = new Set([correct.nw.join(' ')]);
  const uniq = a => { const k = a.nw.join(' '); if (seen.has(k) || !ok(a)) return false; seen.add(k); return true; };
  const d = (S.settings.pieges ? similar(correct, 8, { exclude: ex }) : []).filter(uniq).slice(0, LEVEL() === 'facile' ? 2 : LEVEL() === 'difficile' ? 4 : 3);
  const more = shuffle(POOL.length > 6 ? POOL : AYAS).filter(x => !ex.has(x.id)).slice(0, 30).filter(uniq);
  return fill([correct, ...d], more).slice(1, LEVEL() === 'facile' ? 3 : LEVEL() === 'difficile' ? 5 : 4);
}

/* ---------- Construction des questions ---------- */
// mot d'un verset remplacé par un autre mot plausible (autre verset proche)
function wordChoices(x, i, n = 3) {
  const wn = x.nw[i], pool = new Map();
  const src = S.settings.pieges ? similar(x, 8) : shuffle(POOL).slice(0, 8);
  for (const b of [...src, ...shuffle(POOL).slice(0, 25)]) {
    const j = Math.min(i, b.tk.length - 1);
    for (const k of [j, j - 1, j + 1, rand(b.tk.length)]) { const w = b.tk[k], m = b.nw[k]; if (w && m && m.length >= 3 && m !== wn && !pool.has(m)) pool.set(m, w); }
    if (pool.size >= 12) break;
  }
  return shuffle([...pool.values()]).slice(0, n);
}
function altWord(x) {
  const idxs = x.nw.map((w, i) => w.length >= 3 ? i : -1).filter(i => i >= 0); if (!idxs.length) return null;
  const i = pick(idxs), w = wordChoices(x, i, 1)[0]; return w ? { i, word: w } : null;
}
function buildQuestion(mode) {
  switch (mode) {
    case 'erreur': {
      const x = pickTarget(a => a.tk.length >= 4 && a.tk.length <= 20); if (!x) return null;
      const alt = altWord(x); if (!alt) return null;
      const words = x.tk.slice(); words[alt.i] = alt.word;
      if (SAME.has(words.map(norm).join(' '))) return null;   // le verset modifié existe vraiment ailleurs
      return { mode, target: x, prompt: 'Un mot a été remplacé : touche-le', errWords: words, bad: alt.i };
    }
    case 'faux': {
      const x = pickTarget(a => a.nw.filter(w => w.length >= 3).length >= 2); if (!x) return null;
      let alt = Math.random() < .5 ? altWord(x) : null, shown = x.tk.join(' ');
      if (alt) { const t = x.tk.slice(); t[alt.i] = alt.word; shown = t.join(' '); }
      return { mode, target: x, prompt: 'Ce verset est-il écrit correctement ?', showHtml: arBlock(shown),
        opts: [{ html: 'Correct', good: !alt, fr: true }, { html: 'Un mot est faux', good: !!alt, fr: true }] };
    }
    case 'numero': {
      const x = pickTarget(a => SURAHS[a.s - 1].count >= 4); if (!x) return null;
      const n = SURAHS[x.s - 1].count, valid = new Set(sameText(x).filter(y => y.s === x.s).map(y => y.a)); valid.add(x.a);
      const near = shuffle([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map(d => x.a + d).filter(v => v >= 1 && v <= n && !valid.has(v)));
      const wrong = near.slice(0, 3); while (wrong.length < 3) { const v = 1 + rand(n); if (!valid.has(v) && !wrong.includes(v)) wrong.push(v); }
      const opts = shuffle([x.a, ...wrong]).map(v => ({ html: String(v), good: valid.has(v), fr: true }));
      return { mode, target: x, prompt: 'Quel est le numéro de ce verset ?', showHtml: arBlock(x.ar) + (LEVEL() === 'difficile' ? '' : frBlock(x)), opts, hideRef: true };
    }
    case 'trad': {
      const x = pickTarget(a => !!a.fr); if (!x) return null;
      const valid = new Set(sameText(x).map(tkey));
      const opts = shuffle([x, ...distractorsFor(x, [], o => !valid.has(tkey(o)))]);
      const labels = distinctPrefixes(opts.map(o => o.tk));
      return { mode, target: x, prompt: 'Quel verset correspond à cette traduction ?', showHtml: `<div class="fr trq">${esc(x.fr)}</div>`, opts: opts.map((o, i) => ({ html: labels[i], good: valid.has(tkey(o)) })), hideRef: true };
    }
    case 'intrus': {
      const x = pickTarget(() => true); if (!x) return null;
      const keys = new Set([tkey(x)]);
      const same = []; for (const a of shuffle(POOL.filter(a => a.s === x.s && a.id !== x.id))) { if (same.length === 2) break; if (!keys.has(tkey(a))) { keys.add(tkey(a)); same.push(a); } } if (same.length < 2) return null;
      const cands = [...(S.settings.pieges ? similar(x, 10) : []), ...shuffle(POOL), ...shuffle(AYAS).slice(0, 60)].filter(a => a.s !== x.s && !keys.has(tkey(a)) && !sameText(a).some(y => y.s === x.s));
      const intr = cands[0]; if (!intr) return null;
      const items = shuffle([x, ...same, intr]), labels = distinctPrefixes(items.map(o => o.tk));
      return { mode, target: x, revealAya: intr, prompt: `Quel verset n’est PAS de la sourate ${esc(surahName(x.s))} ?`, opts: items.map((o, i) => ({ html: labels[i], good: o === intr })) };
    }
    case 'suivante': case 'precedente': {
      const isNext = mode === 'suivante';
      const x = pickTarget(a => isNext ? inPool(next(a)) : inPool(prev(a)), a => isNext ? next(a) : prev(a)); if (!x) return null;
      const ans = isNext ? next(x) : prev(x);
      // si l'aya affichée existe ailleurs à l'identique, ce qui la suit là-bas est aussi juste → on l'écarte des leurres
      const valid = new Set(sameText(x).map(y => isNext ? next(y) : prev(y)).filter(Boolean).map(tkey));
      const opts = shuffle([ans, ...distractorsFor(ans, [x], o => !valid.has(tkey(o)))]);
      const labels = distinctPrefixes(opts.map(o => o.tk));
      return { mode, target: ans, prompt: isNext ? 'Quel verset vient juste après ?' : 'Quel verset vient juste avant ?',
        show: x, opts: opts.map((o, i) => ({ html: labels[i], good: valid.has(tkey(o)), aya: o })) };
    }
    case 'complete': {
      const x = pickTarget(a => a.tk.length >= 4); if (!x) return null;
      const h = Math.min(Math.ceil(x.tk.length / 2), 12);
      const start = x.tk.slice(0, h);
      const startKey = x.nw.slice(0, h).join(' ');
      const notSameStart = b => b.nw.slice(0, h).join(' ') !== startKey;
      let others = S.settings.pieges ? similar(x, 8, { words: x.nw.slice(0, h + 2), filter: b => b.tk.length >= 4 && notSameStart(b) }) : [];
      const endKey = o => o.id === x.id ? x.nw.slice(h).join(' ') : o.nw.slice(Math.min(Math.ceil(o.tk.length / 2), 12)).join(' ');
      const seenE = new Set([endKey(x)]);
      const uniqE = o => { const k = endKey(o); if (seenE.has(k)) return false; seenE.add(k); return true; };
      others = others.filter(uniqE);
      fill(others = [x, ...others.slice(0, 3)], shuffle(POOL).filter(b => b.tk.length >= 4 && notSameStart(b)).slice(0, 30).filter(uniqE));
      const opts = shuffle(others);
      const ends = opts.map(o => o.id === x.id ? x.tk.slice(h) : o.tk.slice(Math.min(Math.ceil(o.tk.length / 2), 12)));
      const labels = distinctPrefixes(ends, 4);
      return { mode, target: x, prompt: 'Complète le verset', showHtml: arBlock(start.join(' ') + ' …'),
        opts: opts.map((o, i) => ({ html: '… ' + labels[i], good: o.id === x.id, aya: o })) };
    }
    case 'mot': {
      const x = pickTarget(a => a.nw.filter(w => w.length >= 3).length >= 2); if (!x) return null;
      const idxs = x.nw.map((w, i) => w.length >= 3 ? i : -1).filter(i => i >= 0);
      const i = pick(idxs), word = x.tk[i], wn = x.nw[i];
      const pool = new Map();
      const src = S.settings.pieges ? similar(x, 8) : shuffle(POOL).slice(0, 8);
      for (const b of [...src, ...shuffle(POOL).slice(0, 20)]) {
        const j = Math.min(i, b.tk.length - 1);
        for (const k of [j, j - 1, j + 1, rand(b.tk.length)]) {
          const w = b.tk[k], n = b.nw[k];
          if (w && n && n.length >= 3 && n !== wn && !pool.has(n)) pool.set(n, w);
        }
        if (pool.size >= 12) break;
      }
      const wrong = shuffle([...pool.values()]).slice(0, 3);
      const opts = shuffle([{ html: word, good: true }, ...wrong.map(w => ({ html: w, good: false }))]);
      const shown = x.tk.map((t, k) => k === i ? '<span class="blank">&nbsp;</span>' : t).join(' ');
      return { mode, target: x, prompt: 'Quel mot manque ?', showHtml: arBlock(shown), opts };
    }
    case 'sourate': {
      const x = pickTarget(() => true); if (!x) return null;
      const validS = new Set(sameText(x).map(y => y.s));
      const set = new Set([x.s]);
      const addS = v => { if (set.size < 4 && !validS.has(v)) set.add(v); };
      // mauvaises réponses : d'abord tes sourates, puis les pièges, puis des sourates de même taille/type (pas au hasard)
      for (const v of shuffle([...new Set(POOL.map(a => a.s))])) addS(v);
      if (S.settings.pieges) for (const b of similar(x, 10)) addS(b.s);
      const me = SURAHS[x.s - 1];
      const close = SURAHS.filter(u => u.i !== x.s).sort((p, q) => (Math.abs(p.count - me.count) + (p.type === me.type ? 0 : 20) + Math.random() * 4) - (Math.abs(q.count - me.count) + (q.type === me.type ? 0 : 20) + Math.random() * 4));
      for (const u of close.slice(0, 12)) addS(u.i);
      while (set.size < 4) addS(1 + rand(114));
      const opts = shuffle([...set]).map(s => ({ html: `${s}. ${esc(SURAHS[s - 1].tr)} <span style="font-family:var(--ar);float:right">${SURAHS[s - 1].ar}</span>`, good: s === x.s, fr: true }));
      return { mode, target: x, prompt: 'De quelle sourate vient ce verset ?', showHtml: arBlock(x.ar) + frBlock(x), opts, hideRef: true };
    }
    case 'premlettre': {
      const x = pickTarget(a => a.nw.length && a.nw[0].length); if (!x) return null;
      const ans = x.nw[0][0], n = LEVEL() === 'facile' ? 4 : LEVEL() === 'difficile' ? 6 : 5;
      const letters = shuffle([...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'].filter(l => l !== ans)).slice(0, n - 1);
      return { mode, target: x, fl: true, ans, letters: shuffle([ans, ...letters]), prompt: 'Par quelle lettre commence ce verset ?',
        showHtml: arBlock(x.ar.replace(/([\u0621-\u064A\u0671-\u06D3])([\u064B-\u065F\u0670\u06D6-\u06ED]*)/, '<span class="flmask">&nbsp;&nbsp;&nbsp;</span>')) + frBlock(x) + `<div class="ref">${esc(surahName(x.s))} · verset ${x.a}</div>` };
    }
    case 'diff': {
      for (let k = 0; k < 40; k++) {
        const x = pickTarget(a => a.tk.length >= 4 && a.tk.length <= 20); if (!x) return null;
        const keyX = tkey(x);
        for (const b of similar(x, 20)) {
          if (b.tk.length !== x.tk.length || tkey(b) === keyX) continue;
          const idx = x.nw.map((w, i) => w !== b.nw[i] ? i : -1).filter(i => i >= 0);
          if (idx.length !== 1) continue;
          return { mode, target: x, other: b, diff: true, prompt: 'Ces deux versets se ressemblent : touche le mot qui change dans le 2e', showHtml: arBlock(b.ar), errWords: x.tk, bad: idx[0] };
        }
      }
      return null;
    }
    case 'apres': {
      const sel = [...new Set(S.selected)].filter(v => v < 114); if (!sel.length) return null;
      const x = pick(sel), nxt = x + 1;
      const near = shuffle([-4, -3, -2, -1, 2, 3, 4, 5].map(d => x + d).filter(v => v >= 1 && v <= 114 && v !== nxt));
      const wrong = near.slice(0, 3);
      const nm = v => `${esc(SURAHS[v - 1].tr)} <span style="font-family:var(--ar);float:right">${SURAHS[v - 1].ar}</span>`;
      const opts = shuffle([nxt, ...wrong]).map(v => ({ html: nm(v), good: v === nxt, fr: true }));
      return { mode, target: aya(x, 1), noPlay: true, prompt: `Quelle sourate vient juste après ${esc(SURAHS[x - 1].tr)} ?`, opts,
        revealHtml: `<div class="ref" style="font-size:16px">${esc(SURAHS[x - 1].tr)} (n° ${x}) → ${esc(SURAHS[nxt - 1].tr)} (n° ${nxt})</div>` };
    }
    case 'ordsou': {
      const n = LEVEL() === 'facile' ? 3 : LEVEL() === 'difficile' ? 5 : 4;
      const sel = [...new Set(S.selected)]; if (sel.length < 3) return null;
      const ss = shuffle(sel).slice(0, Math.min(n, sel.length)).sort((a, b) => a - b);
      const oseq = ss.map(v => ({ s: v, nw: [String(v)] }));
      const items = oseq.map(a => ({ a, html: `${esc(SURAHS[a.s - 1].tr)} <span style="font-family:var(--ar);float:right">${SURAHS[a.s - 1].ar}</span>` }));
      return { mode, target: aya(ss[0], 1), oseq, prompt: 'Remets ces sourates dans l’ordre du Coran', items: shuffle(items) };
    }
    case 'ordre': {
      const x = pickTarget(a => inPool(aya(a.s, a.a + 3))); if (!x) return null;
      const seq = [x, aya(x.s, x.a + 1), aya(x.s, x.a + 2), aya(x.s, x.a + 3)];
      const labels = distinctPrefixes(seq.map(a => a.tk), 5, 12);
      const items = seq.map((a, i) => ({ a, html: labels[i], pos: i }));
      return { mode, target: x, seq, prompt: `Remets ces versets dans l’ordre (${esc(surahName(x.s))})`, items: shuffle(items) };
    }
    case 'recite': {
      let t = S.settings.reciteType; if (t === 'mix') t = Math.random() < .5 ? 'suite' : 'fin';
      if (t === 'suite') {
        const x = pickTarget(a => inPool(next(a)), next); if (!x) return null;
        return { mode, recit: true, sub: 'suite', target: next(x), show: x, prompt: 'Récite le verset suivant', expected: next(x).tk };
      }
      const x = pickTarget(a => a.tk.length >= 4); if (!x) return null;
      const h = Math.min(Math.ceil(x.tk.length / 2), 12);
      return { mode, recit: true, sub: 'fin', target: x, prompt: 'Termine le verset', showHtml: arBlock(x.tk.slice(0, h).join(' ') + ' …'), expected: x.tk.slice(h), startLen: h };
    }
    case 'motamot': {
      const x = pickTarget(a => a.tk.length >= 3); if (!x) return null;
      let st = 0, en = x.tk.length;
      if (en > 10) { st = rand(en - 8 + 1); en = st + 8; }          // longue aya : un passage de 8 mots
      const words = x.tk.slice(st, en);
      return { mode, target: x, prompt: 'Reconstitue le verset mot à mot', words, tiles: shuffle(words.map((w, i) => ({ w, i }))),
        before: x.tk.slice(0, st).join(' '), after: en < x.tk.length };
    }
    case 'lettres': {
      const x = pickTarget(a => a.tk.length >= 2); if (!x) return null;
      const fl = x.nw.map(w => w ? w[0] : '').filter(Boolean);
      return { mode, recit: true, target: x, prompt: 'Récite le verset avec seulement les premières lettres',
        showHtml: `<div class="fls">${fl.map(l => `<span>${l}</span>`).join('')}</div>${frBlock(x)}<div class="ref">${esc(surahName(x.s))} · ${x.s}:${x.a}</div>`, expected: x.tk };
    }
    case 'echo': {
      const x = pickTarget(() => true); if (!x) return null;
      return { mode, recit: true, target: x, forcePlay: true, prompt: 'Écoute bien, puis répète le verset sans le voir',
        showHtml: `<div style="text-align:center;margin:10px 0"><button class="btn gold" data-listen>${ic('ear')} Réécouter</button></div>${frBlock(x)}<div class="ref">${esc(surahName(x.s))} · ${x.s}:${x.a}</div>`, expected: x.tk };
    }
    case 'efface': {
      const x = pickTarget(a => a.tk.length >= 3); if (!x) return null;
      return { mode, target: x, efface: true, prompt: 'Lis et récite. À chaque niveau, le texte s’efface un peu plus !', hideOrder: shuffle(x.tk.map((_, i) => i)) };
    }
    case 'ecoute': {
      const x = pickTarget(() => true); if (!x) return null;
      const opts = shuffle([x, ...distractorsFor(x)]);
      const labels = distinctPrefixes(opts.map(o => o.tk));
      return { mode, target: x, prompt: 'Écoute et choisis le verset récité', audio: true,
        showHtml: `<div style="text-align:center;margin:14px 0"><button class="btn gold" data-listen>${ic('headphones')} Écouter</button></div>`,
        opts: opts.map((o, i) => ({ html: labels[i], good: o.id === x.id, aya: o })) };
    }
  }
}

/* ---------- Reconnaissance vocale ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function lcsMatch(exp, got) {
  const E = exp.map(w => key(norm(w))), G = got.map(w => key(norm(w)));
  const eq = (a, b) => a === b || (a.length > 2 && b.length > 2 && lev(a, b) <= Math.max(1, Math.floor(Math.max(a.length, b.length) / 4)));
  const m = E.length, n = G.length, dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = eq(E[i - 1], G[j - 1]) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const hit = new Array(m).fill(false); let i = m, j = n;
  while (i > 0 && j > 0) { if (eq(E[i - 1], G[j - 1]) && dp[i][j] === dp[i - 1][j - 1] + 1) { hit[i - 1] = true; i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--; }
  return hit;
}
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/* ---------- Deck & cartes ---------- */
const session = { n: 0, ok: 0 };
let currentCard = null;
function updateSession() {
  updateWeakBar();
  $('#sessionInfo').textContent = session.n ? `${session.n} carte${session.n > 1 ? 's' : ''} · ${Math.round(100 * session.ok / session.n)} %` : '';
  const g = S.settings.goal || 20, d = S.days[today()] || 0, el = $('#goal');
  if (el) { el.querySelector('span').textContent = d >= g ? `Objectif du jour atteint : ${d}/${g}` : `Objectif du jour : ${d}/${g}`; el.querySelector('b').style.width = Math.min(100, 100 * d / g) + '%'; el.classList.toggle('done', d >= g); }
  if (d >= g && !(S.goalDone || {})[today()]) { S.goalDone = S.goalDone || {}; S.goalDone[today()] = 1; save(); toast('Objectif du jour atteint, barakAllahu fik !'); }
}
function enabledModes() { return Object.keys(MODES).filter(m => S.modes[m]); }

function renderModeBar() {
  const list = [['mix', `${ic('arrows-shuffle')} Mix (${enabledModes().length})`], ['defi', `${ic('stopwatch')} Défi 60 s`], ['mast', `${ic('target-arrow')} Maîtrise`], ...enabledModes().map(m => [m, ic(MODES[m].icon) + ' ' + MODES[m].label])];
  if (S.current !== 'mix' && S.current !== 'defi' && S.current !== 'mast' && !S.modes[S.current] && !JEUX) S.current = 'mix';
  $('#modeBar').innerHTML = `<button class="chip pick" data-pick>${ic('adjustments-horizontal')} Exercices</button>` + list.map(([k, l]) => `<button class="chip ${S.current === k ? 'on' : ''}" data-mode="${k}">${l}</button>`).join('');
  updateSession();
}
/* Choix des exercices */
function openPicker() {
  const sh = document.createElement('div'); sh.className = 'sheet-bg';
  sh.innerHTML = `<div class="sheet"><h2>Sur quoi tu veux travailler ?</h2><p class="muted">Coche un ou plusieurs exercices : le mode Mix les mélange.</p>
    ${Object.entries(GROUPS).map(([g, gl]) => `<h3>${gl}</h3>${Object.entries(MODES).filter(([, m]) => m.g === g).map(([k, m]) => `
      <label class="pk"><input type="checkbox" data-pk="${k}" ${S.modes[k] ? 'checked' : ''}><span class="pi">${ic(m.icon)}</span><span><b>${m.label}</b><small>${m.d}</small></span></label>`).join('')}`).join('')}
    <div class="btnrow"><button class="btn light" data-pkall>Tout cocher</button><button class="btn gold" data-pkok>C’est parti</button></div></div>`;
  document.body.appendChild(sh);
  sh.addEventListener('click', e => {
    if (e.target === sh || e.target.closest('[data-pkok]')) {
      const sel = $$('[data-pk]', sh).filter(i => i.checked).map(i => i.dataset.pk);
      if (!sel.length) return toast('Choisis au moins un exercice');
      Object.keys(MODES).forEach(k => S.modes[k] = sel.includes(k));
      S.current = sel.length === 1 ? sel[0] : 'mix'; save(); sh.remove(); renderModeBar(); newCard(); return;
    }
    if (e.target.closest('[data-pkall]')) $$('[data-pk]', sh).forEach(i => i.checked = true);
  });
}
/* Défi chrono */
let chall = null;
function challengeIntro() {
  stopAudio();
  $('#deck').innerHTML = `<div class="card"><div class="body endc"><div class="big">${ic('stopwatch')}</div><h2>Défi 60 secondes</h2>
    <p>Réponds à un maximum de questions rapides avant la fin du temps.</p>
    <div class="score">${S.best || 0}<small> record</small></div>
    <div class="btnrow"><button class="btn gold" data-startchall>Commencer</button></div></div></div>`;
  $('#deckHint').textContent = '';
}
function startChallenge() {
  if (chall) clearInterval(chall.timer);
  chall = { end: Date.now() + 60000, ok: 0, n: 0 };
  chall.timer = setInterval(tickChallenge, 250); tickChallenge(); newCard();
}
function tickChallenge() {
  if (!chall) return;
  const left = Math.max(0, Math.ceil((chall.end - Date.now()) / 1000));
  $('#deckHint').innerHTML = `<span class="chrono">${ic('stopwatch')} ${left} s · ${ic('circle-check')} ${chall.ok}</span>`;
  if (left <= 0) endChallenge();
}
function endChallenge() {
  clearInterval(chall.timer); const r = chall; chall = null;
  const rec = r.ok > (S.best || 0); if (rec) { S.best = r.ok; save(); }
  $('#deck').innerHTML = `<div class="card"><div class="body endc"><div class="big">${ic('stopwatch')}</div><h2>Défi terminé !</h2>
    <div class="score">${r.ok}<small> bonne${r.ok > 1 ? 's' : ''} réponse${r.ok > 1 ? 's' : ''} sur ${r.n}</small></div>
    <p>${rec ? `${ic('trophy')} Nouveau record !` : `Record : ${S.best}`}</p>
    <div class="btnrow"><button class="btn gold" data-mode="defi">Rejouer</button><button class="btn light" data-mode="mix">Retour au Mix</button></div></div></div>`;
  $('#deckHint').textContent = '';
}

/* Maîtrise d'une sourate : 10 bonnes réponses avant d'avoir perdu 3 cœurs */
let mast = null;
const MAST_N = 10, MAST_MODES = ['suivante', 'precedente', 'complete', 'mot', 'erreur'];
const mastSurahs = () => SURAHS.filter(su => ivOf(su.i).length);
function mastIntro() {
  stopAudio();
  const list = mastSurahs(), done = S.mast || {};
  $('#deck').innerHTML = `<div class="card"><div class="body endc"><div class="big">${ic('target-arrow')}</div><h2>Maîtrise d’une sourate</h2>
    <p>Réponds juste ${MAST_N} fois avant d’avoir perdu tes 3 cœurs.</p>
    ${list.length ? `<div class="mastlist">${list.map(su => `<button class="btn ${done[su.i] ? 'gold' : 'light'}" data-mastgo="${su.i}">${done[su.i] ? ic('circle-check') + ' ' : ''}${esc(su.tr)} <span style="font-family:var(--ar)">${su.ar}</span></button>`).join('')}</div>` : `<p>Coche d’abord les sourates que tu connais.</p><div class="btnrow"><button class="btn gold" data-goto="surahs">${ic('list-check')} Choisir mes sourates</button></div>`}</div></div>`;
  $('#deckHint').textContent = '';
}
function startMast(s) {
  mast = { s, ok: 0, n: 0, hearts: 3 };
  buildPool(); newCard(); tickMast();
}
function stopMast() { if (!mast) return; mast = null; buildPool(); }
function tickMast() {
  if (!mast) return;
  $('#deckHint').innerHTML = `<span class="chrono">${'♥'.repeat(mast.hearts)}${'♡'.repeat(3 - mast.hearts)} · ${mast.ok}/${MAST_N}</span><div class="mbar"><i style="width:${100 * mast.ok / MAST_N}%"></i></div>`;
}
function endMast() {
  const r = mast, win = r.ok >= MAST_N, su = SURAHS[r.s - 1];
  mast = null; buildPool();
  if (win) { S.mast = S.mast || {}; const o = S.mast[r.s] || { c: 0 }; S.mast[r.s] = { c: o.c + 1, d: today(), h: Math.max(o.h || 0, r.hearts) }; save(); }
  $('#deck').innerHTML = `<div class="card"><div class="body endc"><div class="big">${ic(win ? 'trophy' : 'target-arrow')}</div><h2>${win ? 'Maîtrise réussie !' : 'Pas cette fois'}</h2>
    <div class="score">${r.ok}<small> / ${MAST_N} · ${esc(su.tr)}</small></div>
    <p>${win ? `${ic('circle-check')} Sourate maîtrisée${r.hearts === 3 ? ' sans aucune erreur, masha’Allah' : ` · il te restait ${r.hearts} cœur${r.hearts > 1 ? 's' : ''}`}` : 'Révise encore un peu et réessaie.'}</p>
    <div class="btnrow"><button class="btn gold" data-mastgo="${r.s}">${win ? 'Refaire' : 'Réessayer'}</button><button class="btn light" data-mode="mast">Autre sourate</button><button class="btn light" data-mode="mix">Retour au Mix</button></div></div></div>`;
  $('#deckHint').textContent = '';
}

/* Espace Jeux : tous les jeux sur un écran, on touche, ça démarre */
let hubOn = JEUX;
function renderHub() {
  const h = $('#hub'); if (!h) return;
  document.body.classList.toggle('jeux', JEUX); document.body.classList.toggle('inhub', hubOn);
  h.hidden = !hubOn; $('#playBar').hidden = !JEUX || hubOn;
  const cur = S.current === 'mix' ? ['arrows-shuffle', 'Mix'] : S.current === 'defi' ? ['stopwatch', 'Défi 60 s'] : S.current === 'mast' ? ['target-arrow', 'Maîtrise'] : [MODES[S.current].icon, MODES[S.current].label];
  if (JEUX) $('.tabs [data-view=revise]').lastChild.textContent = 'Jeux';
  if (JEUX) $('#playBar').innerHTML = `<button data-hub aria-label="Retour aux jeux">${ic('chevron-right')} Jeux</button><b>${ic(cur[0])} ${cur[1]}</b>`;
  if (!hubOn) return;
  const n = S.selected.length, big = (k, icon, t, d) => `<button class="hbig ${k}" data-play-mode="${k}">${ic(icon)}<span><b>${t}</b><small>${d}</small></span></button>`;
  h.innerHTML = `<button class="hsel" data-goto="surahs">${ic('list-check')}<span>${n ? `${n} sourate${n > 1 ? 's' : ''} · ${selPool().length} versets` : 'Choisis les sourates que tu connais'}</span>${ic('chevron-right')}</button>
    <div class="hbigs">${big('mix', 'arrows-shuffle', 'Mix', 'Tous les jeux mélangés')}${big('defi', 'stopwatch', 'Défi 60 s', `Record : ${S.best || 0}`)}${big('mast', 'target-arrow', 'Maîtrise', `${Object.keys(S.mast || {}).length} sourate${Object.keys(S.mast || {}).length > 1 ? 's' : ''} maîtrisée${Object.keys(S.mast || {}).length > 1 ? 's' : ''}`)}</div>
    ${Object.entries(GROUPS).map(([g, gl]) => `<h2>${gl}</h2><div class="hgrid">${Object.entries(MODES).filter(([, m]) => m.g === g).map(([k, m]) => `<button class="hg" data-play-mode="${k}"><i>${ic(m.icon)}</i><b>${m.label}</b><small>${m.d}</small></button>`).join('')}</div>`).join('')}`;
}
function newCard() {
  stopAudio();
  if (mast && (mast.ok >= MAST_N || mast.hearts <= 0)) return endMast();
  if (S.current === 'defi' && !chall && !mast && !pathView && S.selected.length) return challengeIntro();
  const deck = $('#deck');
  deck.innerHTML = '';
  if (!S.selected.length && !pathView) {
    deck.innerHTML = `<div class="empty">Coche d’abord les sourates que tu connais.<br><button class="btn gold" data-goto="surahs">${ic('list-check')} Choisir mes sourates</button></div>`;
    $('#deckHint').textContent = ''; return;
  }
  let q = null, tries = 0;
  while (!q && tries++ < 12) {
    let modes = S.current === 'mix' ? enabledModes() : [S.current];
    if (S.current === 'mast' && !mast) return mastIntro();
    if (chall) { modes = QUICK.filter(m => S.modes[m]); if (!modes.length) modes = QUICK; }
    else if (mast) modes = MAST_MODES;
    else if (pathView) modes = pathStage().modes;
    q = buildQuestion(pick(modes.length ? modes : ['suivante']));
  }
  if (!q) { deck.innerHTML = `<div class="empty">Pas assez de versets pour ce mode.<br>Ajoute des sourates ou change de mode.</div>`; return; }
  const back = document.createElement('div'); back.className = 'card back'; deck.appendChild(back);
  const card = document.createElement('div'); card.className = 'card'; deck.appendChild(card);
  currentCard = { q, el: card, answered: false, g: null };
  rememberCard(q);
  renderCard(currentCard);
  attachOrderDrag(currentCard);
  attachSwipe(currentCard);
}

function renderCard(c) {
  const { q, el } = c, m = MODES[q.mode];
  let body = `<div class="q">${q.prompt}</div>`;
  if (q.show) body += arBlock(q.show.ar) + frBlock(q.show) + refLine(q.show);
  if (q.showHtml) body += q.showHtml;
  if (q.opts) body += `<div class="opts">${q.opts.map((o, i) => `<button class="opt ${o.fr ? 'fr-opt' : ''}" data-opt="${i}">${o.html}</button>`).join('')}</div>`;
  if (q.fl) body += `<div class="flwrap"><button class="flslot" data-flslot aria-label="Ta réponse">?</button></div>
    <div class="fltiles">${q.letters.map(l => `<button class="wtile fl" data-fl="${l}">${l}</button>`).join('')}</div>`;
  if (q.errWords) body += `<div class="wsel">${q.errWords.map((w, i) => `<button class="wtile" data-ws="${i}">${w}</button>`).join('')}</div>`;
  if (q.items) body += `<div class="opts ord" data-ord>${q.items.map((it, i) => `<div class="opt ord-item" data-idx="${i}"><span class="grip">${ic('grip-vertical')}</span><span class="ot">${it.html}</span></div>`).join('')}</div>
    <div class="btnrow" data-ordrow><button class="btn gold" data-ordcheck>${ic('check')} Valider l’ordre</button></div>`;
  if (q.tiles) body += `${frBlock(q.target)}<div class="ref">${esc(surahName(q.target.s))} · ${q.target.s}:${q.target.a}</div>
    <div class="ar mmline">${q.before ? q.before + ' ' : ''}<span data-mmans></span><span class="mmcur">▁▁</span>${q.after ? ' …' : ''}</div>
    <div class="tiles">${q.tiles.map((t, i) => `<button class="wtile" data-tile="${i}">${t.w}</button>`).join('')}</div>`;
  if (q.efface) body += `<div class="lvl" data-lvl></div><div data-eff></div>${frBlock(q.target)}${refLine(q.target)}
    <div class="btnrow" data-effbtn><button class="btn ko" data-effko>${ic('x')} J’ai bloqué</button><button class="btn ok" data-effok>${ic('check')} Je l’ai dit</button></div>`;
  if (q.recit) {
    body += `<div class="btnrow">${SR && S.settings.voice ? `<button class="btn gold" data-mic>${ic('microphone')} Réciter</button>` : ''}<button class="btn light" data-reveal>${ic('eye')} Révéler</button></div><div class="transcript" data-tr></div>`;
  }
  body += `<div data-after></div>`;
  el.innerHTML = `<div class="stamp r">SU</div><div class="stamp l">À REVOIR</div>
    <div class="head"><span class="tag">${ic(m.icon)} ${m.label}</span></div>
    <div class="body">${body}</div>`;
  if (q.mode === 'sourate') $('.head span:last-child', el).textContent = 'Sourate ?';
  setHint(c);
  if (userActed && (q.audio || q.forcePlay)) play(q.target);
  if (q.efface) { c.level = 0; renderEff(c); }
  if (q.fl) attachFl(c);
  if (q.tiles) setTimeout(() => { const r = $('.ref', el); if (currentCard === c && !c.answered && r && !$('.play', r)) r.insertAdjacentHTML('beforeend', ` <button class="play" data-play="${q.target.s}:${q.target.a}" aria-label="Écouter">${ic('volume')}</button>`); }, 15000);
}
/* Effacement progressif : 0 texte complet → 1 un tiers caché → 2 deux tiers → 3 premières lettres → 4 rien */
function renderEff(c) {
  const q = c.q, L = c.level, tk = q.target.tk, n = tk.length;
  const hideN = L === 1 ? Math.ceil(n / 3) : L === 2 ? Math.ceil(2 * n / 3) : n;
  const hidden = new Set(q.hideOrder.slice(0, hideN));
  const html = tk.map((w, i) => {
    if (L === 0 || !hidden.has(i)) return w;
    if (L === 3) return `<span class="hid">${q.target.nw[i][0] || ''}…</span>`;
    return `<span class="hid">${'ـ'.repeat(Math.max(2, Math.min(7, q.target.nw[i].length)))}</span>`;
  }).join(' ');
  $('[data-eff]', c.el).innerHTML = `<div class="ar ${arSize(q.target.ar)}">${html}</div>`;
  const names = ['Lis', '⅓ caché', '⅔ caché', 'Initiales', 'De mémoire'];
  $('[data-lvl]', c.el).innerHTML = names.map((nm, i) => `<span class="${i < L ? 'done' : i === L ? 'cur' : ''}">${ic(i < L ? 'star-filled' : 'star')}<small>${nm}</small></span>`).join('');
}

function flSelect(c, l) {
  if (c.answered) return;
  c.flSel = l;
  const slot = $('[data-flslot]', c.el); slot.textContent = l || '?'; slot.classList.toggle('set', !!l);
  $$('[data-fl]', c.el).forEach(t => t.classList.toggle('used', t.dataset.fl === l));
  $('[data-after]', c.el).innerHTML = l ? `<div class="btnrow"><button class="btn gold" data-flcheck>${ic('check')} Valider</button></div>` : '';
}
function attachFl(c) {
  let d = null;
  c.el.addEventListener('pointerdown', e => {
    const t = e.target.closest('[data-fl]'); if (!t || c.answered) return;
    d = { t, x: e.clientX, y: e.clientY, g: null };
  });
  c.el.addEventListener('pointermove', e => {
    if (!d) return;
    if (!d.g && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) {
      d.g = d.t.cloneNode(true); d.g.className = 'wtile fl flghost'; document.body.appendChild(d.g);
      try { c.el.setPointerCapture(e.pointerId); } catch (_) {}
    }
    if (d.g) { e.preventDefault(); d.g.style.left = e.clientX + 'px'; d.g.style.top = e.clientY + 'px'; }
  });
  const end = e => {
    if (!d) return;
    if (d.g) {
      const over = document.elementFromPoint(e.clientX, e.clientY);
      d.g.remove();
      c.flDragged = true; setTimeout(() => { c.flDragged = false; }, 50);
      if (over && over.closest('.flwrap')) flSelect(c, d.t.dataset.fl);
    }
    d = null;
  };
  c.el.addEventListener('pointerup', end); c.el.addEventListener('pointercancel', end);
}
function checkFl(c) {
  if (c.answered || !c.flSel) return;
  const ok = c.flSel === c.q.ans;
  $$('[data-fl]', c.el).forEach(t => { t.disabled = true; if (t.dataset.fl === c.q.ans) t.classList.add('good'); else if (t.dataset.fl === c.flSel) t.classList.add('bad'); });
  $('[data-flslot]', c.el).classList.add(ok ? 'good' : 'bad');
  finish(c, ok ? 'ok' : 'ko');
}
function setHint(c) {
  const h = $('#deckHint');
  if (chall) return tickChallenge();
  if (mast) return tickMast();
  if (!c.answered) h.textContent = c.q.recit ? 'Récite à voix haute, puis révèle' : c.q.items ? 'Fais glisser dans le bon ordre, puis valide' : c.q.fl ? 'Touche ou glisse la lettre dans la case, puis valide' : c.q.diff ? 'Touche le mot qui change' : c.q.errWords ? 'Touche le mot faux' : c.q.tiles ? 'Touche les mots dans l’ordre, retouche un mot pour le retirer' : c.q.efface ? 'Récite, puis passe au niveau suivant' : 'Choisis la bonne réponse';
  else if (c.selfEval) h.textContent = '← À revoir   ·   Je savais →';
  else h.textContent = 'Glisse la carte pour continuer →';
}

function finish(c, g, html) {
  c.answered = true; c.g = g;
  const t = c.q.target;
  if (!c.q.audio && !c.q.oseq && !c.q.noPlay && (g !== 'ok' || c.q.seq)) { if (c.q.seq) playSeq(c.q.seq); else play(t); }
  const msg = { ok: `${ic('circle-check')} Bravo !`, mid: `${ic('alert-circle')} Presque`, ko: `${ic('circle-x')} Raté` }[g];
  let out = html || `<div class="result ${g}">${msg}</div>`;
  if (!html) out += revealBlock(t, c.q) + `<div class="btnrow"><button class="btn gold" data-nextcard>Suivant →</button></div>`;
  $('[data-after]', c.el).innerHTML = out;
  grade(t, g);
  pathRecord(g);
  setHint(c);
  if (mast) { mast.n++; if (g === 'ok') mast.ok++; else mast.hearts--; tickMast(); setTimeout(() => { if (!mast || currentCard !== c) return; if (mast.ok >= MAST_N || mast.hearts <= 0) endMast(); else swipeOut(c, g === 'ok' ? 1 : -1); }, g === 'ok' ? 450 : 1100); return; }
  if (chall) { chall.n++; if (g === 'ok') chall.ok++; tickChallenge(); setTimeout(() => { if (chall && currentCard === c) swipeOut(c, g === 'ok' ? 1 : -1); }, g === 'ok' ? 450 : 1100); return; }
}
function revealBlock(t, q) {
  let s = `<div class="reveal">`;
  if (q && q.revealHtml) s += q.revealHtml;
  else if (q && q.oseq) s += q.oseq.map((a, i) => `<div class="ref">${i + 1}. ${esc(SURAHS[a.s - 1].tr)} · <span style="font-family:var(--ar)">${SURAHS[a.s - 1].ar}</span> · sourate n° ${a.s}</div>`).join('');
  else if (q && q.mode === 'ordre') s += q.seq.map(a => arBlock(a.ar, 'small') + frBlock(a)).join('') + `<div class="ref">${esc(surahName(q.seq[0].s))} · ${q.seq[0].s}:${q.seq[0].a}–${q.seq[3].a} <button class="play" data-playseq="${q.seq[0].s}:${q.seq[0].a}:${q.seq.length}" aria-label="Écouter">${ic('volume')}</button></div>`;
  else { const t2 = (q && q.revealAya) || t; if (q && q.other) s += arBlock(q.other.ar, 'small') + refLine(q.other) + '<div class="muted" style="text-align:center">↓</div>'; s += (q && q.revealAya ? '<div class="muted" style="text-align:center">L’intrus était :</div>' : '') + arBlock(t2.ar, 'small') + frBlock(t2) + refLine(t2); }
  return s + `</div>`;
}

/* Interactions dans la carte */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.goto) return showView(b.dataset.goto);
  if (b.hasAttribute('data-hub')) { hubOn = true; stopAudio(); if (mast) stopMast(); if (chall) { clearInterval(chall.timer); chall = null; } currentCard = null; $('#deck').innerHTML = ''; $('#deckHint').textContent = ''; $('#view-revise').scrollTop = 0; return renderHub(); }
  if (b.dataset.playMode) {
    if (!S.selected.length) return showView('surahs');
    S.current = b.dataset.playMode; save(); hubOn = false; $('#view-revise').scrollTop = 0; renderHub(); renderModeBar(); return S.current === 'defi' ? challengeIntro() : S.current === 'mast' ? mastIntro() : newCard();
  }
  if (b.dataset.playseq) { const [s, a, n] = b.dataset.playseq.split(':').map(Number); return playSeq(Array.from({ length: n }, (_, k) => aya(s, a + k))); }
  if (b.dataset.play) { const [s, a] = b.dataset.play.split(':').map(Number); return play(aya(s, a)); }
  if (b.hasAttribute('data-pick')) return openPicker();
  if (b.dataset.mode) { const m = b.dataset.mode; if (chall && m !== 'defi') { clearInterval(chall.timer); chall = null; } if (mast && m !== 'mast') stopMast(); else if (mast) stopMast(); S.current = m; save(); renderModeBar(); return m === 'defi' ? challengeIntro() : m === 'mast' ? mastIntro() : newCard(); }
  if (b.dataset.mastgo) { S.current = 'mast'; renderModeBar(); return startMast(+b.dataset.mastgo); }
  if (b.hasAttribute('data-startchall')) return startChallenge();
  const c = currentCard; if (!c || !c.el.contains(b)) return;
  const q = c.q;
  if (b.hasAttribute('data-listen')) return play(q.target);
  if (b.dataset.opt !== undefined && !c.answered) {
    const o = q.opts[+b.dataset.opt];
    $$('.opt', c.el).forEach((x, i) => { x.classList.add(q.opts[i].good ? 'good' : 'dim'); });
    if (!o.good) { b.classList.remove('dim'); b.classList.add('bad'); }
    return finish(c, o.good ? 'ok' : 'ko');
  }
  if (b.dataset.ws !== undefined && !c.answered) {
    const i = +b.dataset.ws, ok = i === q.bad;
    $$('[data-ws]', c.el).forEach((x, k) => x.classList.add(k === q.bad ? 'good' : 'dim'));
    if (!ok) { b.classList.remove('dim'); b.classList.add('bad'); }
    return finish(c, ok ? 'ok' : 'ko');
  }
  if (b.dataset.item !== undefined && !c.answered) {
    const it = q.items[+b.dataset.item];
    c.step = c.step || 0; c.err = c.err || 0;
    if (b.classList.contains('good')) return;
    if (it.pos === c.step) { b.classList.add('good'); b.insertAdjacentHTML('afterbegin', `<span class="num">${c.step + 1}</span>`); c.step++; }
    else { c.err++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 450); }
    if (c.step === 4) finish(c, c.err === 0 ? 'ok' : c.err === 1 ? 'mid' : 'ko');
    return;
  }
  if (b.hasAttribute('data-ordcheck')) return checkOrder(c);
  if (b.dataset.fl !== undefined && !c.answered) { if (c.flDragged) return; return flSelect(c, c.flSel === b.dataset.fl ? null : b.dataset.fl); }
  if (b.hasAttribute('data-flslot') && !c.answered) return flSelect(c, null);
  if (b.hasAttribute('data-flcheck')) return checkFl(c);
  if ((b.dataset.tile !== undefined || b.dataset.mmback !== undefined || b.hasAttribute('data-mmcheck')) && !c.answered) {
    c.placed = c.placed || [];
    const line = $('[data-mmans]', c.el), rowEl = $('[data-after]', c.el);
    const redraw = () => {
      line.innerHTML = c.placed.map(i => `<button class="wtile mmw" data-mmback="${i}">${q.tiles[i].w}</button>`).join(' ');
      rowEl.innerHTML = c.placed.length === q.words.length ? `<div class="btnrow"><button class="btn gold" data-mmcheck>${ic('check')} Valider</button></div>` : '';
    };
    if (b.dataset.tile !== undefined) {
      const i = +b.dataset.tile; if (c.placed.includes(i)) return;
      c.placed.push(i); b.disabled = true; b.classList.add('used'); redraw();
    } else if (b.dataset.mmback !== undefined) {
      const i = +b.dataset.mmback; c.placed = c.placed.filter(x => x !== i);
      const t = $(`[data-tile="${i}"]`, c.el); if (t) { t.disabled = false; t.classList.remove('used'); }
      redraw();
    } else {
      let wrong = 0;
      $$('[data-mmback]', c.el).forEach((el, p) => { const ok = norm(q.tiles[+el.dataset.mmback].w) === norm(q.words[p]); if (!ok) wrong++; el.classList.add(ok ? 'good' : 'bad'); el.disabled = true; });
      $('.mmcur', c.el)?.remove(); rowEl.innerHTML = '';
      finish(c, wrong === 0 ? 'ok' : wrong <= 2 ? 'mid' : 'ko', null, wrong);
    }
    return;
  }
  if (b.hasAttribute('data-effok') && !c.answered) {
    if (c.level < 4) { c.level++; renderEff(c); } else { c.level = 5; $('[data-effbtn]', c.el).remove(); finish(c, 'ok'); }
    return;
  }
  if (b.hasAttribute('data-effko') && !c.answered) { const L = c.level; c.level = 0; renderEff(c); $('[data-effbtn]', c.el).remove(); finish(c, L >= 3 ? 'mid' : 'ko'); return; }
  if (b.hasAttribute('data-mic')) return toggleMic(c, b);
  if (b.hasAttribute('data-reveal')) return revealRecite(c);
  if (b.dataset.self) { finishSelf(c, b.dataset.self); return swipeOut(c, b.dataset.self === 'ko' ? -1 : 1); }
  if (b.hasAttribute('data-nextcard')) return swipeOut(c, 1);
});

/* Remettre en ordre : glisser-déposer */
function attachOrderDrag(c) {
  const box = $('[data-ord]', c.el); if (!box) return;
  const GAP = 8; let drag = null;
  box.addEventListener('pointerdown', e => {
    if (c.answered) return;
    const it = e.target.closest('.ord-item'); if (!it) return;
    e.preventDefault(); e.stopPropagation();
    try { it.setPointerCapture(e.pointerId); } catch (_) {}
    drag = { it, y0: e.clientY }; it.classList.add('dragging');
  });
  box.addEventListener('pointermove', e => {
    if (!drag) return; e.preventDefault();
    const it = drag.it; let dy = e.clientY - drag.y0;
    const nx = it.nextElementSibling, pv = it.previousElementSibling;
    // on déplace les voisins (jamais l'élément tenu, pour garder la capture du doigt)
    if (nx && dy > nx.offsetHeight / 2) { box.insertBefore(nx, it); drag.y0 += nx.offsetHeight + GAP; }
    else if (pv && dy < -pv.offsetHeight / 2) { box.insertBefore(pv, it.nextElementSibling); drag.y0 -= pv.offsetHeight + GAP; }
    dy = e.clientY - drag.y0;
    it.style.transform = `translateY(${dy}px)`;
  });
  const end = () => { if (!drag) return; drag.it.style.transform = ''; drag.it.classList.remove('dragging'); drag = null; };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
}
function checkOrder(c) {
  if (c.answered) return;
  const q = c.q, els = $$('[data-ord] .ord-item', c.el);
  const key = a => a.nw.join(' ');   // deux ayat identiques sont interchangeables
  let wrong = 0;
  els.forEach((el, p) => {
    const it = q.items[+el.dataset.idx], ok = key(it.a) === key((q.oseq || q.seq)[p]);
    if (!ok) wrong++;
    el.classList.add(ok ? 'good' : 'bad');
    if (q.oseq) el.querySelector('.ot').insertAdjacentHTML('afterbegin', `<small class="muted">n° ${it.a.s}</small> `);
    el.querySelector('.grip').outerHTML = `<span class="num">${ok ? p + 1 : (q.oseq || q.seq).findIndex(a => key(a) === key(it.a)) + 1}</span>`;
  });
  $('[data-ordrow]', c.el).remove();
  finish(c, wrong === 0 ? 'ok' : wrong <= 2 ? 'mid' : 'ko');
}

/* Récitation */
let recog = null;
function toggleMic(c, btn) {
  if (recog) { recog.stop(); return; }
  if (!SR) return;
  recog = new SR(); recog.lang = 'ar-SA'; recog.interimResults = true; recog.maxAlternatives = 1;
  // Chrome Android renvoie des résultats cumulés en mode continu → doublons
  recog.continuous = !/Android/i.test(navigator.userAgent);
  const trEl = $('[data-tr]', c.el); let text = '';
  btn.classList.add('rec'); btn.innerHTML = `${ic('player-stop')} Stop`;
  player.pause();
  recog.onresult = ev => { text = cleanTranscript([...ev.results].map(r => r[0].transcript)); trEl.textContent = text; };
  recog.onerror = ev => { trEl.textContent = ev.error === 'not-allowed' ? 'Micro refusé — utilise « Révéler ».' : 'Erreur micro : ' + ev.error; };
  recog.onend = () => { recog = null; btn.classList.remove('rec'); btn.innerHTML = `${ic('microphone')} Réessayer`; if (text.trim()) scoreRecite(c, text); };
  try { recog.start(); } catch (e) { recog = null; }
}
function cleanTranscript(segs) {
  const parts = [];
  for (let t of segs) {
    t = t.trim(); if (!t) continue;
    const last = parts[parts.length - 1];
    if (last && t.startsWith(last)) parts[parts.length - 1] = t;      // résultat cumulé
    else if (last && last.startsWith(t)) continue;
    else if (!parts.some(p => p.includes(t))) parts.push(t);
  }
  const w = parts.join(' ').split(/\s+/).filter(Boolean);
  return w.filter((x, i) => i === 0 || norm(x) !== norm(w[i - 1])).join(' ');   // mots répétés à la suite
}
function scoreRecite(c, text) {
  const exp = c.q.expected, got = text.split(/\s+/).filter(Boolean);
  const hit = lcsMatch(exp, got);
  const denom = Math.min(exp.length, Math.max(6, Math.ceil(got.length * 1.15)));
  const nHit = hit.slice(0, denom).filter(Boolean).length;
  const recall = Math.min(1, nHit / denom), precision = got.length ? Math.min(1, nHit / got.length) : 0;
  // les mots en trop font baisser le score (moyenne harmonique)
  const ratio = recall && precision ? 2 * recall * precision / (recall + precision) : 0;
  const g = ratio >= .8 ? 'ok' : ratio >= .5 ? 'mid' : 'ko';
  const shown = exp.map((w, i) => `<span class="${i < denom ? (hit[i] ? 'w-ok' : 'w-ko') : ''}">${w}</span>`).join(' ');
  const pre = c.q.sub === 'fin' ? c.q.target.tk.slice(0, c.q.startLen).join(' ') + ' ' : '';
  const t = c.q.target;
  c.answered = true; c.selfEval = true; c.suggested = g;
  $('[data-after]', c.el).innerHTML = `<div class="result ${g}">${ic({ ok: 'circle-check', mid: 'alert-circle', ko: 'circle-x' }[g])} ${Math.round(ratio * 100)} % des mots<small style="display:block;font-weight:400;opacity:.8">Voyelles non vérifiées : juge-les toi-même ci-dessous</small></div>
    <div class="reveal"><div class="ar ${arSize(t.ar)}">${pre}${shown}</div>${frBlock(t)}${refLine(t)}</div>${selfButtons()}`;
  setHint(c);
}
function revealRecite(c) {
  if (recog) recog.stop();
  if (c.answered) return;
  c.answered = true; c.selfEval = true;
  $('[data-after]', c.el).innerHTML = revealBlock(c.q.target) + selfButtons();
  setHint(c);
  if (userActed) play(c.q.target);
}
const selfButtons = () => `<div class="btnrow"><button class="btn ko" data-self="ko">${ic('x')} Raté</button><button class="btn mid" data-self="mid">${ic('alert-circle')} Hésité</button><button class="btn ok" data-self="ok">${ic('check')} Su</button></div>`;
function finishSelf(c, g) { if (c.graded) return; c.graded = true; grade(c.q.target, g); pathRecord(g); }

/* Swipe */
function attachSwipe(c) {
  const el = c.el; let sx = 0, sy = 0, dx = 0, drag = false, locked = null;
  el.addEventListener('pointerdown', e => {
    if (!c.answered) return;
    const b = e.target.closest('button');
    if (b && !b.classList.contains('opt')) return;
    drag = true; locked = null; sx = e.clientX; sy = e.clientY; dx = 0;
  });
  el.addEventListener('pointermove', e => {
    if (!drag) return;
    const mx = e.clientX - sx, my = e.clientY - sy;
    if (locked === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) locked = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
    if (locked !== 'x') return;
    e.preventDefault();
    if (!el.hasPointerCapture(e.pointerId)) try { el.setPointerCapture(e.pointerId); } catch (_) {}
    dx = mx;
    el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
    $('.stamp.r', el).style.opacity = Math.max(0, Math.min(1, dx / 90));
    $('.stamp.l', el).style.opacity = Math.max(0, Math.min(1, -dx / 90));
  });
  const end = () => {
    if (!drag) return; drag = false;
    if (locked === 'x' && Math.abs(dx) > 90) {
      if (c.selfEval && !c.graded) finishSelf(c, dx > 0 ? (c.suggested === 'ok' || !c.suggested ? 'ok' : c.suggested) : 'ko');
      swipeOut(c, Math.sign(dx));
    } else { el.style.transition = 'transform .2s'; el.style.transform = ''; $$('.stamp', el).forEach(s => s.style.opacity = 0); setTimeout(() => el.style.transition = '', 200); }
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  // secours tactile : empêche le navigateur de récupérer le geste horizontal
  el.addEventListener('touchmove', e => { if (drag && locked === 'x') e.preventDefault(); }, { passive: false });
}
function swipeOut(c, dir) {
  stopAudio();
  if (c.out) return; c.out = true;
  if (recog) recog.stop();
  const el = c.el; el.classList.add('fly');
  el.style.transform = `translateX(${dir * 600}px) rotate(${dir * 30}deg)`; el.style.opacity = 0;
  setTimeout(newCard, 280);
}

/* ---------- Sourates ---------- */
function surahMastery(s) {
  let m = 0, n = 0;
  for (const [f, t] of ivOf(s)) for (let a = f; a <= t; a++) { n++; const r = S.srs[s + ':' + a]; if (r && r.b >= 4) m++; }
  return n ? m / n : 0;
}
let selTab = 's';
function renderSurahs() {
  $$('.seg button').forEach(b => b.classList.toggle('on', b.dataset.tab === selTab));
  $('.toolbar').style.display = selTab === 's' ? '' : 'none';
  const nA = selPool().length;
  $('#selCount').textContent = `${S.selected.length} sourate${S.selected.length > 1 ? 's' : ''} · ${nA} versets en révision`;
  if (selTab !== 's') return renderDivs();
  const q = $('#surahSearch').value.trim().toLowerCase();
  const sel = new Set(S.selected);
  const groups = {};
  for (const s of SURAHS) {
    if (q && !(`${s.i} ${s.tr} ${s.fr} ${s.ar}`.toLowerCase().includes(q))) continue;
    (groups[s.juz] = groups[s.juz] || []).push(s);
  }
  $('#surahList').innerHTML = Object.keys(groups).map(j => `<div class="juz"><h3>Juz ${j}<button data-juz="${j}">tout</button></h3>${groups[j].map(s => `
    <label class="srow"><input type="checkbox" data-s="${s.i}" ${sel.has(s.i) ? 'checked' : ''}>
      <span class="n">${s.i}</span><span class="t"><b>${esc(s.tr)}</b><small>${esc(s.fr)} · ${s.count} versets</small></span>
      ${sel.has(s.i) ? `<span class="m" title="maîtrise"><i style="width:${Math.round(surahMastery(s.i) * 100)}%"></i></span>` : ''}
      <span class="a">${s.ar}</span></label>${sel.has(s.i) && s.count > 1 ? rangeRow(s) : ''}`).join('')}</div>`).join('');
  $$('#surahList input[data-s]').forEach(i => { const s2 = +i.dataset.s, l = ivOf(s2); i.indeterminate = l.length && (l.length > 1 || l[0][0] !== 1 || l[0][1] !== SURAHS[s2 - 1].count); });
}
function renderDivs() {
  const isJ = selTab === 'j', list = isJ ? JUZ : HIZB, spans = divSpans(list);
  const tiles = spans.map(([st, en], i) => {
    const k = spanCount(st, en), tot = en - st + 1, cls = k === tot ? 'full' : k ? 'part' : '';
    const a = AYAS[st];
    return `<button class="dv ${cls}" data-span="${st}-${en}"><b>${isJ ? 'Juz' : 'Hizb'} ${i + 1}</b><small>${esc(surahName(a.s))} ${a.a}</small>${k && k < tot ? `<i>${Math.round(100 * k / tot)} %</i>` : ''}</button>`;
  });
  if (isJ) $('#surahList').innerHTML = `<div class="dgrid">${tiles.join('')}</div>`;
  else { let h = ''; for (let j = 0; j < 30; j++) h += `<div class="juz"><h3>Juz ${j + 1}</h3><div class="dgrid two">${tiles[2 * j]}${tiles[2 * j + 1]}</div></div>`; $('#surahList').innerHTML = h; }
}
function rangeRow(s) {
  const [f, t] = range(s.i), l = ivOf(s.i), nSel = l.reduce((x, [a, b]) => x + b - a + 1, 0), all = nSel === s.count;
  return `<div class="range"><span>Versets</span><input type="number" inputmode="numeric" min="1" max="${s.count}" value="${f}" data-rf="${s.i}" aria-label="Premier verset">
    <span>à</span><input type="number" inputmode="numeric" min="1" max="${s.count}" value="${t}" data-rt="${s.i}" aria-label="Dernier verset">
    <span class="rn">${l.length > 1 ? l.map(([a, b]) => a === b ? a : a + '–' + b).join(', ') + ' · ' : ''}${nSel}/${s.count}</span>${all ? '' : `<button data-rall="${s.i}">Toutes</button>`}</div>`;
}
function setRange(s, f, t) {
  const n = SURAHS[s - 1].count; setIv(s, [[Math.max(1, Math.min(+f || 1, n)), Math.max(1, Math.min(+t || n, n))]]);
  save(); buildPool(); renderSurahs();
}
function setSelected(list) {
  S.selected = [...new Set(list)].sort((a, b) => a - b);
  if (S.iv) for (const k in S.iv) if (!S.selected.includes(+k)) delete S.iv[k];
  save(); buildPool(); renderSurahs();
}
$('#surahList').addEventListener('change', e => {
  const d = e.target.dataset;
  if (d.rf || d.rt) { const s = +(d.rf || d.rt), [f, t] = range(s); return setRange(s, d.rf ? e.target.value : f, d.rt ? e.target.value : t); }
  const s = +d.s; if (!s) return;
  setSelected(e.target.checked ? [...S.selected, s] : S.selected.filter(x => x !== s));
});
$$('.seg button').forEach(b => b.addEventListener('click', () => { selTab = b.dataset.tab; renderSurahs(); }));
$('#surahList').addEventListener('click', e => {
  const dv = e.target.closest('[data-span]'); if (dv) { const [st, en] = dv.dataset.span.split('-').map(Number); return toggleSpan(st, en); }
  if (e.target.dataset.rall) return setRange(+e.target.dataset.rall, 1, 1e9);
  const j = e.target.dataset.juz; if (!j) return; e.preventDefault();
  const ids = SURAHS.filter(s => s.juz === +j).map(s => s.i);
  const all = ids.every(i => S.selected.includes(i));
  setSelected(all ? S.selected.filter(x => !ids.includes(x)) : [...S.selected, ...ids]);
});
$('#surahSearch').addEventListener('input', renderSurahs);
$$('.quick button').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.quick;
  if (k === 'none') return setSelected([]);
  const [st, en] = divSpans(JUZ)[k === 'amma' ? 29 : 28];
  toggleSpan(st, en, true);
}));

/* ---------- Suivi ---------- */
function streak() {
  let n = 0; const d = new Date();
  if (!S.days[today()]) d.setDate(d.getDate() - 1);
  while (S.days[d.toLocaleDateString('sv')]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function renderStats() {
  const recs = selPool().map(rec);
  const seen = recs.filter(Boolean).length, mastered = recs.filter(r => r && r.b >= 4).length;
  const due = recs.filter(r => r && r.d <= Date.now()).length;
  const pct = S.total.n ? Math.round(100 * S.total.ok / S.total.n) : 0;
  let html = `<div class="grid">
    <div class="tile"><b>${ic('flame', 'flame')} ${streak()}</b><span>jours d’affilée</span></div>
    <div class="tile"><b>${S.days[today()] || 0}</b><span>cartes aujourd’hui</span></div>
    <div class="tile"><b>${pct} %</b><span>réussite globale (${S.total.n})</span></div>
    <div class="tile"><b>${due}</b><span>versets à revoir maintenant</span></div>
    <div class="tile"><b>${mastered}/${selPool().length}</b><span>versets maîtrisés</span></div>
    <div class="tile"><b>${seen}</b><span>versets déjà vus</span></div></div>`;
  // zones faibles
  const wl = weakList();
  html += `<h2>Zones faibles</h2>` + (wl.length ? `<div class="weak">${wl.slice(0, 8).map(a => { const r = rec(a); return `<div class="wrow"><span>${esc(surahName(a.s))} · ${a.s}:${a.a}</span><small>${r.n - r.k} raté${r.n - r.k > 1 ? 's' : ''} / ${r.n}</small></div>`; }).join('')}</div>
    <button class="btn gold" data-weakgo>${ic('target-arrow')} Retravailler mes ${wl.length} zone${wl.length > 1 ? 's' : ''} faible${wl.length > 1 ? 's' : ''}</button>` : `<div class="empty">Aucune zone faible pour l’instant : continue comme ça.</div>`);
  // 30 derniers jours
  html += `<h2>30 derniers jours</h2><div class="heat">`;
  const max = Math.max(1, ...Object.values(S.days));
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i); const v = S.days[d.toLocaleDateString('sv')] || 0;
    html += `<i title="${d.toLocaleDateString('fr')} : ${v}" style="${v ? `background:rgba(201,162,74,${.25 + .75 * v / max})` : ''}"></i>`;
  }
  html += `</div>`;
  // par sourate
  const rows = S.selected.map(s => {
    let n = 0, m = 0, l = 0, w = 0;
    for (const [f, t] of ivOf(s)) for (let a = f; a <= t; a++) { n++; const r = S.srs[s + ':' + a]; if (!r) continue; if (r.b >= 4) m++; else if (r.b >= 2) l++; else w++; }
    const st = S.surah[s] || { n: 0, ok: 0 };
    return { s, n, m, l, w, rate: st.n ? st.ok / st.n : null };
  }).sort((a, b) => (a.rate ?? 2) - (b.rate ?? 2));
  html += `<h2>Par sourate (les plus faibles en haut)</h2>`;
  html += rows.length ? rows.map(r => `<div class="bar"><span class="lbl">${r.s}. ${esc(SURAHS[r.s - 1].tr)}</span>
    <span class="trk"><i style="width:${100 * r.m / r.n}%;background:var(--green)"></i><i style="width:${100 * r.l / r.n}%;background:var(--amber)"></i><i style="width:${100 * r.w / r.n}%;background:var(--red)"></i></span>
    <span class="v">${r.rate === null ? '–' : Math.round(r.rate * 100) + ' %'}</span></div>`).join('')
    + `<div class="legend"><span><i style="background:var(--green)"></i>maîtrisé</span><span><i style="background:var(--amber)"></i>en cours</span><span><i style="background:var(--red)"></i>fragile</span><span>% = réussite</span></div>`
    : `<div class="empty">Aucune sourate cochée.</div>`;
  $('#statsBox').innerHTML = html;
}

$('#statsBox').addEventListener('click', e => { if (e.target.closest('[data-weakgo]')) { weakMode = true; showView('revise'); newCard(); } });
$('#weakBar').addEventListener('click', e => { if (e.target.closest('[data-weakoff]')) { weakMode = false; updateWeakBar(); newCard(); } });

/* ---------- Parcours d'une sourate : onglet à part, bloc par bloc, étape par étape ---------- */
const PSTAGES = [
  { n: 'Découvrir', modes: ['ecoute', 'suivante', 'precedente'] },
  { n: 'Compléter', modes: ['complete', 'mot', 'erreur'] },
  { n: 'Reconstruire', modes: ['motamot', 'premlettre', 'ordre'] },
  { n: 'Réciter', modes: ['recite', 'lettres'] },
  { n: 'Sourate entière', modes: ['suivante', 'precedente', 'ordre', 'motamot', 'recite'] },
];
let pathView = false, pathPend = null;   // pathView : on est dans l'onglet Parcours avec un parcours en cours
const pathSeq = P => P.seq || [P.s];
const ORDER = Array.from({ length: 114 }, (_, i) => i + 1), REVERSE = [1, ...Array.from({ length: 113 }, (_, i) => 114 - i)];   // 1→114 ; 1, 114→2
const pathStage = () => PSTAGES[(S.path && S.path.st) || 0];
const pathBlocks = P => Math.ceil(SURAHS[P.s - 1].count / P.size);
const pathRange = P => P.st >= 4 ? [1, SURAHS[P.s - 1].count] : [P.bi * P.size + 1, Math.min(SURAHS[P.s - 1].count, (P.bi + 1) * P.size)];
function pathVerses() { const P = S.path, [f, t] = pathRange(P); return AYAS.filter(a => a.s === P.s && a.a >= f && a.a <= t); }
const pathWin = P => P.st >= 4 ? 15 : 10;
function pathRecord(g) {
  if (!pathView || chall) return;
  const P = S.path; P.hist.push(g === 'ok' ? 1 : g === 'mid' ? 0.5 : 0);
  const win = pathWin(P); if (P.hist.length > win) P.hist.shift();
  const pass = (S.settings.pathPass || 90) / 100;
  if (P.hist.length >= win && P.hist.reduce((x, y) => x + y, 0) / win >= pass) {
    P.hist = [];
    const sn = SURAHS[P.s - 1].tr;
    if (P.st >= 4 || (P.st === 3 && pathBlocks(P) === 1)) {
      const sq = pathSeq(P);
      if ((P.k || 0) + 1 < sq.length) {
        P.k = (P.k || 0) + 1; P.s = sq[P.k]; P.bi = 0; P.st = 0; buildPool();
        pathCelebrate('Sourate validée !', `${sn} : terminée. Suivante : ${SURAHS[P.s - 1].tr}.`, 'Sourate suivante', true);
      } else {
        P.active = false; P.done = true; pathOn = false;
        pathCelebrate('Parcours terminé !', `${sn} : tu as tout validé, mashaAllah.`, 'Terminer', true);
      }
    } else if (P.st === 3) {
      if (P.bi + 1 >= pathBlocks(P)) { P.st = 4; pathCelebrate('Dernier bloc validé !', 'Dernière étape : toute la sourate.', 'Lancer l’étape finale', true); }
      else { P.bi++; P.st = 0; buildPool(); pathCelebrate('Bloc validé !', `Bloc suivant : versets ${pathRange(P).join('–')}.`, 'Bloc suivant', true); }
      if (P.st === 4) buildPool();
    } else { P.st++; pathCelebrate('Étape validée !', `Prochaine étape : ${PSTAGES[P.st].n}.`, 'Étape suivante', false); }
  }
  save(); updatePathHead();
}
function pathCelebrate(title, sub, btn, big) { pathPend = { title, sub, btn, big }; setTimeout(showCelebrate, 1100); }
function showCelebrate() {
  const el = $('#pathWin'); if (!el || !pathPend || !pathView) return;
  el.innerHTML = `<canvas id="pathFx"></canvas><div class="pwin"><div class="pbig">${ic('trophy')}</div><h2>${esc(pathPend.title)}</h2><p>${esc(pathPend.sub)}</p><button class="btn gold" data-pathnext>${esc(pathPend.btn)}</button></div>`;
  el.hidden = false; fireworks($('#pathFx'), pathPend.big);
}
function pathNext() {
  const el = $('#pathWin'); el.hidden = true; el.innerHTML = ''; stopFx(); pathPend = null;
  if (S.path && S.path.active) { updatePathHead(); newCard(); } else showView('path');
}
let fxRaf = 0;
function stopFx() { cancelAnimationFrame(fxRaf); fxRaf = 0; }
function fireworks(cv, big) {
  stopFx(); const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  cv.width = r.width * dpr; cv.height = r.height * dpr; const x = cv.getContext('2d'); x.scale(dpr, dpr);
  const W = r.width, H = r.height, cols = ['#d4a437', '#f2d27a', '#ffffff', '#4fd1a5', '#ff7a7a', '#7ab8ff'], ps = [];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 0, nextBurst = 0;
  const burst = () => {
    const cx = W * (0.15 + Math.random() * 0.7), cy = H * (0.12 + Math.random() * 0.4), col = cols[Math.floor(Math.random() * cols.length)], n = calm ? 14 : (big ? 46 : 30);
    for (let i = 0; i < n; i++) { const an = Math.PI * 2 * i / n, sp = 1.5 + Math.random() * 2.8; ps.push({ x: cx, y: cy, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, l: 1, c: col }); }
  };
  (function loop() {
    x.clearRect(0, 0, W, H); t++;
    if (t >= nextBurst) { burst(); nextBurst = t + 22 + Math.random() * 25; }
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.99; p.l -= 0.014;
      if (p.l <= 0) { ps.splice(i, 1); continue; }
      x.globalAlpha = p.l; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 2.2, 0, 7); x.fill();
    }
    fxRaf = requestAnimationFrame(loop);
  })();
}
function updatePathHead() {
  const el = $('#pathHead'); if (!el || !S.path) return;
  const P = S.path, [f, t] = pathRange(P), win = pathWin(P), pass = S.settings.pathPass || 90, nb = pathBlocks(P);
  const ok = P.hist.reduce((x, y) => x + y, 0), pct = P.hist.length ? Math.round(100 * ok / P.hist.length) : 0;
  const inner = P.st >= 4 ? 1 : (P.bi + P.st / 4) / nb, sqn = pathSeq(P).length, done = Math.round(100 * ((P.k || 0) + inner) / sqn);
  const steps = PSTAGES.slice(0, 4).map((s, i) => `<span class="pst ${P.st >= 4 || i < P.st ? 'ok' : i === P.st ? 'on' : ''}">${P.st >= 4 || i < P.st ? ic('check') : i + 1}<small>${s.n}</small></span>`).join('<i></i>');
  el.innerHTML = `<div class="ptitle"><b>${esc(SURAHS[P.s - 1].tr)}${pathSeq(P).length > 1 ? ` <small>(${(P.k || 0) + 1}/${pathSeq(P).length})</small>` : ''}</b><span>${P.st >= 4 ? 'Toute la sourate' : `Bloc ${P.bi + 1}/${nb} · versets ${f}–${t}`}</span></div>
    <div class="pbar"><b style="width:${done}%"></b></div>
    ${P.st >= 4 ? `<div class="pfinal">${ic('star')} Étape finale : ${PSTAGES[4].n}</div>` : `<div class="psteps">${steps}</div>`}
    <div class="pscore"><div class="pgauge"><b style="width:${pct}%"></b><u style="left:${pass}%"></u></div><span>${P.hist.length}/${win} réponses · ${pct} % (objectif ${pass} %)</span></div>`;
}
// place la carte d'exercice dans l'onglet Parcours (ou la remet dans Réviser)
function deckHome(inPath) {
  const deck = $('#deck'), hint = $('#deckHint'), goal = $('#goal');
  if (inPath) { const box = $('#pathDeckBox'); box.append(deck, hint); goal.hidden = true; }
  else { const rv = $('#view-revise'); rv.append(deck, hint); goal.hidden = false; }
}
function renderPath() {
  const el = $('#pathCard'), run = $('#pathRun'); if (!el) return;
  run.hidden = !pathOn; el.hidden = pathOn;
  if (pathOn) { el.innerHTML = ''; updatePathHead(); return; }
  const size = S.settings.pathSize || 5, pass = S.settings.pathPass || 90;
  const kind = pathKindOf();
  const rg = S.settings.pathRanges && S.settings.pathRanges.length ? S.settings.pathRanges : [[1, 1]];
  const opts = v => SURAHS.map(s => `<option value="${s.i}" ${s.i === v ? 'selected' : ''}>${s.i}. ${esc(s.tr)}</option>`).join('');
  const seq = pathSeqFor(kind);
  const chip = (k, l) => `<button class="chip ${kind === k ? 'on' : ''}" data-pkind="${k}">${l}</button>`;
  el.innerHTML = `<b>${ic('route')} Parcours</b><p class="muted">On apprend par blocs de versets, étape après étape, jusqu'à la fin.</p>
    <div class="pchips">${chip('sel', `Mes cochées (${S.selected.length})`)}${chip('order', 'Dans l’ordre')}${chip('reverse', 'À l’envers')}${chip('custom', 'Sur mesure')}</div>
    ${kind === 'custom' ? `<div class="pranges">${rg.map((r, n) => `<div class="prange"><div class="prh"><b>${n + 1}</b> De la sourate${rg.length > 1 ? `<button class="prx" data-rdel="${n}" aria-label="Retirer">${ic('x')}</button>` : ''}</div>
      <div class="prsel"><select data-ri="${n}" data-rj="0" aria-label="Première sourate">${opts(r[0])}</select><span>à</span><select data-ri="${n}" data-rj="1" aria-label="Dernière sourate">${opts(r[1])}</select></div>
      ${r[0] > r[1] ? `<small>Dans l'ordre inverse (${r[0]} vers ${r[1]})</small>` : ''}</div>`).join('')}
      <button class="btn light" data-radd>${ic('plus')} Ajouter une plage</button></div>` : ''}
    <div class="porder"><small>Ordre final · ${seq.length} sourate${seq.length > 1 ? 's' : ''}</small><div>${seq.length ? esc(seqText(seq)) : 'Coche d’abord des sourates (onglet Sourates)'}</div></div>
    <div class="pathrow"><label>Bloc <select id="pathSize">${[3, 5, 8, 10, 15].map(v => `<option ${v === size ? 'selected' : ''}>${v}</option>`).join('')}</select> versets</label>
    <label>Valider à <select id="pathPass">${[80, 85, 90, 95, 100].map(v => `<option ${v === pass ? 'selected' : ''}>${v}</option>`).join('')}</select> %</label></div>
    <button class="btn gold" data-pathstart>Commencer</button>`;
}
const pathKindOf = () => { const k = S.settings.pathKind === 'classic' ? 'reverse' : S.settings.pathKind; return ['sel', 'order', 'reverse', 'custom'].includes(k) ? k : 'custom'; };
function pathSeqFor(kind) {
  if (kind === 'sel') return S.selected.slice();
  if (kind === 'order') return ORDER.slice();
  if (kind === 'reverse') return REVERSE.slice();
  const out = [], seen = new Set();
  for (const [x, y] of (S.settings.pathRanges && S.settings.pathRanges.length ? S.settings.pathRanges : [[1, 1]])) {
    const st = x <= y ? 1 : -1;
    for (let v = x; v !== y + st; v += st) if (!seen.has(v)) { seen.add(v); out.push(v); }
  }
  return out;
}
function seqText(seq) {   // [1,114,113,…,67,2,3,…] -> "1, 114→67, 2→66"
  const parts = []; let i = 0;
  while (i < seq.length) {
    let j = i; const d = seq[i + 1] - seq[i];
    if (Math.abs(d) === 1) while (j + 1 < seq.length && seq[j + 1] - seq[j] === d) j++;
    parts.push(j > i ? `${seq[i]}→${seq[j]}` : `${seq[i]}`); i = j + 1;
  }
  return parts.join(', ');
}
function pathStart() {
  S.settings.pathSize = +$('#pathSize').value; S.settings.pathPass = +$('#pathPass').value;
  const kind = pathKindOf();
  const seq = pathSeqFor(kind);
  if (!seq.length) return toast('Coche d’abord des sourates (onglet Sourates)');
  S.path = { s: seq[0], seq, k: 0, size: S.settings.pathSize, bi: 0, st: 0, hist: [], active: true };
  pathOn = true; save(); showView('path');
}
function pathStop() {
  if (S.path) S.path.active = false; pathOn = false; pathPend = null; stopFx();
  const w = $('#pathWin'); if (w) { w.hidden = true; w.innerHTML = ''; }
  save(); showView('path');
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.ri !== undefined) {
    const rg = (S.settings.pathRanges || [[1, 1]]).map(r => r.slice()); rg[+t.dataset.ri][+t.dataset.rj] = +t.value;
    S.settings.pathRanges = rg; save(); renderPath();
  }
});
document.addEventListener('click', e => {
  const pk = e.target.closest('[data-pkind]');
  if (pk) { S.settings.pathSize = +$('#pathSize').value; S.settings.pathPass = +$('#pathPass').value; S.settings.pathKind = pk.dataset.pkind; save(); return renderPath(); }
  if (e.target.closest('[data-radd]')) { const rg = S.settings.pathRanges || [[1, 1]]; const l = rg[rg.length - 1]; S.settings.pathRanges = [...rg, [Math.min(114, Math.max(l[0], l[1]) + 1), Math.min(114, Math.max(l[0], l[1]) + 1)]]; save(); return renderPath(); }
  const rd = e.target.closest('[data-rdel]');
  if (rd) { S.settings.pathRanges = (S.settings.pathRanges || []).filter((_, n) => n !== +rd.dataset.rdel); save(); return renderPath(); }
  if (e.target.closest('[data-pathstart]')) return pathStart();
  if (e.target.closest('[data-pathoff]')) return pathStop();
  if (e.target.closest('[data-pathnext]')) return pathNext();
});

/* ---------- Réglages ---------- */
const openSec = new Set();
function renderSettings() {
  const st = S.settings;
  const sec = (id, icon, title, sub, body) => `<details class="sec" data-sec="${id}" ${openSec.has(id) ? 'open' : ''}><summary><span class="si">${ic(icon)}</span><span class="st">${title}<small>${sub}</small></span><span class="chev">${ic('chevron-right')}</span></summary><div class="sec-b">${body}</div></details>`;
  const chk = (key, label, sub, extra = '') => `<label><span>${label}${sub ? `<small>${sub}</small>` : ''}</span><input type="checkbox" data-set="${key}" ${st[key] ? 'checked' : ''} ${extra}></label>`;
  const nMod = enabledModes().length, total = Object.keys(MODES).length;
  $('#settingsBox').innerHTML = `<div class="secs">
  ${EMBED ? '' : sec('account', 'user', 'Compte', esc(ME ? ME.name : ''),
    `<div class="set" style="padding:12px"><b>Synchronisation en ligne</b>
     ${ME && ME.cl ? `<p class="muted" id="fbInfo" style="margin:8px 0">…</p><div class="btnrow" style="margin:0"><button class="btn gold" id="fbNow">${ic('refresh')} Synchroniser maintenant</button></div>`
     : `<p class="muted" style="margin:8px 0">Retrouve ta progression sur un autre téléphone : crée le même prénom + code là-bas.</p><div class="btnrow" style="margin:0"><button class="btn gold" id="fbOn">Activer</button></div>`}</div>
     <div class="set"><button class="btn light" data-logout>${ic('logout')} Se déconnecter</button></div>
     <button class="danger" data-delacc>Supprimer mon compte et ma progression</button>`)}
  ${sec('look', 'palette', 'Apparence', EMBED ? 'Traduction, tajwid, taille du texte' : (THEMES[st.theme] || THEMES.emeraude).name,
    `${EMBED ? '' : `<div class="themes">${Object.entries(THEMES).map(([k, t]) => `<button class="theme ${st.theme === k ? 'on' : ''}" data-theme-pick="${k}"><span class="sw">${t.sw.map(c => `<i style="background:${c}"></i>`).join('')}</span>${t.name}</button>`).join('')}</div>`}
     <div class="set">${chk('trad', 'Traduction française', 'Hamidullah')}
     ${chk('tajweed', 'Couleurs du tajwid', 'Sur les versets affichés en entier')}
     <details class="tjleg"><summary>Légende des couleurs</summary>${[['h', 'Lettres muettes (hamzat wasl, lam solaire, silencieuses)'], ['n', 'Madd normal (2)'], ['p', 'Madd permis (2, 4 ou 6)'], ['o', 'Madd obligatoire (4-5)'], ['m', 'Madd nécessaire (6)'], ['q', 'Qalqala'], ['f', 'Ikhfa'], ['c', 'Ikhfa labial'], ['g', 'Ghunna'], ['a', 'Idgham avec ghunna'], ['u', 'Idgham sans ghunna'], ['w', 'Idgham labial'], ['i', 'Iqlab'], ['d', 'Idgham mutajanisayn / mutaqaribayn']].map(([k, l]) => `<div><span class="tj-${k} tjdot">●</span> ${l}</div>`).join('')}</details>
     <label>Taille du texte arabe<select data-sel="arScale">${[[.85, 'Petit'], [1, 'Normal'], [1.2, 'Grand'], [1.4, 'Très grand']].map(([v, l]) => `<option value="${v}" ${+st.arScale === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>`)}
  ${sec('goal', 'target-arrow', 'Objectif & accueil', `${st.goal} cartes par jour`,
    `<div class="set"><label>Objectif du jour<select data-sel="goal">${[10, 20, 30, 50, 100].map(v => `<option value="${v}" ${+st.goal === v ? 'selected' : ''}>${v} cartes</option>`).join('')}</select></label>
     ${chk('opening', 'Écran d’ouverture', 'Duaa + hadith du jour, à la 1re ouverture de la journée')}</div>`)}
  ${sec('ex', 'cards', 'Exercices', `${nMod} sur ${total} actifs`,
    Object.entries(GROUPS).map(([g, gl]) => `<h4>${gl}</h4><div class="set">${Object.entries(MODES).filter(([, m]) => m.g === g).map(([k, m]) => `<label><span class="mlab">${ic(m.icon)} ${m.label}<small>${m.d}</small></span><input type="checkbox" data-mode-t="${k}" ${S.modes[k] ? 'checked' : ''}></label>`).join('')}</div>`).join(''))}
  ${sec('game', 'device-gamepad-2', 'Options de jeu', ({ facile: 'Facile', normal: 'Normal', difficile: 'Difficile' })[st.level || 'normal'],
    `<div class="set"><div class="set"><label>Difficulté<select data-sel="level">${[['facile', 'Facile (3 choix, réponses au hasard)'], ['normal', 'Normal (4 choix, versets qui se ressemblent)'], ['difficile', 'Difficile (5 choix, sans aide de traduction)']].map(([v, l]) => `<option value="${v}" ${st.level === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
     ${chk('voice', 'Reconnaissance vocale', SR ? 'Disponible sur cet appareil' : 'Non disponible ici → auto-évaluation', SR ? '' : 'disabled')}
     <label>Récitation<select data-sel="reciteType">${[['mix', 'Suite ou fin (mix)'], ['suite', 'Verset suivant'], ['fin', 'Fin du verset']].map(([v, l]) => `<option value="${v}" ${st.reciteType === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>`)}
  ${sec('audio', 'volume', 'Audio', (RECITERS[st.reciter] || RECITERS.Alafasy_128kbps).n,
    `<div class="set"><label>Récitateur<select data-sel="reciter">${Object.entries(RECITERS).map(([v, r]) => `<option value="${v}" ${st.reciter === v ? 'selected' : ''}>${r.n}</option>`).join('')}</select></label>
     </div>`)}
  ${sec('offline', 'wifi-off', 'Hors-ligne', 'Utiliser l’appli sans internet',
    `<div class="set" style="padding:12px"><p class="muted" style="margin:0 0 8px">Le Coran, la traduction et l’appli fonctionnent déjà sans internet. Pour l’audio, télécharge-le une fois.</p>
     <div id="offInfo" class="muted" style="margin:0 0 10px">Calcul…</div>
     ${chk('cacheListen', 'Garder les versets écoutés', 'Ils seront dispo hors-ligne ensuite')}
     <div class="btnrow" style="margin:10px 0 0"><button class="btn gold" id="offDl">${ic('download')} Télécharger l’audio de ma sélection</button><button class="btn light" id="offClear">${ic('trash')} Vider l’audio</button></div></div>`)}
  ${sec('remind', 'bell', 'Rappel quotidien', 'Alarme dans ton calendrier',
    `<div class="set" style="padding:12px"><p class="muted" style="margin:0 0 10px">Ajoute un événement qui se répète chaque jour avec alarme : ton téléphone te rappellera de réviser.</p>
     <label>Heure<input type="time" data-sel="remindAt" value="${st.remindAt || '20:00'}"></label>
     <div class="btnrow" style="margin:10px 0 0"><button class="btn gold" id="remAdd">${ic('bell')} Ajouter à mon calendrier</button></div></div>`)}
  ${sec('save', 'device-floppy', 'Sauvegarde', 'Exporter / importer ta progression',
    `<div class="set" style="padding:12px"><p class="muted" style="margin:0 0 10px">Garde une copie de ta progression ou transfère-la sur un autre téléphone.</p>
     <div class="btnrow" style="margin:0"><button class="btn gold" data-export>${ic('download')} Exporter</button><button class="btn light" data-import>${ic('upload')} Importer</button></div>
     <div class="btnrow" style="margin:8px 0 0"><button class="btn light" data-copycode>Copier un code</button><button class="btn light" data-pastecode>Coller un code</button></div>
     <p class="muted" style="margin:10px 0 0">${S.lastBackup ? 'Dernière sauvegarde : ' + new Date(S.lastBackup + 'T12:00').toLocaleDateString('fr') : 'Aucune sauvegarde faite pour l’instant.'}</p>
     <input type="file" accept=".json,application/json" data-importfile hidden></div>`)}
  ${sec('data', 'trash', 'Données', 'Réinitialiser le suivi',
    `<button class="danger" data-reset>Réinitialiser le suivi (garder les sourates)</button>`)}
  </div>
  <div class="foot">Texte arabe uthmani (Hafs, Complexe du Roi Fahd) · traduction Muhammad Hamidullah (comme quran.com/fr) · audio everyayah.com<br>Mot par mot, phonétique et couleurs du tajwid : faits automatiquement, pas encore relus par un savant<br><a href="privacy.html" target="_blank" rel="noopener" style="color:var(--gold)">Confidentialité</a> · Version ${VERSION}</div>`;
  offlineInfo(); fbInfo();
  $$('#settingsBox details').forEach(d => d.addEventListener('toggle', () => { d.open ? openSec.add(d.dataset.sec) : openSec.delete(d.dataset.sec); }));
}
$('#settingsBox').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.modeT) { S.modes[t.dataset.modeT] = t.checked; if (!enabledModes().length) { S.modes[t.dataset.modeT] = true; t.checked = true; } }
  if (t.dataset.set) S.settings[t.dataset.set] = t.checked;
  if (t.dataset.set === 'opening' && t.checked) { S.lastOpening = null; save(); setTimeout(showOpening, 150); }
  if (t.dataset.sel) { S.settings[t.dataset.sel] = (t.dataset.sel === 'goal' || t.dataset.sel === 'arScale') ? +t.value : t.value; if (t.dataset.sel === 'reciter') play(aya(1, 1)); if (t.dataset.sel === 'level') S.settings.pieges = t.value !== 'facile'; }
  if (t.hasAttribute('data-importfile') && t.files[0]) return importData(t.files[0]);
  save(); applyScale(); renderModeBar(); renderSettings();
});
$('#settingsBox').addEventListener('click', e => {
  if (e.target.closest('[data-logout]')) { localStorage.removeItem(SES_KEY); location.reload(); return; }
  if (e.target.closest('[data-delacc]')) return deleteAccount();
  if (e.target.closest('#fbNow')) return fbSyncNow(true);
  if (e.target.closest('#fbOn')) return fbEnable();
  if (e.target.closest('[data-export]')) return exportData();
  if (e.target.closest('[data-copycode]')) return copyCode();
  if (e.target.closest('[data-pastecode]')) return pasteCode();
  if (e.target.closest('#offDl')) return downloadAudio();
  if (e.target.closest('#offClear')) return clearAudio();
  if (e.target.closest('#remAdd')) return addReminder();
  if (e.target.closest('[data-import]')) return $('[data-importfile]').click();
  const tp = e.target.closest('[data-theme-pick]');
  if (tp) { S.settings.theme = tp.dataset.themePick; save(); applyTheme(); renderSettings(); return; }
  if (!e.target.hasAttribute('data-reset')) return;
  if (!confirm('Effacer tout le suivi de révision ?')) return;
  Object.assign(S, { srs: {}, days: {}, surah: {}, total: { n: 0, ok: 0 }, best: 0, mast: {}, goalDone: {}, okToday: null, recentIds: [], path: null, _r: Date.now() }); recent.length = 0; pathOn = false; save(); renderSettings();
});


/* ---------- Hors-ligne, rappel, code de sauvegarde ---------- */
async function offlineInfo() {
  const el = $('#offInfo'); if (!el) return;
  let n = 0, mb = 0;
  try { n = (await (await caches.open(AUDIO_CACHE)).keys()).length; const e = await navigator.storage.estimate(); mb = Math.round((e.usage || 0) / 1048576); } catch (e) {}
  const ready = 'serviceWorker' in navigator && navigator.serviceWorker.controller;
  const el2 = $('#offInfo'); if (el2) el2.innerHTML = `${ready ? 'Appli prête hors-ligne' : 'Appli pas encore prête hors-ligne (ouvre-la une fois avec internet)'}<br>Audio gardé : ${n} versets · ${mb} Mo utilisés au total`;
}
let dl = null;
async function downloadAudio() {
  const btn = () => $('#offDl');
  if (dl) { dl.stop = true; return; }
  const dirs = recDirs(), items = selPool(), name = (RECITERS[S.settings.reciter] || RECITERS.Alafasy_128kbps).n;
  if (!items.length) return toast('Coche d’abord des sourates');
  const kbps = +((/_(\d+)kbps/.exec(dirs[0]) || [])[1] || 64);
  const mo = Math.round(items.reduce((t, a) => t + a.tk.length, 0) * 0.55 * kbps / 8 / 1024);
  if (!confirm(`Télécharger l’audio de ${items.length} versets (${name}, environ ${mo} Mo) ? Garde l’appli ouverte pendant le téléchargement.`)) return;
  try { navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
  dl = { stop: false, done: 0, fail: 0, blocked: false }; let i = 0;
  const upd = () => { const b = btn(); if (b) b.innerHTML = `${ic('player-stop')} ${dl.done}/${items.length} · Arrêter`; };
  const worker = async () => {
    while (!dl.stop) {
      const a = items[i++]; if (!a) break;
      let ok = false;
      for (const d of dirs) { ok = await cacheAudio(`https://everyayah.com/data/${d}/${pad3(a.s)}${pad3(a.a)}.mp3`); if (ok) break; }
      ok ? dl.done++ : dl.fail++; upd();
      if (!dl.done && dl.fail >= 6) { dl.blocked = true; dl.stop = true; }
    }
  };
  upd(); await Promise.all([worker(), worker(), worker(), worker()]);
  const r = dl; dl = null; const b = btn(); if (b) b.innerHTML = `${ic('download')} Télécharger l’audio de ma sélection`;
  toast(r.blocked ? 'Téléchargement impossible : le serveur audio refuse (hors-ligne audio indisponible)' : r.stop ? `Arrêté : ${r.done} versets gardés` : `Terminé : ${r.done} versets${r.fail ? ', ' + r.fail + ' échec(s)' : ''}`);
  offlineInfo();
}
async function clearAudio() { if (!confirm('Supprimer tout l’audio téléchargé ?')) return; try { await caches.delete(AUDIO_CACHE); } catch (e) {} toast('Audio supprimé'); offlineInfo(); }
function addReminder() {
  const [hh, mm] = (S.settings.remindAt || '20:00').split(':'), d = new Date(), p = n => String(n).padStart(2, '0');
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, url = location.href.split('?')[0].split('#')[0];
  const st = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${hh}${mm}00`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Murajaa//FR', 'BEGIN:VEVENT', 'UID:murajaa-rappel-quotidien', `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;TZID=${tz}:${st}`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:Muraja\'a : révision du jour', `DESCRIPTION:${url}`, `URL:${url}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Révision du jour', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'murajaa-rappel.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Ouvre le fichier pour l’ajouter à ton calendrier');
}
function copyCode() {
  const code = btoa(unescape(encodeURIComponent(JSON.stringify({ app: 'muraja-a', data: S }))));
  (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => { S.lastBackup = today(); save(); toast('Code copié : colle-le dans une note ou un message'); }, () => prompt('Copie ce code :', code));
}
function pasteCode() {
  const c = prompt('Colle ton code de sauvegarde :'); if (!c) return;
  try {
    const j = JSON.parse(decodeURIComponent(escape(atob(c.trim())))); if (j.app !== 'muraja-a' || !j.data) throw 0;
    if (!confirm('Remplacer ta progression actuelle par ce code ?')) return;
    applyData(j.data); renderSettings(); toast('Progression restaurée');
  } catch (e) { toast('Code invalide'); }
}

function applyData(d, keep) {
  S = cleanState(d);
  pathOn = !!(S.path && S.path.active); save(keep); applyTheme(); applyScale(); buildPool(); renderModeBar(); if (currentCard) newCard();
}

/* ---------- Synchro en ligne (Firebase : Auth + Firestore) ---------- */
const FBCFG = { apiKey: 'AIzaSyCSxHPNBT0eAMaWar_n3uH2dfXDRn7SbYM', authDomain: 'murajaa-83ffc.firebaseapp.com', projectId: 'murajaa-83ffc', storageBucket: 'murajaa-83ffc.firebasestorage.app', messagingSenderId: '279097649700', appId: '1:279097649700:web:79681946f6f357758146b1' };
const FBV = 'https://www.gstatic.com/firebasejs/11.0.2/';
// identifiant en ligne = prénom + code (pas de vrai e-mail, pas de sécurité forte : c'est juste pour retrouver sa progression)
function clFor(name, pin) {
  let b = name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!b) b = [...name].map(c => c.codePointAt(0).toString(16)).join('').slice(0, 40);
  return { e: b + '.' + pin + '@murajaa.app', p: 'mj-' + b + '-' + pin + '-murajaa' };
}
let FB = null, fbBusy = null;
const fbSet = (st, msg) => { window._fbSt = { st, msg, t: Date.now() }; fbInfo(); };
function fbInfo() {
  const el = $('#fbInfo'); if (!el) return; const x = window._fbSt;
  const last = ME && ME.fbLast ? new Date(ME.fbLast).toLocaleString('fr', { dateStyle: 'short', timeStyle: 'short' }) : null;
  el.textContent = x && x.st === 'err' ? 'Pas de synchro pour l’instant (' + x.msg + '). Ça réessaie tout seul.' : x && x.st === 'run' ? 'Synchronisation…' : last ? 'À jour · dernière synchro : ' + last : 'Activée';
}
async function fbInit() {
  if (FB) return FB;
  const [A, Au, F] = await Promise.all([import(FBV + 'firebase-app.js'), import(FBV + 'firebase-auth.js'), import(FBV + 'firebase-firestore.js')]);
  const app = A.initializeApp(FBCFG);
  FB = { Au, F, auth: Au.getAuth(app), db: F.getFirestore(app) }; return FB;
}
async function fbUser(cl = ME.cl, create = true) {   // sans création : renvoie null si le compte n'existe pas en ligne
  const f = await fbInit(), { e, p } = cl;
  if (f.auth.currentUser && f.auth.currentUser.email === e) return f;
  try { await f.Au.signInWithEmailAndPassword(f.auth, e, p); }
  catch (er) {
    if (!/user-not-found|invalid-credential|invalid-login/.test(er.code || '')) throw er;
    if (!create) return null;
    await f.Au.createUserWithEmailAndPassword(f.auth, e, p);
  }
  return f;
}
const fbRef = f => f.F.doc(f.db, 'users', f.auth.currentUser.uid);
// Ce prénom + code existe déjà en ligne ? { n, sel } si oui, null si non, undefined si on n'a pas pu vérifier
async function fbProbe(cl) {
  if (!navigator.onLine) return undefined;
  const look = (async () => {
    const f = await fbUser(cl, false); if (!f) return null;
    const x = await f.F.getDoc(fbRef(f)); if (!x.exists() || !x.data().u) return null;
    const d = cleanState(JSON.parse(x.data().d)); return { n: d.total.n, sel: d.selected.length };
  })();
  try { return await Promise.race([look, new Promise(r => setTimeout(r, 7000))]); } catch (e) { return undefined; }
}
const accSet = o => { const a = accounts(), i = a.findIndex(x => x.id === ME.id); Object.assign(ME, o); if (i >= 0) { Object.assign(a[i], o); localStorage.setItem(ACC_KEY, JSON.stringify(a)); } };
// Deux versions différentes (2 téléphones) : on garde le meilleur des deux au lieu d'écraser
function mergeState(a, b) {
  const [nw, old] = (a._u || 0) >= (b._u || 0) ? [a, b] : [b, a], out = { ...old, ...nw };
  const keys = (x, y) => [...new Set([...Object.keys(x || {}), ...Object.keys(y || {})])];
  const best = (x, y, f) => { const r = {}; for (const k of keys(x, y)) r[k] = !(x || {})[k] ? y[k] : !(y || {})[k] ? x[k] : f(x[k], y[k]); return r; };
  const more = (p, q) => (p.n || 0) > (q.n || 0) ? p : (q.n || 0) > (p.n || 0) ? q : (p.d || 0) >= (q.d || 0) ? p : q;
  if ((nw._r || 0) !== (old._r || 0)) {   // l'un des deux a été réinitialisé : son suivi fait foi
    const r = (nw._r || 0) > (old._r || 0) ? nw : old; for (const k of ['srs', 'days', 'surah', 'total', 'best', 'mast', 'goalDone', 'okToday', 'path', '_r']) out[k] = r[k];
  } else {
    out.srs = best(nw.srs, old.srs, more); out.surah = best(nw.surah, old.surah, more); out.days = best(nw.days, old.days, Math.max);
    out.total = more(nw.total || { n: 0 }, old.total || { n: 0 }); out.best = Math.max(nw.best || 0, old.best || 0);
    out.goalDone = { ...old.goalDone, ...nw.goalDone }; out.mast = best(nw.mast, old.mast, (p, q) => (p.c || 0) >= (q.c || 0) ? p : q);
    out.path = nw.path || old.path;
  }
  out.selected = [...new Set([...nw.selected, ...old.selected])]; out.iv = {};
  for (const s of out.selected) { const l = [nw, old].filter(x => x.selected.includes(s)).map(x => (x.iv || {})[s]); if (l.every(Boolean)) out.iv[s] = l.flat(); }
  out._u = Date.now(); return cleanState(out);
}
// Remplace l'état sans casser la question en cours
function takeState(d) {
  const had = S.selected.length; S = cleanState(d); pathOn = !!(S.path && S.path.active);
  if (ME) localStorage.setItem(STORE_KEY, JSON.stringify(S));
  for (const s in S.iv) setIv(+s, S.iv[s]);
  applyTheme(); applyScale(); buildPool(); renderModeBar();
  if (curView === 'surahs') renderSurahs(); else if (curView === 'stats') renderStats(); else if (curView === 'settings') renderSettings();
  else if (curView === 'path' && !pathPend) showView('path'); else if (curView === 'revise' && !had && !mast && !chall) newCard();
}
function schedFb() { if (EMBED || !ME || !ME.cl) return; window._fDirty = true; clearTimeout(window._fT); window._fT = setTimeout(() => fbSyncNow(), 15000); }
// Lit la version en ligne, compare, puis écrit (en une seule transaction)
async function fbSyncNow(manual) {
  if (EMBED || !ME || !ME.cl) return;
  if (!navigator.onLine) { if (manual) toast('Pas de connexion'); return; }
  if (fbBusy) return fbBusy;
  return fbBusy = (async () => {
    fbSet('run');
    try {
      const f = await fbUser(), ref = fbRef(f);
      if (!ME.fbLast && !ME.mine) {   // 1re synchro : si ce prénom + code est déjà pris, on demande
        const x = await f.F.getDoc(ref);
        if (x.exists() && x.data().u) {
          const n = cleanState(JSON.parse(x.data().d)).total.n;
          if (!confirm(`Un compte « ${ME.name} » avec le même code existe déjà en ligne (${n} cartes faites). C’est toi ?`)) {
            accSet({ cl: '' }); await f.Au.signOut(f.auth); toast('Ta progression reste sur ce téléphone, sans synchro'); if (curView === 'settings') renderSettings(); return;
          }
        }
        accSet({ mine: 1 });
      }
      let u0, got, wrote;
      await f.F.runTransaction(f.db, async tx => {
        const x = await tx.get(ref), r = x.exists() && x.data().u ? x.data() : null, base = ME.fbU || 0;
        if (!S._u) S._u = Date.now(); u0 = S._u; got = wrote = null;
        const put = d => { wrote = d._u; tx.set(ref, { u: d._u, d: JSON.stringify(d) }); };
        if (!r) return put(S);
        if (r.u === u0) { wrote = u0; return; }
        const rd = { ...JSON.parse(r.d), _u: r.u }, pristine = !S.total.n && !S.selected.length;
        if (pristine || (r.u !== base && base && u0 === base)) { got = rd; return; }   // rien de nouveau ici : on prend la version en ligne
        if (r.u === base) return put(S);                                               // rien de nouveau en ligne : on envoie la nôtre
        got = mergeState(S, cleanState(rd)); put(got);                                  // les deux ont bougé : on fusionne
      });
      const moved = S._u !== u0;   // tu as répondu pendant l'échange
      if (got) { accSet({ fbU: got._u }); takeState(moved ? mergeState(S, cleanState(got)) : got); if (moved) schedFb(); toast('Progression synchronisée'); }
      else { accSet({ fbU: wrote }); if (manual) toast('À jour'); }
      if (!moved) window._fDirty = false;
      accSet({ fbLast: Date.now() }); fbSet('ok');
    } catch (e) { fbSet('err', e.code || e.message || e); if (manual) toast('Échec de la synchro'); }
    finally { fbBusy = null; }
  })();
}
async function deleteAccount() {
  if (!confirm(`Supprimer le compte « ${ME.name} » ? Toute la progression sera effacée sur ce téléphone${ME.cl ? ' et en ligne' : ''}. C’est définitif.`)) return;
  if (ME.cl) {
    if (!navigator.onLine) return toast('Il faut internet pour effacer aussi la copie en ligne');
    try {
      clearTimeout(window._fT); if (fbBusy) await fbBusy;
      const f = await fbUser(ME.cl, false);
      if (f) { const ref = fbRef(f); try { await f.F.deleteDoc(ref); } catch (e) { await f.F.setDoc(ref, { u: 0, d: '{}' }); } await f.Au.deleteUser(f.auth.currentUser); }
    } catch (e) { return toast('Suppression en ligne impossible pour l’instant, réessaie plus tard'); }
  }
  const a = accounts().filter(x => x.id !== ME.id), k = STORE_KEY;
  localStorage.setItem(ACC_KEY, JSON.stringify(a)); localStorage.removeItem(SES_KEY); localStorage.removeItem(k); location.reload();
}
async function fbEnable() {
  if (EMBED) return;
  const pin = (prompt('Entre ton code à 4 chiffres pour activer la synchro') || '').trim(); if (!pin) return;
  if (await hashPin(pin, ME.id) !== ME.pin) return toast('Code incorrect');
  const a = accounts(), i = a.findIndex(x => x.id === ME.id); a[i].cl = ME.cl = clFor(ME.name, pin); a[i].mine = ME.mine = 0; a[i].fbLast = ME.fbLast = 0;
  localStorage.setItem(ACC_KEY, JSON.stringify(a)); renderSettings(); fbSyncNow(true);
}
// en quittant : on envoie ; en revenant : on regarde si un autre téléphone a avancé
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' ? window._fDirty : AYAS.length && Date.now() - ((ME && ME.fbLast) || 0) > 60000) fbSyncNow(); });
addEventListener('online', () => { if (AYAS.length) fbSyncNow(); });

/* ---------- Lecture ---------- */
const BASMALA = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
const arNum = n => n.toLocaleString('ar-EG');
let readS = 1, readCur = 0, readOn = false, readRep = false, readMask = false, readFrom = 1, readTo = 7, readLoop = false, readTimes = 1, readEcho = false, readT = null, readSurahShown = 0;
function renderRead() {
  readS = S.settings.readS || 1;
  const sel = $('#readSel');
  if (!sel.options.length) sel.innerHTML = SURAHS.map(x => `<option value="${x.i}">${x.i}. ${esc(x.tr)} — ${x.ar}</option>`).join('');
  sel.value = readS;
  const su = SURAHS[readS - 1];
  if (readSurahShown !== readS) { readSurahShown = readS; readFrom = 1; readTo = su.count; readCur = 0; }
  readTo = Math.min(readTo, su.count); readFrom = Math.min(readFrom, readTo);
  const opt = (v) => Array.from({ length: su.count }, (_, i) => `<option value="${i + 1}" ${i + 1 === v ? 'selected' : ''}>${i + 1}</option>`).join('');
  $('#rExtra').innerHTML = `<label>Passage <select id="rFrom">${opt(readFrom)}</select> à <select id="rTo">${opt(readTo)}</select></label>
    <button id="rLoop" class="btn light" aria-pressed="${readLoop}">${ic('repeat')} Boucle</button>
    <label>Chaque verset ×<select id="rTimes">${[1, 2, 3, 5, 10].map(v => `<option ${v === readTimes ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <button id="rEcho" class="btn light" aria-pressed="${readEcho}">${ic('ear')} Écoute-répète</button>
    <span class="rspd">Vitesse ${[0.75, 1, 1.25, 1.5].map(v => `<button class="chip${v === (S.settings.readSpeed || 1) ? ' on' : ''}" data-spd="${v}" aria-pressed="${v === (S.settings.readSpeed || 1)}">${v}×</button>`).join('')}</span>`;
  if (S.settings.mushaf) { renderMushaf(); markRead(); return; }   // mode مصحف : page par page
  $('#view-read').classList.remove('paged', 'showbar'); { const bx = $('#readBox'); bx.className = ''; bx.style.height = ''; }
  let h = `<div class="rhead"><div class="ar">${su.ar}</div><div>${esc(su.tr)} · ${esc(su.fr)}</div><small>${su.count} versets · ${su.type === 'm' ? 'mecquoise' : 'médinoise'}</small></div>`;
  if (readS !== 1 && readS !== 9) h += `<div class="ar basm">${BASMALA}</div>`;
  for (let a = 1; a <= su.count; a++) {
    const x = aya(readS, a);
    h += `<div class="ra" data-ra="${a}"><div class="ar">${tjWords(x.ar).map((w, i) => `<span class="mw" data-s="${readS}" data-a="${a}" data-w="${i}">${w.h}</span>`).join(' ')} <span class="anum">﴿${arNum(a)}﴾</span></div>${S.settings.trad ? `<div class="fr">${a}. ${esc(x.fr)}</div>` : ''}</div>`;
  }
  $('#readBox').innerHTML = h;
  $('#readBox').classList.toggle('masked', readMask);
  markRead();
}

/* ---------- Lire : mushaf page par page (style Tarteel) ---------- */
const MU = { rows: null, key: '', per: 1, pos: 0, lo: 0, hi: 0, off: {}, sf: {}, jump: null, fontOk: false };
function tjWords(text) {
  const words = text.split(' '), sp = (S.settings.tajweed && TJ.get(text)) || [];
  let off = 0; const out = [];
  for (const w of words) {
    const ws = off, we = off + w.length; off = we + 1;
    let h = '', p = ws;
    for (let i = 0; i < sp.length; i += 3) { const a = Math.max(sp[i], ws), b = Math.min(sp[i + 1], we); if (a >= b || a < p) continue; h += text.slice(p, a) + `<span class="tj-${sp[i + 2]}">${text.slice(a, b)}</span>`; p = b; }
    out.push({ t: w, h: h + text.slice(p, we) });
  }
  return out;
}
const ctxFor = font => { const c = document.createElement('canvas').getContext('2d'); c.font = font; return c; };
// Mise en lignes sourate par sourate, seulement quand on en a besoin (ouverture immédiate) ; le HTML est fabriqué à l'affichage
function mushafSetup(W, fpx, fam) {
  const c0 = ctxFor(`${fpx}px ${fam}`), c1 = ctxFor(`${fpx * 1.1}px ${fam}`), wc = new Map(), nc = new Map();
  MU.W = W; MU.rows = []; MU.off = {}; MU.sf = {}; MU.lo = MU.hi = 0;
  MU.wd = t => { let v = wc.get(t); if (v === undefined) { v = c0.measureText(t).width; wc.set(t, v); } return v; };
  MU.nd = n => { let v = nc.get(n); if (v === undefined) { v = c1.measureText(`﴿${arNum(n)}﴾`).width; nc.set(n, v); } return v; };
}
function mushafLay(s) {   // lignes d'une sourate + ligne où commence chaque verset
  const { W, wd, nd } = MU, sp = wd(' '), rows = [{ k: 'ban', s }], first = [0];
  if (s !== 1 && s !== 9) rows.push({ k: 'bsm', s });
  let line = [], sum = 0;
  const flush = end => { if (line.length) { rows.push({ k: 'ln', s, t: line, end }); line = []; sum = 0; } };
  for (let a = 1; a <= SURAHS[s - 1].count; a++) {
    const ws = aya(s, a).ar.split(' '), L = ws.length - 1;
    for (let i = 0; i <= L; i++) {
      const w = i < L ? wd(ws[i]) : wd(ws[i]) + sp + nd(a);
      if (line.length && sum + sp + w > W) flush(false);
      if (i === 0) first[a] = rows.length;
      sum = line.length ? sum + sp + w : w; line.push({ s, a, i, f: i === 0, l: i === L });
    }
  }
  flush(true); return { rows, first };
}
function mushafLoad(s) {   // repart de la sourate s si elle n'est pas déjà chargée
  if (MU.lo && s >= MU.lo && s <= MU.hi) return;
  const r = mushafLay(s); MU.rows = r.rows; MU.off = { [s]: 0 }; MU.sf = { [s]: r.first }; MU.lo = MU.hi = s; MU.pos = 0;
}
function mushafNeed(before, after) {   // charge les sourates voisines jusqu'à avoir assez de lignes autour de la page
  while (MU.pos < before && MU.lo > 1) {
    const s = --MU.lo, r = mushafLay(s), n = r.rows.length; MU.rows = r.rows.concat(MU.rows); MU.pos += n;
    for (const k in MU.off) MU.off[k] += n;
    MU.off[s] = 0; MU.sf[s] = r.first;
  }
  while (MU.rows.length - MU.pos < after && MU.hi < 114) { const s = ++MU.hi, r = mushafLay(s); MU.off[s] = MU.rows.length; MU.sf[s] = r.first; for (const x of r.rows) MU.rows.push(x); }
}
const mushafRow = (s, a) => { mushafLoad(s); return MU.off[s] + (MU.sf[s][a] || 0); };
const mwHtml = (t, ws) => ws[t.i].h + (t.l ? `&nbsp;<span class="anum">﴿${arNum(t.a)}﴾</span>` : '');
function renderMushaf() {
  const box = $('#readBox'), view = $('#view-read');
  view.classList.add('paged'); box.className = 'mushaf pg'; box.style.height = '';
  const cs = getComputedStyle(box), fpx = parseFloat(cs.fontSize), fam = cs.fontFamily;
  if (!MU.fontOk) { box.innerHTML = ''; document.fonts.load(`${fpx}px ${fam}`).then(() => { MU.fontOk = true; if (S.settings.mushaf) renderRead(); }, () => { MU.fontOk = true; }); return; }
  const lh0 = Math.round(fpx * 1.95), top = box.getBoundingClientRect().top - view.getBoundingClientRect().top;
  const H = view.clientHeight - top - 78;
  MU.per = Math.max(3, Math.floor(H / lh0));
  const lh = H / MU.per;   // étire les lignes pour remplir tout l'espace jusqu'aux boutons
  const W = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 6, key = [W, fpx].join();
  if (key !== MU.key || !MU.rows) { mushafSetup(W, fpx, fam); MU.key = key; if (!MU.jump) MU.jump = [readS, 0]; }
  box.style.height = MU.per * lh + 'px'; box.style.setProperty('--mlh', lh + 'px');
  if (MU.jump) { const [s, a] = MU.jump; MU.jump = null; MU.pos = mushafRow(s, a); }
  MU.pos = Math.max(0, Math.min(MU.rows.length - 1, MU.pos));
  mushafShow();
}
function mrowHtml(r) {
  if (r.k === 'ban') return `<div class="mrow ban"><div class="cadre"><b class="nr"><small>ترتيبها</small>${r.s}</b><span>سُورَةُ ${SURAHS[r.s - 1].ar}</span><b class="nl"><small>آياتها</small>${SURAHS[r.s - 1].count}</b></div></div>`;
  if (r.k === 'bsm') return `<div class="mrow bsm">${BASMALA.split(' ').map(w => `<span>${w}</span>`).join('')}</div>`;
  let k = '', ws; // mots colorés du verset en cours
  return `<div class="mrow ln${r.end ? ' end' : ''}">${r.t.map(t => { if (k !== t.s + ':' + t.a) { k = t.s + ':' + t.a; ws = tjWords(aya(t.s, t.a).ar); } return `<span class="mw" data-s="${t.s}" data-a="${t.a}" data-w="${t.i}">${mwHtml(t, ws)}</span>`; }).join('')}</div>`;
}
function mushafShow() {
  mushafNeed(0, MU.per);
  const rows = MU.rows, end = Math.min(rows.length, MU.pos + MU.per);
  let h = ''; for (let i = MU.pos; i < end; i++) h += mrowHtml(rows[i]);
  const box = $('#readBox'); box.innerHTML = h; box.classList.toggle('masked', readMask);
  const top = rows[MU.pos], tk = top.k === 'ln' ? top.t[0] : { s: top.s, a: 1 };
  if (!readOn) { S.settings.readS = top.s; const sel = $('#readSel'); if (sel.value != top.s) sel.value = top.s; }
  const info = $('#mInfo'), su = SURAHS[top.s - 1];
  $('#mTitle').textContent = `${su.tr} · Page ${idxOf(PAGES, tk.s, tk.a)} · Juz ${juzOf(tk.s, tk.a)} · Hizb ${idxOf(HIZB, tk.s, tk.a)}`;
  // réduit les noms trop longs pour le cartouche
  $$('#readBox .cadre span').forEach(e => { const max = e.parentNode.clientWidth * .29; if (e.offsetWidth > max) e.style.transform = `scale(${max / e.offsetWidth})`; });
  markRead();
}
function mushafTurn(d) { mushafNeed(d < 0 ? MU.per : 0, 2 * MU.per); const p = Math.max(0, Math.min(MU.rows.length - 1, MU.pos + d * MU.per)); if (p === MU.pos) return; MU.pos = p; mushafShow(); save(); }
function mushafFollow(s, a) {
  if (!MU.rows) return; const fresh = s < MU.lo || s > MU.hi, r = mushafRow(s, a);
  if (fresh || r < MU.pos || r >= MU.pos + MU.per) { MU.pos = r; mushafShow(); }
}
function mushafStart() {   // premier verset qui commence sur la page affichée
  for (let i = MU.pos; i < Math.min(MU.rows.length, MU.pos + MU.per); i++) { const r = MU.rows[i]; if (r.k === 'ln') { const t = r.t.find(x => x.f); if (t) return [t.s, t.a]; } }
  const r = MU.rows[MU.pos]; return [r.s, 1];
}
{ let x0 = null, y0 = 0;
  $('#readBox').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  $('#readBox').addEventListener('touchend', e => { if (x0 == null || !S.settings.mushaf) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) mushafTurn(dx > 0 ? 1 : -1); }, { passive: true });
  $('#mInfo').addEventListener('click', e => { const b = e.target.closest('[data-mp]'); if (b) return mushafTurn(+b.dataset.mp); if (e.target.closest('#mTitle')) $('#view-read').classList.toggle('showbar'); });
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (S.settings.mushaf && curView === 'read') { MU.key = ''; MU.jump = MU.rows ? [MU.rows[MU.pos].s, 0] : null; renderRead(); } }, 250); });
}
function markRead() {
  $$('#readBox .ra').forEach(el => el.classList.toggle('cur', readOn && +el.dataset.ra === readCur));
  $$('#readBox .mw').forEach(el => el.classList.toggle('cur', readOn && +el.dataset.a === readCur && +el.dataset.s === readS));
  $('#rPlay').innerHTML = ic(readOn ? 'player-pause' : 'player-play'); $('#rPlay').setAttribute('aria-label', readOn ? 'Pause' : 'Écouter');
  $('#rRep').setAttribute('aria-pressed', readRep); $('#rRep').classList.toggle('gold', readRep);
  $('#rMask').setAttribute('aria-pressed', readMask); $('#rMask').classList.toggle('gold', readMask);
  [['rLoop', readLoop], ['rEcho', readEcho]].forEach(([id, v]) => { const b = $('#' + id); if (b) { b.setAttribute('aria-pressed', v); b.classList.toggle('gold', v); } });
  const np = $('#npInfo'); if (np) np.textContent = readOn ? `${SURAHS[readS - 1].tr}\nverset ${readCur}${readEcho ? ' · à toi de répéter' : ''}` : `${SURAHS[readS - 1].tr}\nversets ${readFrom}–${readTo}`;
}
function readPlay(a, rep = 0) {
  if (a > readTo) { if (readLoop) { a = readFrom; rep = 0; } else { readOn = false; markRead(); return; } }
  if (a < readFrom) a = readFrom;
  readCur = a; readOn = true; markRead();
  $$('#readBox .ra.echoing').forEach(x => x.classList.remove('echoing'));
  const el = $(`#readBox .ra[data-ra="${a}"]`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (S.settings.mushaf) mushafFollow(readS, a);
  const step = () => { readT = null; if (!readOn) return; if (readRep) return readPlay(a, 0); if (rep + 1 < readTimes) return readPlay(a, rep + 1); readPlay(a + 1); };
  const nxt = (readRep || rep + 1 < readTimes) ? aya(readS, a) : (a + 1 <= readTo ? aya(readS, a + 1) : (readLoop ? aya(readS, readFrom) : null));
  play(aya(readS, a), () => {
    if (!readOn) return;
    if (!readEcho) return step();
    if (el) el.classList.add('echoing');
    const d = player.duration > 0 && isFinite(player.duration) ? player.duration * 1000 / (S.settings.readSpeed || 1) : 4000;
    readT = setTimeout(() => { if (el) el.classList.remove('echoing'); step(); }, d + 900);
  }, true, readEcho ? null : nxt);
}
function readStop() { if (!readOn) return; readOn = false; clearTimeout(readT); player.pause(); $$('#readBox .ra.echoing').forEach(x => x.classList.remove('echoing')); markRead(); }
/* Lire : trouver un verset à la voix */
function findAyas(text, n = 3) {
  const gotW = norm(text).split(' ').filter(w => w.length >= 2), G = [...new Set(gotW.map(key).filter(Boolean))]; if (!G.length) return [];
  const pre = [];
  for (const x of AYAS) { const ks = new Set(x.nw.map(key)); let k = 0; for (const g of G) if (ks.has(g)) k++; if (k) pre.push([k, x]); }
  pre.sort((p, q) => q[0] - p[0] || p[1].tk.length - q[1].tk.length);
  const sc = (x, tk) => { const m = lcsMatch(gotW, tk).filter(Boolean).length; return m / gotW.length + 0.3 * Math.min(1, m / tk.length); };
  const out = [];
  for (const [, x] of pre.slice(0, 200)) {
    out.push({ x, sc: sc(x, x.tk) });
    const p = prev(x); if (p && gotW.length > x.tk.length) out.push({ x: p, sc: sc(p, [...p.tk, ...x.tk]) - 0.01 });   // récité à cheval sur 2 versets → on donne le premier
  }
  const seen = new Set();
  return out.sort((p, q) => q.sc - p.sc).filter(r => r.sc > 0.4 && !seen.has(r.x.id) && seen.add(r.x.id)).slice(0, n).map(r => r.x);
}
function readGoTo(s, a) {
  readStop(); S.settings.readS = s; save(); if (S.settings.mushaf) MU.jump = [s, a]; renderRead();
  const el = $(`#readBox .ra[data-ra="${a}"]`);
  if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('found'); setTimeout(() => el.classList.remove('found'), 2500); }
  $$(`#readBox .mw[data-s="${s}"][data-a="${a}"]`).forEach(w => { w.classList.add('found'); setTimeout(() => w.classList.remove('found'), 2500); });
}
let vrec = null;
$('#rVoice').addEventListener('click', () => {
  const btn = $('#rVoice'), out = $('#rFound');
  if (vrec) { vrec.stop(); return; }
  if (!SR) { out.hidden = false; out.innerHTML = 'La recherche vocale ne marche pas sur ce navigateur (essaie Chrome).'; return; }
  readStop(); player.pause();
  vrec = new SR(); vrec.lang = 'ar-SA'; vrec.interimResults = true; vrec.continuous = !/Android/i.test(navigator.userAgent);
  let text = ''; btn.classList.add('rec'); out.hidden = false; out.innerHTML = 'Récite le début du verset…';
  vrec.onresult = ev => { text = cleanTranscript([...ev.results].map(r => r[0].transcript)); out.innerHTML = `<span class="ar">${esc(text)}</span>`; };
  vrec.onerror = ev => { out.innerHTML = ev.error === 'not-allowed' ? 'Micro refusé.' : 'Erreur micro : ' + esc(ev.error); };
  vrec.onend = () => {
    vrec = null; btn.classList.remove('rec');
    if (!text.trim()) { if (out.textContent.startsWith('Récite')) out.innerHTML = 'Je n’ai rien entendu. Réessaie.'; return; }
    const res = findAyas(text);
    if (!res.length) { out.innerHTML = 'Verset non trouvé. Réessaie en récitant un peu plus.'; return; }
    readGoTo(res[0].s, res[0].a);
    out.innerHTML = `<b>${esc(SURAHS[res[0].s - 1].tr)}, verset ${res[0].a}</b>` + (res.length > 1 ? `<div class="rfo">Ou : ${res.slice(1).map(x => `<button class="chip" data-go="${x.s}:${x.a}">${esc(SURAHS[x.s - 1].tr)} ${x.a}</button>`).join('')}</div>` : '') + `<button class="prx" data-fclose aria-label="Fermer">${ic('x')}</button>`;
  };
  try { vrec.start(); } catch (e) { vrec = null; btn.classList.remove('rec'); }
});
$('#rFound').addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { const [s, a] = g.dataset.go.split(':').map(Number); readGoTo(s, a); }
  if (e.target.closest('[data-fclose]')) $('#rFound').hidden = true;
});
$('#readSel').addEventListener('change', e => { readStop(); S.settings.readS = +e.target.value; save(); if (S.settings.mushaf) MU.jump = [S.settings.readS, 0]; renderRead(); $('#view-read').scrollTop = 0; });
$$('[data-rnav]').forEach(b => b.addEventListener('click', () => { const v = Math.min(114, Math.max(1, (S.settings.readS || 1) + +b.dataset.rnav)); readStop(); S.settings.readS = v; save(); if (S.settings.mushaf) MU.jump = [v, 0]; renderRead(); $('#view-read').scrollTop = 0; }));
$('#rPlay').addEventListener('click', () => { if (S.settings.mushaf && !readOn && MU.rows) { const [ps, pa] = mushafStart(); if (ps !== readS) { S.settings.readS = ps; save(); renderRead(); } readFrom = pa; readPlay(pa); return; } if (readOn) readStop(); else readPlay(readCur >= readFrom && readCur <= readTo ? readCur : readFrom); });
$('#rDock').addEventListener('click', e => { const d = e.target.closest('[data-np]'); if (!d) return; clearTimeout(readT); readPlay(Math.max(readFrom, Math.min(readTo, readCur + +d.dataset.np))); });
$('#rExtra').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'rFrom') { readFrom = +t.value; if (readTo < readFrom) readTo = readFrom; }
  if (t.id === 'rTo') { readTo = +t.value; if (readFrom > readTo) readFrom = readTo; }
  if (t.id === 'rTimes') readTimes = +t.value;
  readCur = 0; readStop(); renderRead();
});
$('#rExtra').addEventListener('click', e => {
  if (e.target.closest('#rLoop')) { readLoop = !readLoop; markRead(); }
  if (e.target.closest('#rEcho')) { readEcho = !readEcho; markRead(); }
  const sp = e.target.closest('[data-spd]');
  if (sp) { S.settings.readSpeed = +sp.dataset.spd; save(); player.defaultPlaybackRate = player.playbackRate = S.settings.readSpeed; $$('#rExtra [data-spd]').forEach(b => { const on = b === sp; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
});
$('#rRep').addEventListener('click', () => { readRep = !readRep; markRead(); });
let curView = 'revise', prevView = 'revise';
const rdockSet = full => { const d = $('#rDock'); d.classList.toggle('full', full); $('#rExp').setAttribute('aria-expanded', full); if (!full) { $('#rSheet').hidden = true; $('#rSetBtn').classList.remove('on'); } };
$('#rExp').addEventListener('click', () => rdockSet(!$('#rDock').classList.contains('full')));
// Lire : en descendant, la barre du bas disparaît et une flèche retour apparaît en haut ; revenue en haut, la barre réapparaît
function barsSet(show) { document.body.classList.toggle('notabs', !show || (curView === 'read' && !!S.settings.mushaf)); }   // mode مصحف : plein écran (pas de barre du bas)
{ let lastY = 0; $('#view-read').addEventListener('scroll', e => {
  const y = e.target.scrollTop;
  if (y > lastY + 24 && $('#rDock').classList.contains('full')) rdockSet(false);
  if (y > lastY + 8 && y > 80) barsSet(false); else if (y < 12) barsSet(true);
  const rb = $('#view-read .rbar'); if (y > lastY + 4 && y > 80) rb.classList.add('rhide'); else if (y < lastY - 4 || y < 80) rb.classList.remove('rhide');   // la barre des sourates revient dès qu'on remonte
  lastY = y;
}, { passive: true }); }
function mushafBtn() { const b = $('#topMushaf'); b.setAttribute('aria-pressed', !!S.settings.mushaf); b.classList.toggle('on', !!S.settings.mushaf); }
$('#topMushaf').addEventListener('click', () => { S.settings.mushaf = !S.settings.mushaf; save(); mushafBtn(); barsSet(true); if (S.settings.mushaf) MU.jump = [S.settings.readS || 1, 0]; renderRead(); });
mushafBtn();
$('#topBack').addEventListener('click', () => showView(prevView === 'read' ? 'revise' : prevView));   // en descendant, le lecteur se replie en bulle
$('#rSetBtn').addEventListener('click', () => { const sh = $('#rSheet'); sh.hidden = !sh.hidden; $('#rSetBtn').setAttribute('aria-expanded', !sh.hidden); $('#rSetBtn').classList.toggle('on', !sh.hidden); });
$('#rMask').addEventListener('click', () => { readMask = !readMask; $('#readBox').classList.toggle('masked', readMask); $$('#readBox .ra.shown').forEach(x => x.classList.remove('shown')); markRead(); });
$('#readBox').addEventListener('click', e => {
  const mw = e.target.closest('.mw');
  const el = e.target.closest('.ra');
  if (el && readMask && !el.classList.contains('shown')) { el.classList.add('shown'); return; }
  if (mw) { wordPop(mw); return; }
  if (!el) return;
  clearTimeout(readT); readPlay(+el.dataset.ra);
});

/* ---------- Sauvegarde ---------- */
function exportData() {
  S.lastBackup = today(); save();
  const blob = new Blob([JSON.stringify({ app: 'muraja-a', v: VERSION, date: new Date().toISOString(), data: S })], { type: 'application/json' });
  const name = `murajaa-sauvegarde-${today()}.json`, file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Sauvegarde Muraja\'a' }).catch(() => {}); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importData(f) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const j = JSON.parse(r.result); if (j.app !== 'muraja-a' || !j.data) throw 0;
      if (!confirm('Remplacer ta progression actuelle par cette sauvegarde ?')) return;
      applyData(j.data); renderSettings(); toast('Sauvegarde importée');
    } catch (e) { toast('Fichier de sauvegarde invalide'); }
  };
  r.readAsText(f);
}

/* ---------- Écran d'ouverture : duaa + hadith du jour ---------- */
const DUAS = [[20, 25, 28], [3, 8, 8], [2, 201, 201], [14, 40, 41], [7, 23, 23], [23, 118, 118], [2, 286, 286], [25, 74, 74]];
let HADITHS = [];
const dayNum = () => { const d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5) + d.getFullYear() * 366; };
async function showOpening() {
  // une seule fois par jour : à la première ouverture de la journée
  if (!S.settings.opening || S.lastOpening === today()) return;
  try { if (!HADITHS.length) HADITHS = await (await fetch('data/hadiths.json')).json(); } catch (e) {}
  const dn = dayNum(), [ds, da, db] = DUAS[dn % DUAS.length], ay = [];
  for (let a = da; a <= db; a++) ay.push(aya(ds, a));
  const h = HADITHS.length ? HADITHS[dn % HADITHS.length] : null;
  const ov = document.createElement('div'); ov.className = 'opening';
  ov.innerHTML = `<div class="op-in">
    <img src="icons/logo-mark.svg" alt="" width="54" height="61">
    <div class="op-basm">${BASMALA}</div>
    <section><h3>Duaa du jour</h3><div class="ar">${ay.map(x => tjText(x.ar) + ` <span class="anum">﴿${arNum(x.a)}﴾</span>`).join(' ')}</div>
      <p class="fr">${ay.map(x => esc(x.fr)).join(' ')}</p><small>${esc(surahName(ds))} · ${ds}:${da}${db > da ? '–' + db : ''} <button class="play" data-opplay aria-label="Écouter la duaa">${ic('volume')}</button></small></section>
    ${h ? `<section><h3>Hadith du jour</h3><p class="hd">${esc(h.t)}</p><small>${h.src}, n° ${h.n}${h.g ? ' · ' + h.g : ''}${h.tr ? ' · traduction de l’appli' : ''}</small></section>` : ''}
    <button class="btn gold" data-opgo>Bismillah, on commence</button></div>`;
  document.body.appendChild(ov);
  ov.querySelector('[data-opplay]').addEventListener('click', () => playSeq(ay));
  ov.querySelector('[data-opgo]').addEventListener('click', () => { S.lastOpening = today(); save(); player.pause(); ov.classList.add('out'); setTimeout(() => ov.remove(), 300); });
}

/* ---------- Publicité (Google AdSense, activée seulement si ads-config.js est rempli) ---------- */
const adsOn = () => !!(window.ADS && ADS.client && ADS.slot) && navigator.onLine;
function mountAd(id) {
  const box = $('#' + id); if (!box || box.dataset.done || !adsOn()) return;
  box.dataset.done = 1; box.hidden = false;
  if (!window._adsLoaded) {
    window._adsLoaded = 1; const sc = document.createElement('script'); sc.async = true; sc.crossOrigin = 'anonymous';
    sc.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(ADS.client); document.head.appendChild(sc);
  }
  box.innerHTML = `<small>Publicité</small><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(ADS.client)}" data-ad-slot="${esc(ADS.slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
  try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
}

/* ---------- Navigation ---------- */

function showView(v) {
  if (mast && v !== 'revise') stopMast();
  if (chall && v !== 'revise') { clearInterval(chall.timer); chall = null; currentCard = null; }
  if (v !== curView) { prevView = curView; curView = v; }
  barsSet(true);
  $('#topMushaf').hidden = v !== 'read';
  const wasPath = pathView; pathView = v === 'path' && pathOn;
  if (wasPath !== pathView || pathView) { deckHome(pathView); buildPool(); }
  if (wasPath !== pathView) currentCard = null;   // la carte de l'autre écran (Réviser / Parcours) ne doit pas suivre
  $$('.view').forEach(x => x.classList.toggle('active', x.id === 'view-' + v));
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
  if (v === 'surahs') renderSurahs();
  if (v === 'path') { renderPath(); if (pathView && !pathPend && (!currentCard || currentCard.out || !$('#deck .card'))) newCard(); }
  if (v === 'stats') { renderStats(); mountAd('adStats'); }
  if (v === 'settings') { renderSettings(); mountAd('adSet'); }
  if (v === 'read') renderRead();
  if (v === 'revise') { renderHub(); renderModeBar(); if (!hubOn) if (!currentCard || currentCard.out || currentCard.answered || !$('#deck .card')) newCard(); }
}
$$('.tabs button, #topSet').forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));


async function hashPin(pin, id) {
  const s = 'muraja:' + id + ':' + pin;
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch (e) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + h; }
}
async function makeAccount(name, pin, mine) {
  const all = accounts(), id = Date.now().toString(36);
  all.push({ id, name, key: all.some(a => a.key === 'coranRevision_v1') || all.some(a => a.id !== 'embed') ? 'coranRevision_v1_' + id : 'coranRevision_v1', pin: await hashPin(pin, id), cl: clFor(name, pin), mine });
  localStorage.setItem(ACC_KEY, JSON.stringify(all)); localStorage.setItem(SES_KEY, id); location.reload();
}
function showAuth(mode, sel) {
  const accs = accounts().filter(a => a.id !== 'embed'); mode = mode || (accs.length ? 'pick' : 'new');
  let box = $('#auth'); if (!box) { box = document.createElement('div'); box.id = 'auth'; document.body.appendChild(box); }
  const pinField = `<label>Code rapide (4 chiffres)<input id="auPin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off"></label>`;
  let inner;
  if (mode === 'new') inner = `<p>${accs.length ? 'Nouveau compte' : 'Crée ton compte pour commencer'}</p>
    <label>Prénom<input id="auName" maxlength="20" autocomplete="off"></label>${pinField}<div class="auerr" id="auErr"></div>
    <button class="btn gold" data-aucreate>Créer mon compte</button>${accs.length ? `<button class="btn light" data-aupick>Retour</button>` : ''}`;
  else if (mode === 'login') { const a = accs.find(x => x.id === sel); inner = `<p>Bonjour ${esc(a ? a.name : '')}</p>${pinField}<div class="auerr" id="auErr"></div>
    <button class="btn gold" data-aulogin="${esc(sel)}">Se connecter</button><button class="btn light" data-aupick>Retour</button>`; }
  else if (mode === 'found') inner = `<p>Un compte « ${esc(sel.name)} » avec ce code existe déjà en ligne : ${sel.n} carte${sel.n > 1 ? 's' : ''} faite${sel.n > 1 ? 's' : ''}, ${sel.sel} sourate${sel.sel > 1 ? 's' : ''}. C’est toi ?</p>
    <button class="btn gold" data-aumine>Oui, je le reprends</button><button class="btn light" data-aunot>Non, choisir un autre code</button>`;
  else inner = `<p>Qui es-tu ?</p><div class="aulist">${accs.map(a => `<button class="btn light" data-auacc="${esc(a.id)}">${esc(a.name)}</button>`).join('')}</div><button class="btn gold" data-aunew>Nouveau compte</button>`;
  box.innerHTML = `<div class="authcard"><h1>Muraja'a <small>مراجعة</small></h1>${inner}</div>`;
  const f = $('#auName') || $('#auPin'); if (f) setTimeout(() => f.focus(), 100);
  box.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    const err = m => { $('#auErr').textContent = m; };
    if (b.hasAttribute('data-aupick')) return showAuth('pick');
    if (b.hasAttribute('data-aunew')) return showAuth('new');
    if (b.dataset.auacc) return showAuth('login', b.dataset.auacc);
    if (b.hasAttribute('data-aucreate')) {
      const name = $('#auName').value.trim(), pin = $('#auPin').value.trim();
      if (!name) return err('Écris ton prénom.');
      if (!/^\d{4}$/.test(pin)) return err('Le code doit faire 4 chiffres.');
      if (accs.some(a => a.name.toLowerCase() === name.toLowerCase())) return err('Ce prénom existe déjà.');
      b.disabled = true; b.textContent = 'Vérification…';
      const ex = await fbProbe(clFor(name, pin));
      if (ex) return showAuth('found', { name, pin, ...ex });
      return makeAccount(name, pin, 0);
    }
    if (b.hasAttribute('data-aumine')) return makeAccount(sel.name, sel.pin, 1);
    if (b.hasAttribute('data-aunot')) { showAuth('new'); $('#auName').value = sel.name; $('#auErr').textContent = 'Choisis un autre code.'; return; }
    if (b.dataset.aulogin) {
      const a = accs.find(x => x.id === b.dataset.aulogin), pin = $('#auPin').value.trim();
      if (!a || await hashPin(pin, a.id) !== a.pin) { $('#auPin').value = ''; return err('Code incorrect.'); }
      if (!a.cl && a.cl !== '') { const all = accounts(); all.find(x => x.id === a.id).cl = clFor(a.name, pin); localStorage.setItem(ACC_KEY, JSON.stringify(all)); }
      localStorage.setItem(SES_KEY, a.id); location.reload();
    }
  };
  box.onkeydown = e => { if (e.key === 'Enter') { const b = box.querySelector('[data-aucreate],[data-aulogin]'); if (b) b.click(); } };
}

/* ---------- Démarrage ---------- */
// barre du bas toujours visible : on recale la page (après rechargement / rotation / barre d'adresse)
const fixScroll = () => { scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; };
['load', 'pageshow', 'resize', 'orientationchange'].forEach(ev => addEventListener(ev, fixScroll));
if (window.visualViewport) visualViewport.addEventListener('resize', fixScroll);

// version déjà à jour ? sinon on recharge UNE fois, avant d'afficher le moindre exercice
async function staleVersion() {
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 2000);
    const j = await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store', signal: ctl.signal })).json();
    if (j.version && j.version !== VERSION && sessionStorage.getItem('muraja_upd') !== j.version) {
      sessionStorage.setItem('muraja_upd', j.version);
      try { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch (e) {}
      location.reload(); return true;
    }
  } catch (e) {}
  return false;
}
(async () => {
  if (await staleVersion()) return;
  if (!ME) { $('#loading')?.remove(); showAuth(); return; }
  try { await loadData(); } catch (e) { $('#loading').textContent = 'Erreur de chargement des données.'; return; }
  buildPool();
  $('#loading').remove();
  renderModeBar();
  if (JEUX) showView('revise'); else { if (S.selected.length) newCard(); else showView('surahs'); showOpening(); }
  setTimeout(() => {
    if (streak() > 0 && !S.days[today()] && new Date().getHours() >= 17) toast(`Ta série de ${streak()} jour${streak() > 1 ? 's' : ''} est en jeu : fais quelques cartes !`);
    else if (S.total.n > 50 && (!S.lastBackup || (Date.now() - new Date(S.lastBackup)) > 14 * 864e5)) toast('Pense à sauvegarder ta progression (Réglages → Sauvegarde)');
  }, 3500);
  fbSyncNow();
  if ('serviceWorker' in navigator) {
    const hadCtrl = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
  }
})();
