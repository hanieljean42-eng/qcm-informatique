const nombreQuestionsTirees = 10;
const lettres = ["A", "B", "C", "D"];

const iconesThemes = {
  algorithmique: "🧮",
  reseaux: "🌐",
};

const circonferenceAnneau = 2 * Math.PI * 52;

let themes = {};
let banqueQuestions = [];

let themeChoisi = null;
let questionsTentative = [];
let reponses = [];
let indexCourant = 0;

const messageErreur = document.getElementById("message-erreur");
const conteneurCartesThemes = document.getElementById("cartes-themes");
const btnCommencer = document.getElementById("btn-commencer");
const texteProgression = document.getElementById("texte-progression");
const remplissageProgression = document.getElementById("remplissage-progression");
const texteQuestion = document.getElementById("texte-question");
const blocPropositions = document.getElementById("propositions");
const btnPrecedent = document.getElementById("btn-precedent");
const btnSuivant = document.getElementById("btn-suivant");
const btnTerminer = document.getElementById("btn-terminer");
const dialogueConfirmation = document.getElementById("dialogue-confirmation");
const texteConfirmation = document.getElementById("texte-confirmation");
const scoreFinal = document.getElementById("score-final");
const appreciation = document.getElementById("appreciation");
const anneauValeur = document.getElementById("anneau-valeur");
const blocCorrige = document.getElementById("corrige");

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

function afficherEcran(nom) {
  document.getElementById("ecran-themes").hidden = true;
  document.getElementById("ecran-qcm").hidden = true;
  document.getElementById("ecran-resultat").hidden = true;
  document.getElementById("ecran-" + nom).hidden = false;
}

function creerCartesThemes() {
  let position = 0;
  for (const codeTheme in themes) {
    const carte = document.createElement("button");
    carte.type = "button";
    carte.className = "carte-theme";
    carte.style.animationDelay = position * 100 + "ms";
    position++;

    const icone = document.createElement("span");
    icone.className = "icone-theme";
    icone.textContent = iconesThemes[codeTheme] || "📘";

    const nom = document.createElement("span");
    nom.className = "nom-theme";
    nom.textContent = themes[codeTheme];

    carte.appendChild(icone);
    carte.appendChild(nom);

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

function melanger(tableau) {
  const copie = tableau.slice();
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temporaire = copie[i];
    copie[i] = copie[j];
    copie[j] = temporaire;
  }
  return copie;
}

function commencerTentative() {
  const questionsDuTheme = banqueQuestions.filter(function (question) {
    return question.theme === themeChoisi;
  });

  questionsTentative = melanger(questionsDuTheme).slice(0, nombreQuestionsTirees);
  reponses = new Array(questionsTentative.length).fill(null);
  indexCourant = 0;

  afficherQuestion();
  afficherEcran("qcm");
}

function afficherQuestion() {
  const question = questionsTentative[indexCourant];
  texteQuestion.textContent = indexCourant + 1 + ". " + question.enonce;

  texteQuestion.animate(
    [
      { opacity: 0, transform: "translateY(10px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 250, easing: "ease-out" }
  );

  blocPropositions.innerHTML = "";

  question.propositions.forEach(function (texteProposition, indice) {
    const label = document.createElement("label");
    label.className = "proposition";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "proposition";
    input.value = indice;

    if (reponses[indexCourant] === indice) {
      input.checked = true;
    }

    input.addEventListener("change", function () {
      reponses[indexCourant] = indice;
      mettreAJourProgression();
    });

    const lettre = document.createElement("span");
    lettre.className = "lettre-proposition";
    lettre.textContent = lettres[indice];

    const texte = document.createElement("span");
    texte.className = "texte-proposition";
    texte.textContent = texteProposition;

    label.appendChild(input);
    label.appendChild(lettre);
    label.appendChild(texte);
    blocPropositions.appendChild(label);
  });

  mettreAJourProgression();
  mettreAJourNavigation();
}

function mettreAJourProgression() {
  const nombreReponses = reponses.filter(function (reponse) {
    return reponse !== null;
  }).length;

  texteProgression.textContent =
    "Question " + (indexCourant + 1) + " sur " + questionsTentative.length +
    " — " + nombreReponses +
    (nombreReponses > 1 ? " réponses données" : " réponse donnée");

  remplissageProgression.style.width =
    (nombreReponses / questionsTentative.length) * 100 + "%";
}

function mettreAJourNavigation() {
  const estDerniere = indexCourant === questionsTentative.length - 1;
  btnPrecedent.disabled = indexCourant === 0;
  btnSuivant.hidden = estDerniere;
  btnTerminer.hidden = !estDerniere;
}

function questionSuivante() {
  if (indexCourant < questionsTentative.length - 1) {
    indexCourant = indexCourant + 1;
    afficherQuestion();
  }
}

function questionPrecedente() {
  if (indexCourant > 0) {
    indexCourant = indexCourant - 1;
    afficherQuestion();
  }
}

function verifierFinTentative() {
  const nombreSansReponse = reponses.filter(function (reponse) {
    return reponse === null;
  }).length;

  if (nombreSansReponse === 0) {
    terminerTentative();
    return;
  }

  texteConfirmation.textContent =
    "Il reste " + nombreSansReponse +
    (nombreSansReponse > 1 ? " questions sans réponse" : " question sans réponse") +
    ". Vous pouvez revenir au QCM pour compléter vos réponses ou confirmer la remise.";
  dialogueConfirmation.showModal();
}

function terminerTentative() {
  if (dialogueConfirmation.open) {
    dialogueConfirmation.close();
  }

  let score = 0;
  questionsTentative.forEach(function (question, indice) {
    if (reponses[indice] === question.bonneReponse) {
      score = score + 1;
    }
  });

  appreciation.textContent = appreciationPourScore(score, questionsTentative.length);
  construireCorrige();
  afficherEcran("resultat");
  animerScore(score, questionsTentative.length);
}

function appreciationPourScore(score, total) {
  const proportion = score / total;
  if (proportion === 1) return "Score parfait, excellent travail !";
  if (proportion >= 0.8) return "Très bon résultat, bravo !";
  if (proportion >= 0.5) return "Pas mal ! Encore quelques révisions.";
  return "Courage ! Relisez le corrigé et réessayez.";
}

function animerScore(score, total) {
  anneauValeur.style.strokeDashoffset = circonferenceAnneau;

  setTimeout(function () {
    anneauValeur.style.strokeDashoffset =
      circonferenceAnneau * (1 - score / total);
  }, 100);

  let nombreAffiche = 0;
  const minuteur = setInterval(function () {
    scoreFinal.textContent = nombreAffiche + " / " + total;
    if (nombreAffiche >= score) {
      clearInterval(minuteur);
    }
    nombreAffiche++;
  }, 120);
}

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
    bloc.style.animationDelay = indice * 80 + "ms";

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

btnCommencer.addEventListener("click", commencerTentative);
btnSuivant.addEventListener("click", questionSuivante);
btnPrecedent.addEventListener("click", questionPrecedente);
btnTerminer.addEventListener("click", verifierFinTentative);

document.getElementById("btn-confirmer-remise").addEventListener("click", terminerTentative);
document.getElementById("btn-revenir-qcm").addEventListener("click", function () {
  dialogueConfirmation.close();
});

document.getElementById("btn-recommencer-theme").addEventListener("click", commencerTentative);
document.getElementById("btn-retour-themes").addEventListener("click", retournerAuxThemes);
