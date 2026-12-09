/* =====================================================================
   ✏️  C'EST ICI QUE TU PERSONNALISES TOUT LE CALENDRIER
   =====================================================================

   Types de cases possibles :
   - "compliment" → texte
   - "lettre"     → titre, texte (saute une ligne vide pour un nouveau paragraphe)
   - "bon"        → titre, details, validite
   - "audio"      → titre, fichier (ex: "audio/jour-03.mp3"), description
   - "photo"      → photo (ex: "images/jour-11.jpg"), legende (petit mot manuscrit sous la photo)

   Options pour toutes les cases :
   - photo   : "images/nous.jpg"  (une photo affichée façon polaroid)
   - melodie : "jingle" | "wish" | "deck" | "noel" | "hark" | "carol" | "silent" | "joy"
               (la boîte à musique jouée à l'ouverture — sinon choisie automatiquement)
   - musique : "audio/ma-chanson.mp3"  (remplace la boîte à musique par ton propre fichier)

   Astuce test : ouvre le site avec  ?tout  à la fin de l'adresse pour tout débloquer,
   ou  ?date=2026-12-10  pour simuler une date.
   ===================================================================== */

const CONFIG = {
  annee: 2026,
  prenom: "Mathieu",            // ← son prénom ou son petit surnom
  signature: "Je t'aime ♥",     // ← signature par défaut des lettres
  intro: "24 jours, 24 petites surprises : des mots doux, des promesses, des lettres… et ma voix. Une case par jour, pas de triche !",
};

