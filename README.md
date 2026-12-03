# Exercice 2 — QCM interactif en informatique

Projet JavaScript — Licence 2 MIAGE — Institut Universitaire d'Abidjan

Application Web de révision par questionnaires à choix multiples.
L'étudiant choisit un thème, répond à **10 questions tirées au hasard**
parmi une banque de 16 questions par thème, puis consulte son score et
un corrigé expliqué.

## Thèmes disponibles

- **Algorithmique** (16 questions)
- **Réseaux informatiques** (16 questions)

## Comment lancer le projet

Le fichier `questions.json` est chargé avec `fetch()`, qui **ne fonctionne
pas** en double-cliquant sur `index.html` (protocole `file://` bloqué par
les navigateurs). Il faut un **serveur HTTP local** :

### Option A — Python

```bash
cd exercice2-qcm-informatique
python -m http.server 8000
```

Puis ouvrir <http://localhost:8000>

### Option B — Node.js

```bash
cd exercice2-qcm-informatique
npx serve .
```

### Option C — VS Code

Extension **Live Server** → clic droit sur `index.html` → *Open with Live Server*.

## Fonctionnalités

| Fonctionnalité | Détail |
| --- | --- |
| Choix du thème | sélection d'une carte, puis bouton **Commencer** (désactivé tant qu'aucun thème n'est choisi) |
| Tirage | 10 questions au hasard **sans doublon** (mélange de Fisher-Yates) |
| Réponses | une question à la fois, 4 propositions en boutons radio, une seule bonne réponse |
| Navigation | boutons **Précédent** / **Suivant** ; les réponses sont conservées (recochées automatiquement) |
| Progression | « Question X sur 10 — N réponses données » + barre de progression |
| Fin de tentative | si des questions sont sans réponse : message indiquant leur nombre, choix **Revenir au QCM** ou **Confirmer la remise** |
| Score et corrigé | 1 point par bonne réponse ; pour chaque question : réponse donnée, bonne réponse, explication |
| Recommencer | même thème avec **nouveau tirage**, ou retour au choix des thèmes ; réponses et score réinitialisés |
| Message d'erreur | affiché si `questions.json` ne peut pas être chargé |
| **Extension** historique | tentatives enregistrées dans `localStorage` (date, thème, score), visibles même après fermeture du navigateur, avec bouton d'effacement |

## Scénario de démonstration (celui du sujet)

1. Choisir un thème et cliquer **Commencer**.
2. Répondre à quelques questions, avancer avec **Suivant**.
3. **Revenir en arrière avec Précédent et modifier une réponse** :
   l'ancienne réponse est recochée, on peut en choisir une autre.
4. Laisser au moins une question sans réponse, aller à la dernière
   question et cliquer **Terminer la tentative** : le message indique
   le nombre de questions sans réponse.
5. **Confirmer la remise** : vérifier dans le corrigé que la question
   sans réponse vaut zéro et que le score est correct.
6. Recharger la page : l'historique des tentatives est toujours là.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | les 3 écrans (thèmes, QCM, résultat) + la boîte de dialogue |
| `style.css` | présentation des écrans, propositions, corrigé, responsive |
| `app.js` | logique : fetch, tirage, navigation, score, corrigé, localStorage |
| `questions.json` | banque de questions : `id`, `theme`, `enonce`, `propositions` (4), `bonneReponse` (indice 0-3), `explication` |

## Ajouter des questions

Modifier uniquement `questions.json` : ajouter un objet question avec un
`id` unique, le `theme` (`algorithmique` ou `reseaux`), l'`enonce`, les 4
`propositions`, l'indice de la `bonneReponse` (0 = première proposition)
et l'`explication`. Pour un nouveau thème, ajouter aussi son nom dans
l'objet `themes` : la carte correspondante apparaîtra automatiquement.
