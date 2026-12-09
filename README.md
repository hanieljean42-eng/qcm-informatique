# Exercice 2 — QCM interactif en informatique

Projet JavaScript — Licence 2 MIAGE — Institut Universitaire d'Abidjan

Application Web de révision par questionnaires à choix multiples.
L'étudiant choisit un thème puis répond à 10 questions tirées au hasard
parmi une banque de 16 questions par thème et consulte ensuite son score
avec un corrigé expliqué.

Les deux thèmes sont algorithmique et réseaux informatiques.


COMMENT LANCER LE PROJET

Le fichier questions.json est chargé avec fetch() qui ne fonctionne pas en
double-cliquant sur index.html. Il faut un serveur HTTP local au choix :

Avec Python :

    python -m http.server 8000

puis ouvrir http://localhost:8000 dans le navigateur

Avec Node.js :

    npx serve .

Avec VS Code :

installer l'extension Live Server puis clic droit sur index.html
et choisir Open with Live Server


FONCTIONNALITÉS

- Choix du thème puis bouton commencer désactivé tant qu'aucun thème n'est choisi
- Tirage de 10 questions au hasard sans doublon avec le mélange de fisher yates
- Une question à la fois avec 4 propositions en boutons radio
- Boutons précédent et suivant avec réponses conservées et recochées
- Progression affichée sous la forme question x sur 10 avec le nombre de réponses données
- Message indiquant le nombre de questions sans réponse avant de terminer
- Possibilité de revenir au qcm ou de confirmer la remise
- Score d'un point par bonne réponse et zéro sinon
- Corrigé avec la réponse donnée la bonne réponse et une explication
- Recommencer le même thème avec un nouveau tirage ou choisir un autre thème
- Message d'erreur si le fichier questions.json ne peut pas être chargé
- Interface moderne avec animations fluides et anneau de score animé
- Barre de progression animée et message d'appréciation selon le score


SCÉNARIO DE DÉMONSTRATION

1. Choisir un thème et cliquer sur commencer
2. Répondre à quelques questions et avancer avec suivant
3. Revenir en arrière avec précédent et modifier une réponse
4. Laisser au moins une question sans réponse et cliquer sur terminer la tentative
5. Constater le message qui indique le nombre de questions sans réponse
6. Confirmer la remise et vérifier le score dans le corrigé


FICHIERS

- index.html : les 3 écrans la boîte de dialogue et toute la logique javascript
- style.css : la présentation
- questions.json : les questions avec id theme enonce propositions bonneReponse explication


NOTE SUR LA STRUCTURE

Le javascript est intégré directement dans la page html car les
messageries bloquent les fichiers js envoyés en pièce jointe pour des
raisons de sécurité. Cette intégration ne change rien au fonctionnement
de l'application.


AJOUTER DES QUESTIONS

Il suffit de modifier questions.json en ajoutant un objet question avec un
id unique le theme l'enonce les 4 propositions l'indice de la bonne réponse
et l'explication. Pour un nouveau thème il faut aussi ajouter son nom dans
l'objet themes et la carte correspondante apparaîtra automatiquement.