const JOURS = [
  {
    jour: 1, type: "lettre", melodie: "jingle",
    titre: "Bienvenue dans ton calendrier",
    texte: `Mon amour,

Pendant vingt-quatre jours, une petite surprise t'attend ici chaque matin. Des mots doux, des promesses, des bons à utiliser sans modération, et même ma voix pour certains jours.

J'ai préparé chaque case en pensant à toi, à nous, et à tout ce que tu m'apportes sans même t'en rendre compte.

Alors ouvre-les une par une, sans tricher (je le saurai…), et profite de chaque instant.`,
  },
  {
    jour: 2, type: "bon",
    titre: "Un petit-déjeuner au lit (dès que on peut se voir)",
    details: "Croissants, jus d'orange pressé et câlins compris. Tu choisis le jour, je m'occupe de tout le reste.",
    validite: "Un matin de ton choix",
  },
  {
    jour: 3, type: "audio",
    titre: "Bonjour mon cœur",
    fichier: "audio/jour-03.mp3",
    description: "Un petit message pour bien commencer la journée.",
  },
  {
    jour: 4, type: "compliment",
    texte: "Ton sourire a un pouvoir étrange : il transforme mes journées grises en journées dorées.",
  },
  {
    jour: 5, type: "bon",
    titre: "Un massage de 20 minutes",
    details: "Bougies, huile chaude et musique douce. Les soupirs de bonheur sont autorisés sans limite.",
    validite: "Quand tu veux !",
  },
  {
    jour: 6, type: "compliment",
    texte: "Tu es la personne la plus drôle que je connaisse. Même tes blagues nulles me font rire. Surtout elles, en fait.",
  },
  {
    jour: 7, type: "lettre",
    titre: "Ce que j'aime chez toi",
    texte: `J'aime ta façon de rire avant même d'avoir fini ta phrase et le fait que tes petites pommettes remontent, comme si ton bonheur se lisait sur ton visage.

J'aime ta voix le matin, quand tu n'es pas encore tout à fait réveillé.

J'aime que tu te souviennes des petits détails, ceux que personne d'autre ne remarque.

Et j'aime, plus que tout, la personne que je deviens quand je suis avec toi.`,
  },
  {
    jour: 8, type: "bon",
    titre: "Soirée film : c'est toi qui choisis",
    details: "Sans négocier, sans soupirer, sans regarder mon téléphone. Plaid, popcorn et chocolat chaud inclus.",
    validite: "Valable pour une soirée",
  },
  {
    jour: 9, type: "compliment",
    texte: "J'adore la façon dont tu me regardes quand tu crois que je ne te vois pas.",
  },
  {
    jour: 10, type: "audio",
    titre: "Pourquoi je t'aime",
    fichier: "audio/jour-10.mp3",
    description: "Écoute jusqu'au bout…",
  },
  {
    jour: 11, type: "photo",
    photo: "images/jour-11.jpg",
    legende: "Toi et moi ♥",
  },
  {
    jour: 12, type: "lettre",
    titre: "Notre premier souvenir",
    texte: `Tu te souviens de ce jour-là ?

Moi je m'en souviens de tout : de ce que tu portais, de ce que tu as dit, et de ce petit nœud dans mon ventre quand tu m'as souri pour la première fois.

Je ne savais pas encore que ce serait le début de tout. Mais une partie de moi, je crois, l'avait déjà deviné.`,
  },
  {
    jour: 13, type: "audio",
    titre: "5 questions sur nous",
    fichier: "audio/jour-13.mp3",
    description: "Écoute bien mes questions… Réponds-moi après, je veux tout savoir.",
  },
  {
    jour: 14, type: "bon",
    titre: "Je fais la vaisselle à ta place",
    details: "Toute la vaisselle. Même la poêle qui colle. Même la casserole qui trempe depuis deux jours.",
    validite: "Pendant trois soirs",
  },
  {
    jour: 15, type: "compliment",
    texte: "Dans tes bras, j'ai trouvé l'endroit le plus confortable de l'univers.",
  },
  {
    jour: 16, type: "lettre",
    titre: "Une promesse",
    texte: `Je te promets d'être là. Les jours faciles et les jours compliqués.

Je te promets de continuer à rire de tes blagues, de te réchauffer les pieds en hiver et de te laisser la dernière part (parfois).

Et je te promets de ne jamais arrêter de te dire à quel point tu comptes pour moi.`,
  },
  {
    jour: 17, type: "audio",
    titre: "Un souvenir",
    fichier: "audio/jour-17.mp3",
    description: "Le jour où tout a commencé.",
  },
  {
    jour: 18, type: "photo",
    photo: "images/jour-18.jpg",
    legende: "Mon souvenir préféré",
  },
  {
    jour: 19, type: "bon",
    titre: "Un dîner fait maison",
    details: "Ton plat préféré, cuisiné avec amour (et peut-être un tout petit peu de chaos). Dessert compris.",
    validite: "Sur simple demande",
  },
  {
    jour: 20, type: "audio",
    titre: "Une histoire pour t'endormir",
    fichier: "audio/jour-20.mp3",
    description: "À écouter au lit, lumière éteinte.",
  },
  {
    jour: 21, type: "compliment",
    texte: "Tu es beau. Vraiment. Le matin, le soir, en pyjama, les cheveux en bataille… surtout les cheveux en bataille.",
  },
  {
    jour: 22, type: "audio",
    titre: "Mes vœux pour nous",
    fichier: "audio/jour-22.mp3",
    description: "Ce que je nous souhaite pour l'année qui vient.",
  },
  {
    jour: 23, type: "bon",
    titre: "Un joker « j'ai raison »",
    details: "À dégainer pendant n'importe quel débat. Effet immédiat : tu gagnes, fin de la discussion.",
    validite: "Une seule fois — choisis bien !",
  },
  {
    jour: 24, type: "lettre", melodie: "joy",
    titre: "Joyeux Noël",
    texte: `Mon amour,

Voilà, c'est la dernière case. Vingt-quatre jours à penser à toi un peu plus fort que d'habitude — même si, à vrai dire, je pense déjà à toi tout le temps.

Merci d'être toi. Merci pour les rires, la tendresse, la patience, et pour tous ces petits moments qui, mis bout à bout, font une vie que j'aime profondément.

Ce Noël, mon plus beau cadeau, c'est toi.`,
  },
];
