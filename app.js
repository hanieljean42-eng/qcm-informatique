// Nombre de questions tirées au hasard à chaque tentative
const nombreQuestionsTirees = 10;

// Lettres affichées devant les quatre propositions
const lettres = ["A", "B", "C", "D"];

// Données chargées depuis le fichier json
let themes = {};
let banqueQuestions = [];

// Données de la tentative en cours
let themeChoisi = null;
let questionsTentative = [];
let reponses = [];
let indexCourant = 0;

// Raccourcis vers les éléments html de la page
const messageErreur = document.getElementById("message-erreur");
const conteneurCartesThemes = document.getElementById("cartes-themes");
const btnCommencer = document.getElementById("btn-commencer");
const texteProgression = document.getElementById("texte-progression");
const texteQuestion = document.getElementById("texte-question");
const blocPropositions = document.getElementById("propositions");
const btnPrecedent = document.getElementById("btn-precedent");
const btnSuivant = document.getElementById("btn-suivant");
const btnTerminer = document.getElementById("btn-terminer");
const dialogueConfirmation = document.getElementById("dialogue-confirmation");
const texteConfirmation = document.getElementById("texte-confirmation");
const scoreFinal = document.getElementById("score-final");
const blocCorrige = document.getElementById("corrige");

// Charge les questions du fichier json puis crée les cartes des thèmes
fetch("questions.json")
  .then(function (reponse) {
    return reponse.json();
  })
  .then(function (donnees) {
    themes = donnees.themes;
    banqueQuestions = donnees.questions;
    creerCartesThemes();
  })
  .catch(function () {
    messageErreur.hidden = false;
  });

// Affiche un seul écran et cache les deux autres
function afficherEcran(nom) {
  document.getElementById("ecran-themes").hidden = true;
  document.getElementById("ecran-qcm").hidden = true;
  document.getElementById("ecran-resultat").hidden = true;
  document.getElementById("ecran-" + nom).hidden = false;
}

// Crée une carte cliquable pour chaque thème du fichier json
function creerCartesThemes() {
  for (const codeTheme in themes) {
    const carte = document.createElement("button");
    carte.type = "button";
    carte.className = "carte-theme";
    carte.textContent = themes[codeTheme];

    // Clic sur une carte la sélectionne et active le bouton commencer
    carte.addEventListener("click", function () {
      themeChoisi = codeTheme;
      conteneurCartesThemes
        .querySelectorAll(".carte-theme")
        .forEach(function (autreCarte) {
          autreCarte.classList.remove("selectionnee");
        });
      carte.classList.add("selectionnee");
      btnCommencer.disabled = false;
    });

    conteneurCartesThemes.appendChild(carte);
  }
}

// Mélange une copie du tableau avec le tirage de fisher yates
function melanger(tableau) {
  const copie = tableau.slice();
  for (let i = copie.length - 1; i > 0; i--) {
    // La position j est tirée au hasard entre le début et la position i
    const j = Math.floor(Math.random() * (i + 1));
    const temporaire = copie[i];
    copie[i] = copie[j];
    copie[j] = temporaire;
  }
  return copie;
}

// Démarre une tentative avec dix questions tirées au hasard
function commencerTentative() {
  // Garde seulement les questions du thème choisi
  const questionsDuTheme = banqueQuestions.filter(function (question) {
    return question.theme === themeChoisi;
  });

  // Mélange puis prend les dix premières donc sans doublon
  questionsTentative = melanger(questionsDuTheme).slice(0, nombreQuestionsTirees);

  // Réinitialise les réponses et la position avant de commencer
  reponses = new Array(questionsTentative.length).fill(null);
  indexCourant = 0;

  afficherQuestion();
  afficherEcran("qcm");
}

// Affiche la question courante et ses quatre propositions
function afficherQuestion() {
  const question = questionsTentative[indexCourant];
  texteQuestion.textContent = indexCourant + 1 + ". " + question.enonce;

  // Vide les propositions de la question précédente
  blocPropositions.innerHTML = "";

  question.propositions.forEach(function (texteProposition, indice) {
    // Le label contient le radio ce qui rend toute la ligne cliquable
    const label = document.createElement("label");
    label.className = "proposition";

    const input = document.createElement("input");
    input.type = "radio";
    // Même name pour les quatre radios donc un seul choix possible
    input.name = "proposition";
    input.value = indice;

    // Recoche la réponse déjà donnée quand on revient sur la question
    if (reponses[indexCourant] === indice) {
      input.checked = true;
    }

    // Mémorise le choix dès que la proposition est cochée
    input.addEventListener("change", function () {
      reponses[indexCourant] = indice;
      mettreAJourProgression();
    });

    const lettre = document.createElement("span");
    lettre.className = "lettre-proposition";
    lettre.textContent = lettres[indice];

    const texte = document.createElement("span");
    texte.textContent = texteProposition;

    label.appendChild(input);
    label.appendChild(lettre);
    label.appendChild(texte);
    blocPropositions.appendChild(label);
  });

  mettreAJourProgression();
  mettreAJourNavigation();
}

