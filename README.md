# 🎁 Calendrier de l'Avent

Un site statique (HTML/CSS/JS, sans installation) à héberger sur GitHub Pages.

## 1. Personnaliser

Tout se passe dans **`js/content.js`** :

- `CONFIG.prenom` : son prénom ou surnom (affiché à l'accueil et sur les lettres)
- `CONFIG.annee` : l'année du calendrier
- `JOURS` : les 24 cases. Pour chaque case, choisis un `type` :

| type         | champs                                   |
|--------------|------------------------------------------|
| `compliment` | `texte`                                  |
| `lettre`     | `titre`, `texte`, `signature` (optionnel) |
| `bon`        | `titre`, `details`, `validite`           |
| `audio`      | `titre`, `fichier`, `description`        |
| `photo`      | `photo`, `legende` (petit mot manuscrit) |

Options pour toutes les cases :
- `photo: "images/nous.jpg"` : affiche une photo façon polaroid
- `melodie: "silent"` : choisit la boîte à musique de l'ouverture (`jingle`, `wish`, `deck`, `noel`, `hark`, `carol`, `silent`, `joy`)
- `musique: "audio/notre-chanson.mp3"` : remplace la boîte à musique par ton propre fichier

## 2. Ajouter tes messages vocaux

Enregistre-toi avec ton téléphone (dictaphone), exporte en **.mp3** ou **.m4a**, puis mets
les fichiers dans le dossier `audio/` avec le nom indiqué dans `content.js`
(ex : `audio/jour-03.mp3`). ⚠️ Sur GitHub, les majuscules et les minuscules comptent dans les noms de fichiers.

Les photos vont dans `images/`.

## 3. Tester avant de lui envoyer

Ouvre un terminal dans ce dossier et lance :

```bash
python3 -m http.server 8000
```

Puis va sur :
- http://localhost:8000/?tout pour débloquer toutes les cases
- http://localhost:8000/?date=2026-12-10 pour simuler le 10 décembre

En mode test, les cases ouvertes ne sont pas comptées : le vrai calendrier reste intact.

## 4. Mettre en ligne sur GitHub Pages

1. Crée un dépôt sur GitHub (avec un nom discret, par exemple `decembre`).
2. Envoie tous les fichiers de ce dossier dans le dépôt (bouton **Add file → Upload files**, ou `git push`).
3. Va dans **Settings → Pages**, puis choisis **Source : Deploy from a branch**, **Branch : `main` / `(root)`** et clique sur **Save**.
4. Une à deux minutes plus tard, le site est disponible à l'adresse `https://<ton-pseudo>.github.io/decembre/`.

Chaque case s'ouvre automatiquement le jour J, à minuit, à l'heure de son téléphone.
Sa progression (cases ouvertes, bons utilisés) est enregistrée dans son navigateur.

## 5. L'installer sur son téléphone comme une app

- **iPhone (Safari)** : ouvre le lien, touche **Partager** puis **Sur l'écran d'accueil**.
- **Android (Chrome)** : ouvre le lien, touche le menu **⋮** puis **Ajouter à l'écran d'accueil** (ou **Installer l'application**).

L'icône « Calendrier » apparaît alors sur son écran d'accueil et le site s'ouvre en plein écran, comme une vraie app.
Sur iPhone, le mode silencieux coupe les musiques : il faut le désactiver pour les entendre.
