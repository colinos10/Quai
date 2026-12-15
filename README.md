# Quai — l'app transports légère pour l'Île-de-France

Prochains passages en temps réel, infos trafic et arrêts favoris. Zéro librairie, ~20 Ko au total : ça tourne sur les vieux téléphones Android et iPhone.

## Fonctions
- **Favoris** avec passages en direct, alerte si ta ligne est perturbée, noms perso (Maison, Boulot), ordre libre
- **Trajet A → B** en texte (départ depuis ta position possible)
- **Chercher** une station ou les **stations près de moi**
- **Station** : prochains passages par ligne, terminus modifié, premier/dernier passage, tous les horaires du jour, ascenseurs et escalators
- **Trafic** : état de toutes les lignes, gravité, tronçon, période, cause, travaux à venir
- **Hors connexion** : chaque jour, les horaires prévus de tes stations favorites sont téléchargés (1 requête par station) ; sans réseau, les minutes restent affichées (« horaires prévus »), l'app, la position dans le train, les plans ouverts et les derniers trajets restent disponibles
- **Minutes en direct** sans requête, **alerte dernier métro** le soir
- **Favori selon l'heure** (Boulot le matin, Maison le soir), **partage** d'un trajet
- **Sauvegarde** des favoris et trajets par code, **taille du texte** réglable
- **Pars dans X min** selon ton temps de marche, **retards**, **trains supprimés** et **numéro de voie**
- **Arrêts desservis** par un train (touche un départ), **suivi de trajet** avec vibration avant de descendre
- **Mode Ordre** : glisser-déposer des favoris et bouton 👁 pour **masquer** un favori sans le supprimer (0 requête tant qu'il est masqué) ; (la ligne suit le doigt, emplacement visible, défilement automatique)
- **Appui long** sur un favori ou un trajet enregistré pour le modifier ; **plusieurs sens** par favori
- **Horloge recalée** sur l'heure du serveur, départ (RER/trains) ou arrivée (métro/bus/tram) comme sur les écrans
- **Position dans le train** (voiture conseillée pour la sortie ou la correspondance) d'après les données RATP « Positionnement dans la rame » (Licence Ouverte 2.0), fichier `rame.json`
- **Éviter une ligne** et **trajet bis** quand une ligne favorite est perturbée, **recherche vocale**, **mode quai** plein écran
- **Correspondances sur le plan**, **mode ultra-éco** (automatique sous 20 % de batterie)
- **Cartes** (Leaflet + fonds © OpenStreetMap © CARTO, chargés seulement à l'ouverture) : trajet, stations près de moi, tracé d'une ligne
- **Annonces vocales** (bouton 🔊, suivi vocal minute par minute, annonces pendant le suivi de trajet) : passent dans les écouteurs
- **Plan de chaque ligne** généré depuis les données IDFM (toujours à jour), stations fermées barrées, accès aux horaires d'une station en un tap
- **Noir pur** pour écrans OLED, raccourci **Mon trajet** (appui long sur l'icône) et liens directs vers un favori

## Économie de quota et de batterie
- Réponses gardées en cache (départs 30 s, trafic 2 min, recherche 7 jours, premier/dernier passage jusqu'à 4 h)
- Une seule requête par station pour tous ses favoris ; les infos trafic des favoris viennent de la même requête
- Réponses allégées avant stockage ; GPS en basse précision, position réutilisée 5 min
- Aucun rafraîchissement en arrière-plan ; auto-actualisation optionnelle, mise en pause après 10 min sans toucher l'écran
- Compteur de requêtes du jour dans Réglages

## 0. Deux sources de données (au choix dans Réglages)
- **API communautaire RATP** (sans clé, en secours) : https://github.com/pgrimaud/horaires-ratp-api — Métro, RER, Tram, Bus, Noctilien. Plus mise à jour depuis 2021, et les horaires des RER C, D et E n'y marchent pas. Réservée à un usage perso, pas commercial.
- **PRIM Île-de-France Mobilités** (par défaut, clé gratuite) : la source officielle, plus fiable. Voir étape 1.

## 1. Avoir une clé API PRIM (gratuit, si tu choisis PRIM)
1. Crée un compte sur https://prim.iledefrance-mobilites.fr
2. Abonne-toi à ces deux API :
   - **Calculateur Île-de-France Mobilités – Accès générique (Navitia)** → recherche d'arrêts + prochains passages
   (cette seule API suffit : elle donne aussi les infos trafic)
   - **Prochains passages (plateforme Île-de-France Mobilités) – requête unitaire** → minutes en vrai temps réel, comme les écrans en station (recommandé ; sinon Quai utilise les horaires du calculateur)
3. Va dans ton compte → « Mon jeton d'API » et copie la clé.

Quota gratuit : environ 1 000 requêtes par jour. L'actualisation auto (1 par minute) est désactivée par défaut pour l'économiser.

## 2. Mettre l'app en ligne (GitHub Pages, gratuit)
1. Crée un dépôt GitHub, par exemple `quai`.
2. Envoie-y `index.html`, `manifest.webmanifest`, `sw.js` et les icônes (`icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`).
3. Settings → Pages → Source : branche `main`, dossier `/ (root)`.
4. Ouvre `https://<ton-pseudo>.github.io/quai/` sur le téléphone.
5. Menu du navigateur → « Ajouter à l'écran d'accueil ».

Au premier lancement, l'app ouvre Réglages : colle ta clé et touche Enregistrer.

## 3. Si les horaires ne chargent pas (« Réseau indisponible »)
Certains navigateurs bloquent les appels directs à l'API (CORS). Dans ce cas :
1. Crée un Worker sur https://dash.cloudflare.com (Workers & Pages → Create → Hello World).
2. Remplace le code par celui de `proxy-worker.js` et déploie.
3. Dans Quai → Réglages → Adresse de l'API, mets `https://<ton-worker>.workers.dev`.

## Fichiers
| Fichier | Rôle |
|---|---|
| index.html | Toute l'app (HTML + CSS + JS) |
| manifest.webmanifest | Permet l'installation sur l'écran d'accueil |
| sw.js | Garde l'interface en cache (pas les horaires) |
| icon.svg | Icône |
| rame.json | Position dans le train (RATP / IDFM, Licence Ouverte 2.0) |
| proxy-worker.js | Relais optionnel, à mettre sur Cloudflare |

Données : Île-de-France Mobilités (PRIM). Quai n'est pas une app officielle de la RATP ni d'IDFM.

### Nouveautés
- **Trajet sans escaliers** : case à cocher dans Trajet (itinéraires accessibles : ascenseurs, plain-pied).
- **Comparaison à pied** : si marcher est plus rapide ou presque, Quai l'indique.
- **Partager mes favoris** : un lien à envoyer ; en l'ouvrant, on choisit d'ajouter ou de remplacer (la clé API n'est jamais incluse).
- **Guide de démarrage** au premier lancement (revoir dans Réglages).
- **Couleur au choix** : 6 couleurs dans Réglages → Affichage.
- **Trains en direct** : depuis le plan d'une ligne, une carte montre chaque rame qui avance. Les positions sont estimées d'après les horaires temps réel, car les métros n'envoient pas de GPS public. Ça coûte 1 requête par sens toutes les 5 min, partagée entre le plan et la carte, et 0 pour l'animation. En mode éco, rien n'est chargé sans ton accord.
- **Mes lignes en direct** : depuis les Favoris, une carte avec les rames de toutes tes lignes favorites (4 max).
- **Travaux à venir** sur tes lignes (8 prochains jours), affichés dans les Favoris. Les infos trafic sont gardées 12 h.
- **Service terminé** : quand le dernier est passé, un favori affiche l'heure du premier, avec un bouton « Rentrer en bus de nuit ».
- **Vélib' proches** (onglet Chercher) : vélos mécaniques, électriques et places libres. Open data Paris, sans quota PRIM.
- **Retour du boulot** (Réglages) : à partir de l'heure choisie, Quai s'ouvre directement sur ton trajet.
- **Partager mon arrivée** pendant le suivi d'un trajet.
- **English** : Réglages → Affichage → Langue. La traduction (en.js) n'est chargée que si l'anglais est choisi.
- **Affluence habituelle** sur l'écran d'une station : heures chargées d'après les validations (open data IDFM, gardé 30 jours, sans quota PRIM).
- **Notifications** pendant un suivi (🔊 ou « Suivre ce trajet ») : vibration et notification quand le train approche ou quand descendre, même écran éteint, sans serveur.
- **Fonctionnalités** (Réglages) : chaque option s'active ou se désactive ; désactivée, elle est masquée et ne fait plus aucune requête.
- L'affluence vient de **crowd.json**, recalculé le 3 de chaque mois par une tâche GitHub (.github/workflows/crowd.yml) depuis l'open data IDFM.
- **Arriver avant…** dans Trajet : l'heure de départ pour arriver à l'heure.
- **Ascenseurs en panne** dans tes stations favorites (1 requête par station et par jour).
- **Vélib' dans les trajets** et **météo du trajet** (Open-Meteo, sans quota PRIM).
- **Mouvement social signalé la veille** sur tes lignes.
- **Suggestions de favoris**, calculées sur le téléphone à partir des stations que tu consultes souvent.
- **Météo à l'accueil** : bande en haut des Favoris (maintenant + 13 heures qui défilent, rappel parapluie), position GPS ou lieu choisi.

### Sécurité
- La clé API reste sur le téléphone (localStorage). Elle n'est envoyée qu'à l'adresse de l'API, en HTTPS obligatoire, et n'est jamais incluse dans les liens de partage ni dans les sauvegardes.
- Une politique de sécurité (CSP) limite les scripts autorisés. La bibliothèque de cartes est vérifiée par empreinte (SRI).
- Toutes les données externes (API, liens de partage, sauvegardes) sont échappées ou validées champ par champ avant affichage.
- Position : seulement arrondie (~1 km pour la météo, ~100 m pour Vélib') quand elle est envoyée à un service tiers.
- **Signalements des voyageurs** (« Waze du métro ») : Firebase Firestore, projet quai-signalements, règles dans firestore.rules.
- **Trajet partagé en direct** : pendant le suivi, un lien secret permet à un proche de voir où tu en es et ton heure d'arrivée (Firebase, collection shares).
- **Signalements sur les cartes** (plan des lignes et carte en direct), **trajet le moins bondé**, **merci des voyageurs**, **mes stats du mois**.