// Affiche le numéro de la question et le nombre de réponses données
function mettreAJourProgression() {
  const nombreReponses = reponses.filter(function (reponse) {
    return reponse !== null;
  }).length;

  texteProgression.textContent =
    "Question " + (indexCourant + 1) + " sur " + questionsTentative.length +
    " — " + nombreReponses +
    (nombreReponses > 1 ? " réponses données" : " réponse donnée");
}

// Active ou cache les boutons selon la position dans le qcm
function mettreAJourNavigation() {
  const estDerniere = indexCourant === questionsTentative.length - 1;
  btnPrecedent.disabled = indexCourant === 0;
  btnSuivant.hidden = estDerniere;
  btnTerminer.hidden = !estDerniere;
}

// Passe à la question suivante si elle existe
function questionSuivante() {
  if (indexCourant < questionsTentative.length - 1) {
    indexCourant = indexCourant + 1;
    afficherQuestion();
  }
}

// Revient à la question précédente si elle existe
function questionPrecedente() {
  if (indexCourant > 0) {
    indexCourant = indexCourant - 1;
    afficherQuestion();
  }
}

// Ouvre la confirmation si des questions sont restées sans réponse
function verifierFinTentative() {
  const nombreSansReponse = reponses.filter(function (reponse) {
    return reponse === null;
  }).length;

  if (nombreSansReponse === 0) {
    terminerTentative();
    return;
  }

  // La boîte de dialogue s'ouvre au premier plan
  texteConfirmation.textContent =
    "Il reste " + nombreSansReponse +
    (nombreSansReponse > 1 ? " questions sans réponse" : " question sans réponse") +
    ". Vous pouvez revenir au QCM pour compléter vos réponses ou confirmer la remise.";
  dialogueConfirmation.showModal();
}

// Calcule le score et affiche le résultat avec le corrigé
function terminerTentative() {
  if (dialogueConfirmation.open) {
    dialogueConfirmation.close();
  }

  // Une bonne réponse vaut un point et une mauvaise ou absente zéro
  let score = 0;
  questionsTentative.forEach(function (question, indice) {
    if (reponses[indice] === question.bonneReponse) {
      score = score + 1;
    }
  });

  scoreFinal.textContent = score + " / " + questionsTentative.length;
  construireCorrige();
  afficherEcran("resultat");
}

// Construit le corrigé avec la réponse donnée la bonne réponse et l'explication
function construireCorrige() {
  blocCorrige.innerHTML = "";

  questionsTentative.forEach(function (question, indice) {
    const reponseDonnee = reponses[indice];
    const estCorrecte = reponseDonnee === question.bonneReponse;

    let votreReponse = "Pas de réponse";
    if (reponseDonnee !== null) {
      votreReponse = lettres[reponseDonnee] + ". " + question.propositions[reponseDonnee];
    }

    const bloc = document.createElement("div");
    bloc.className = "question-corrigee " + (estCorrecte ? "correcte" : "incorrecte");

    bloc.innerHTML =
      "<p class='enonce-corrige'>" + (indice + 1) + ". " + question.enonce + "</p>" +
      "<p>Votre réponse : " + votreReponse + "</p>" +
      "<p class='bonne-reponse'>Bonne réponse : " +
        lettres[question.bonneReponse] + ". " +
        question.propositions[question.bonneReponse] + "</p>" +
      "<p class='explication-corrige'>" + question.explication + "</p>";

    blocCorrige.appendChild(bloc);
  });
}

// Remet tout à zéro et retourne au choix des thèmes
function retournerAuxThemes() {
  themeChoisi = null;
  questionsTentative = [];
  reponses = [];
  indexCourant = 0;

  conteneurCartesThemes
    .querySelectorAll(".carte-theme")
    .forEach(function (carte) {
      carte.classList.remove("selectionnee");
    });
  btnCommencer.disabled = true;

  afficherEcran("themes");
}

// Branchement des événements sur les boutons
btnCommencer.addEventListener("click", commencerTentative);
btnSuivant.addEventListener("click", questionSuivante);
btnPrecedent.addEventListener("click", questionPrecedente);
btnTerminer.addEventListener("click", verifierFinTentative);

document.getElementById("btn-confirmer-remise").addEventListener("click", terminerTentative);
document.getElementById("btn-revenir-qcm").addEventListener("click", function () {
  dialogueConfirmation.close();
});

// Recommencer relance un nouveau tirage car le thème est toujours choisi
document.getElementById("btn-recommencer-theme").addEventListener("click", commencerTentative);
document.getElementById("btn-retour-themes").addEventListener("click", retournerAuxThemes);
