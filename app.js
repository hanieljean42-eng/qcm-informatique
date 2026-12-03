/* Exercice 2 - QCM interactif en informatique
   Le JavaScript charge les questions, gère le tirage au hasard,
   la navigation, le calcul du score et l'affichage du corrigé. */

/*
   1. CONSTANTES ET ÉTAT
   */

const NOMBRE_QUESTIONS_PAR_TENTATIVE = 10;

/* Les lettres affichées devant chaque proposition (A, B, C, D). */
const LETTRES = ["A", "B", "C", "D"];

/* Clé utilisée pour enregistrer l'historique dans localStorage
   (extension facultative). */
const CLE_HISTORIQUE = "qcm_historique_tentatives";

/* L'ÉTAT de l'application : tout ce dont elle doit se souvenir
   pendant une tentative. */
const etat = {
  themes: {},              // noms des thèmes lus dans questions.json
  banqueQuestions: [],     // TOUTES les questions chargées
  themeCourant: null,      // code du thème choisi ("algorithmique"...)
  questionsTentative: [],  // les 10 questions tirées au hasard
  reponses: [],            // les choix de l'étudiant : un tableau de
                           // 10 cases contenant l'indice choisi (0..3)
                           // ou null si la question n'a pas de réponse
  indexCourant: 0,         // numéro de la question affichée (0 à 9)
};

/* Raccourcis vers les éléments HTML (le DOM) */
const ecrans = {
  themes: document.getElementById("ecran-themes"),
  qcm: document.getElementById("ecran-qcm"),
  resultat: document.getElementById("ecran-resultat"),
};
const messageErreur = document.getElementById("message-erreur");
const conteneurCartesThemes = document.getElementById("cartes-themes");
const btnCommencer = document.getElementById("btn-commencer");
const texteQuestion = document.getElementById("texte-question");
const blocPropositions = document.getElementById("propositions");
const texteProgression = document.getElementById("texte-progression");
const remplissageProgression = document.getElementById("remplissage-progression");
const btnPrecedent = document.getElementById("btn-precedent");
const btnSuivant = document.getElementById("btn-suivant");
const btnTerminer = document.getElementById("btn-terminer");
const btnAbandonner = document.getElementById("btn-abandonner");
const dialogueConfirmation = document.getElementById("dialogue-confirmation");
const texteConfirmation = document.getElementById("texte-confirmation");
const btnRevenirQcm = document.getElementById("btn-revenir-qcm");
const btnConfirmerRemise = document.getElementById("btn-confirmer-remise");
const scoreFinal = document.getElementById("score-final");
const appreciation = document.getElementById("appreciation");
const blocCorrige = document.getElementById("corrige");
const btnRecommencerTheme = document.getElementById("btn-recommencer-theme");
const btnRetourThemes = document.getElementById("btn-retour-themes");
const blocHistorique = document.getElementById("bloc-historique");
const listeHistorique = document.getElementById("liste-historique");
const btnEffacerHistorique = document.getElementById("btn-effacer-historique");

/*
   GESTION DES ÉCRANS
   L'application est monopage : plusieurs <section> existent dans le
   HTML mais une seule est visible. Cette fonction cache tout puis
   n'affiche que l'écran demandé. */
function afficherEcran(nom) {
  /* Object.values(ecrans) = la liste des 3 sections.
     forEach applique la même action à chacune. */
  Object.values(ecrans).forEach((section) => (section.hidden = true));
  ecrans[nom].hidden = false;
  /* On remonte en haut de page à chaque changement d'écran :
     sinon, sur mobile, on resterait au milieu de la page. */
  window.scrollTo({ top: 0 });
}

/*
   2. CHARGEMENT DES QUESTIONS AVEC fetch()
   fetch() est asynchrone : .then() pour la réussite, .catch() pour
   l'échec. Le sujet impose un message explicite si le fichier ne
   peut pas être chargé. */

fetch("questions.json")
  .then(function (reponse) {
    if (!reponse.ok) {
      throw new Error("HTTP " + reponse.status);
    }
    return reponse.json();
  })
  .then(function (donnees) {
    etat.themes = donnees.themes;
    etat.banqueQuestions = donnees.questions;
    construireCartesThemes();
    afficherHistorique(); // extension localStorage
  })
  .catch(function (erreur) {
    console.error("Erreur de chargement :", erreur);
    messageErreur.textContent =
      "Impossible de charger le fichier questions.json. " +
      "Vérifiez que le projet est lancé avec un serveur HTTP local " +
      "(voir README.md) et que le fichier est présent.";
    messageErreur.hidden = false;
  });

/*
   3. ÉCRAN DES THÈMES
   Une carte cliquable par thème trouvé dans questions.json.
   La sélection est une variable locale : elle ne sert que sur
   cet écran (le thème « officiel » est copié dans etat.themeCourant
   au clic sur Commencer). */
let themeSelectionne = null;

function construireCartesThemes() {
  /* On regroupe les questions par thème pour compter combien
     de questions contient chaque banque. */
  const compteParTheme = {};
  etat.banqueQuestions.forEach(function (question) {
    /* compteParTheme[x] = (valeur actuelle ou 0) + 1 */
    compteParTheme[question.theme] = (compteParTheme[question.theme] || 0) + 1;
  });

  /* Object.entries transforme { algo: "Algorithmique" } en tableau
     de paires [clé, valeur] pour pouvoir utiliser forEach. */
  Object.entries(etat.themes).forEach(function ([codeTheme, nomTheme]) {
    const nombreQuestions = compteParTheme[codeTheme] || 0;

    /* La carte est un <button> : cliquable au clavier nativement. */
    const carte = document.createElement("button");
    carte.type = "button";
    carte.className = "carte-theme";

    const nom = document.createElement("span");
    nom.className = "nom-theme";
    nom.textContent = nomTheme;

    const details = document.createElement("span");
    details.className = "details-theme";
    details.textContent =
      nombreQuestions + " questions dans la banque — 10 tirées au hasard";

    carte.appendChild(nom);
    carte.appendChild(details);

    /* Au clic sur une carte : on la marque comme sélectionnée
       et on active le bouton Commencer. */
    carte.addEventListener("click", function () {
      themeSelectionne = codeTheme;

      /* On retire la classe .selectionnee de TOUTES les cartes,
         puis on la remet uniquement sur celle-ci. */
      conteneurCartesThemes
        .querySelectorAll(".carte-theme")
        .forEach((c) => c.classList.remove("selectionnee"));
      carte.classList.add("selectionnee");

      /* disabled = false : le bouton Commencer devient cliquable. */
      btnCommencer.disabled = false;
    });

    conteneurCartesThemes.appendChild(carte);
  });
}

/*
   4. TIRAGE ALÉATOIRE SANS DOUBLON
   Mélange de Fisher-Yates (ou Fisher–Yates shuffle) : l'algorithme
   classique pour mélanger un tableau de façon uniforme.

   Principe : on parcourt le tableau de la fin vers le début et
   chaque élément est échangé avec un élément tiré au hasard parmi
   ceux qui le précèdent (lui-même compris). */
function melanger(tableau) {
  /* .slice() crée une COPIE du tableau : l'original n'est pas modifié.
     C'est important : la banque de questions doit rester intacte
     pour les tentatives suivantes. */
  const copie = tableau.slice();

  for (let i = copie.length - 1; i > 0; i--) {
    /* Math.random() donne un décimal entre 0 (inclus) et 1 (exclu).
       Math.floor arrondit à l'entier inférieur : j est donc un
       indice entier au hasard entre 0 et i inclus. */
    const j = Math.floor(Math.random() * (i + 1));

    /* Échange des deux éléments (syntaxe « destructuring » ES6 :
       les deux valeurs sont permutées en une seule ligne). */
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

/* Démarre une nouvelle tentative pour le thème choisi. */
function commencerTentative() {
  /* 1. On ne garde que les questions du thème choisi. */
  const questionsDuTheme = etat.banqueQuestions.filter(
    (question) => question.theme === themeSelectionne
  );

  /* 2. On les mélange puis on prend les 10 premières :
        tirage au hasard SANS DOUBLON garanti, car chaque question
        n'apparaît qu'une fois dans le tableau mélangé. */
  etat.questionsTentative = melanger(questionsDuTheme).slice(
    0,
    NOMBRE_QUESTIONS_PAR_TENTATIVE
  );

  /* 3. On mémorise le thème et on RÉINITIALISE tout le reste :
        le sujet impose que « le score et les réponses de la tentative
        précédente sont réinitialisés ». */
  etat.themeCourant = themeSelectionne;
  etat.indexCourant = 0;

  /* new Array(10).fill(null) crée un tableau de 10 cases vides.
     null = « pas encore de réponse ». */
  etat.reponses = new Array(etat.questionsTentative.length).fill(null);

  /* 4. On affiche la première question et l'écran du QCM. */
  afficherQuestion();
  afficherEcran("qcm");
}

/*
   5. AFFICHAGE D'UNE QUESTION
   */
function afficherQuestion() {
  const question = etat.questionsTentative[etat.indexCourant];

  /* Le numéro humain commence à 1 (l'indice commence à 0). */
  const numero = etat.indexCourant + 1;
  const total = etat.questionsTentative.length;

  /* L'énoncé de la question */
  texteQuestion.textContent = numero + ". " + question.enonce;

  /* --- Les propositions ---
     On vide d'abord le fieldset (attention : on garde le <legend>
     d'accessibilité, donc on supprime seulement les anciens labels). */
  blocPropositions
    .querySelectorAll(".proposition")
    .forEach((ancienne) => ancienne.remove());

  question.propositions.forEach(function (texteProposition, indice) {
    /* Chaque proposition est un <label> contenant :
       - le bouton radio (input type="radio")
       - la lettre (A, B, C ou D)
       - le texte de la proposition
       Tout le label est cliquable grâce à l'association label/input. */
    const label = document.createElement("label");
    label.className = "proposition";

    const input = document.createElement("input");
    input.type = "radio";
    /* Même name pour les 4 radios => le navigateur garantit
       qu'une SEULE peut être cochée à la fois. */
    input.name = "proposition";
    input.value = indice;

    /* MÉMORISATION DES RÉPONSES : si l'étudiant avait déjà répondu
       à cette question (en revenant en arrière par exemple), on
       recoche automatiquement son choix. C'est ce que demande le
       sujet : « les choix sont conservés lors de la navigation ». */
    if (etat.reponses[etat.indexCourant] === indice) {
      input.checked = true;
      label.classList.add("cochee");
    }

    const lettre = document.createElement("span");
    lettre.className = "lettre-proposition";
    lettre.textContent = LETTRES[indice];

    const texte = document.createElement("span");
    texte.textContent = texteProposition;

    label.appendChild(input);
    label.appendChild(lettre);
    label.appendChild(texte);
    blocPropositions.appendChild(label);
  });

  mettreAJourProgression();
  mettreAJourBoutonsNavigation();
}

/* Quand l'étudiant coche une proposition, on mémorise son choix. */
function memoriserReponse(indiceChoisi) {
  etat.reponses[etat.indexCourant] = indiceChoisi;

  /* On met à jour le surlignage visuel des labels. */
  blocPropositions
    .querySelectorAll(".proposition")
    .forEach((label) => label.classList.remove("cochee"));
  const labelCoche = blocPropositions.querySelector(
    ".proposition:nth-of-type(" + (indiceChoisi + 1) + ")"
  );
  if (labelCoche) {
    labelCoche.classList.add("cochee");
  }

  mettreAJourProgression();
}

/*
   6. PROGRESSION ET NAVIGATION
   */

/* Le sujet demande exactement : « Question 6 sur 10 — 4 réponses
   données ». On compte les cases du tableau reponses qui ne sont
   pas null. */
function mettreAJourProgression() {
  const numero = etat.indexCourant + 1;
  const total = etat.questionsTentative.length;

  /* .filter(...).length compte les réponses données. */
  const nombreReponses = etat.reponses.filter((r) => r !== null).length;

  texteProgression.textContent =
    "Question " + numero + " sur " + total +
    " — " + nombreReponses + (nombreReponses > 1 ? " réponses données" : " réponse donnée");

  /* La barre se remplit en fonction des réponses données. */
  remplissageProgression.style.width =
    (nombreReponses / total) * 100 + "%";
}

/* Active/désactive les boutons selon la position dans le QCM :
   - « Précédent » est désactivé à la première question
   - « Suivant » est caché à la dernière question, où le bouton
     « Terminer la tentative » apparaît à la place. */
function mettreAJourBoutonsNavigation() {
  const estPremiere = etat.indexCourant === 0;
  const estDerniere =
    etat.indexCourant === etat.questionsTentative.length - 1;

  btnPrecedent.disabled = estPremiere;
  btnSuivant.hidden = estDerniere;
  btnTerminer.hidden = !estDerniere;
}

function questionSuivante() {
  if (etat.indexCourant < etat.questionsTentative.length - 1) {
    etat.indexCourant = etat.indexCourant + 1;
    afficherQuestion();
  }
}

function questionPrecedente() {
  if (etat.indexCourant > 0) {
    etat.indexCourant = etat.indexCourant - 1;
    afficherQuestion();
  }
}

/*
   7. FIN DE TENTATIVE
   « Si des questions restent sans réponse, un message indique leur
   nombre et permet à l'étudiant de revenir au QCM ou de confirmer
   la remise. » */
function demanderConfirmationFin() {
  const nombreSansReponse = etat.reponses.filter((r) => r === null).length;

  if (nombreSansReponse === 0) {
    /* Tout est rempli : pas besoin de confirmation. */
    terminerTentative();
    return;
  }

  /* On prépare le message de la boîte de dialogue et on l'ouvre.
     showModal() est la méthode native de l'élément <dialog> :
     elle affiche la boîte au premier plan avec un fond assombri. */
  texteConfirmation.textContent =
    "Il reste " + nombreSansReponse +
    (nombreSansReponse > 1 ? " questions sans réponse" : " question sans réponse") +
    ". Vous pouvez revenir au QCM pour compléter vos réponses, " +
    "ou confirmer la remise (les questions sans réponse valent zéro).";
  dialogueConfirmation.showModal();
}

/* Calcule le score et prépare l'écran de résultat. */
function terminerTentative() {
  /* Si la boîte de dialogue est ouverte, on la ferme. */
  if (dialogueConfirmation.open) {
    dialogueConfirmation.close();
  }

  /* Chaque bonne réponse vaut 1 point ; une réponse incorrecte ou
     absente (null) vaut zéro. */
  let score = 0;
  etat.questionsTentative.forEach(function (question, indice) {
    if (etat.reponses[indice] === question.bonneReponse) {
      score = score + 1;
    }
  });

  const total = etat.questionsTentative.length;
  scoreFinal.textContent = score + " / " + total;
  appreciation.textContent = appreciationPourScore(score, total);

  construireCorrige();
  enregistrerTentative(score, total); // extension localStorage
  afficherEcran("resultat");
}

/* Petit message de félicitations ou d'encouragement selon la note. */
function appreciationPourScore(score, total) {
  const proportion = score / total;
  if (proportion === 1) return "Score parfait, excellent travail !";
  if (proportion >= 0.8) return "Très bon résultat, bravo !";
  if (proportion >= 0.5) return "Pas mal ! Encore quelques révisions.";
  return "Courage ! Relisez le corrigé et réessayez.";
}

/*
   8. CORRIGÉ DÉTAILLÉ
   « Le corrigé affiche, pour chaque question, la réponse donnée,
   la bonne réponse et une courte explication. » */
function construireCorrige() {
  blocCorrige.innerHTML = ""; // on vide le corrigé précédent

  etat.questionsTentative.forEach(function (question, indice) {
    const reponseDonnee = etat.reponses[indice];
    const estCorrecte = reponseDonnee === question.bonneReponse;

    const bloc = document.createElement("div");
    bloc.className =
      "question-corrigee " + (estCorrecte ? "correcte" : "incorrecte");

    /* L'énoncé */
    const enonce = document.createElement("p");
    enonce.className = "enonce-corrige";
    enonce.textContent = indice + 1 + ". " + question.enonce;
    bloc.appendChild(enonce);

    /* La réponse donnée par l'étudiant */
    const ligneReponse = document.createElement("p");
    if (reponseDonnee === null) {
      /* Cas particulier : question sans réponse. */
      ligneReponse.innerHTML =
        '<span class="etiquette-mauvaise">Pas de réponse</span>';
    } else {
      ligneReponse.textContent =
        "Votre réponse : " + LETTRES[reponseDonnee] + ". " +
        question.propositions[reponseDonnee] + " ";
      const etiquette = document.createElement("span");
      etiquette.className = estCorrecte ? "etiquette-bonne" : "etiquette-mauvaise";
      etiquette.textContent = estCorrecte ? " ✓ correcte" : " ✗ incorrecte";
      ligneReponse.appendChild(etiquette);
    }
    bloc.appendChild(ligneReponse);

    /* La bonne réponse */
    const ligneBonneReponse = document.createElement("p");
    ligneBonneReponse.innerHTML =
      'Bonne réponse : <span class="etiquette-bonne"></span>';
    ligneBonneReponse.querySelector("span").textContent =
      LETTRES[question.bonneReponse] + ". " +
      question.propositions[question.bonneReponse];
    bloc.appendChild(ligneBonneReponse);

    /* L'explication */
    const explication = document.createElement("p");
    explication.className = "explication-corrige";
    explication.textContent = question.explication;
    bloc.appendChild(explication);

    blocCorrige.appendChild(bloc);
  });
}

/*
   9. RECOMMENCER / REVENIR AUX THÈMES
   */

/* « L'étudiant peut relancer le même thème avec un nouveau tirage » :
   on relance commencerTentative(), qui re-mélange la banque et
   réinitialise réponses et progression. */
function recommencerMemeTheme() {
  themeSelectionne = etat.themeCourant;
  commencerTentative();
}

/* Retour au choix des thèmes : on remet tout à zéro. */
function retournerAuxThemes() {
  etat.themeCourant = null;
  etat.questionsTentative = [];
  etat.reponses = [];
  etat.indexCourant = 0;
  themeSelectionne = null;

  /* On désélectionne visuellement les cartes et on désactive
     de nouveau le bouton Commencer. */
  conteneurCartesThemes
    .querySelectorAll(".carte-theme")
    .forEach((c) => c.classList.remove("selectionnee"));
  btnCommencer.disabled = true;

  afficherHistorique(); // l'historique a pu être complété
  afficherEcran("themes");
}

/*
   10. EXTENSION FACULTATIVE : HISTORIQUE DANS localStorage
   localStorage est une petite mémoire du navigateur, conservée
   MÊME APRÈS FERMETURE. Il ne stocke que du texte (string), donc :
   - JSON.stringify transforme l'objet en texte pour l'enregistrer
   - JSON.parse fait l'inverse à la lecture */

function lireHistorique() {
  try {
    const texte = localStorage.getItem(CLE_HISTORIQUE);
    return texte ? JSON.parse(texte) : [];
  } catch (erreur) {
    /* Si le contenu est corrompu, on repart d'un historique vide. */
    return [];
  }
}

function enregistrerTentative(score, total) {
  const historique = lireHistorique();

  /* .unshift ajoute au DÉBUT du tableau : la tentative la plus
     récente est affichée en premier. */
  historique.unshift({
    date: new Date().toISOString(), // date complète, format standard
    theme: etat.themes[etat.themeCourant] || etat.themeCourant,
    score: score,
    total: total,
  });

  /* On ne garde que les 10 dernières tentatives pour ne pas
     accumuler indéfiniment. */
  localStorage.setItem(
    CLE_HISTORIQUE,
    JSON.stringify(historique.slice(0, 10))
  );
}

function afficherHistorique() {
  const historique = lireHistorique();

  /* hidden : tout le bloc est caché s'il n'y a rien à afficher. */
  blocHistorique.hidden = historique.length === 0;
  listeHistorique.innerHTML = "";

  historique.forEach(function (tentative) {
    const li = document.createElement("li");

    /* new Date(texte).toLocaleString("fr-FR") reformate la date
       ISO en date lisible française : « 03/12/2026 14:30:00 ». */
    const dateLisible = new Date(tentative.date).toLocaleString("fr-FR");

    const infos = document.createElement("span");
    infos.textContent = dateLisible + " — " + tentative.theme;

    const score = document.createElement("span");
    score.className = "score-historique";
    score.textContent = tentative.score + " / " + tentative.total;

    li.appendChild(infos);
    li.appendChild(score);
    listeHistorique.appendChild(li);
  });
}

function effacerHistorique() {
  localStorage.removeItem(CLE_HISTORIQUE);
  afficherHistorique();
}

/*
   11. BRANCHEMENT DES ÉVÉNEMENTS
   */

/* Clic sur « Commencer » (écran des thèmes) */
btnCommencer.addEventListener("click", commencerTentative);

/* Clics sur les boutons de navigation */
btnSuivant.addEventListener("click", questionSuivante);
btnPrecedent.addEventListener("click", questionPrecedente);
btnTerminer.addEventListener("click", demanderConfirmationFin);
btnAbandonner.addEventListener("click", retournerAuxThemes);

/* Boutons de la boîte de dialogue de confirmation */
btnRevenirQcm.addEventListener("click", function () {
  dialogueConfirmation.close(); // on ferme simplement la boîte
});
btnConfirmerRemise.addEventListener("click", terminerTentative);

/* Boutons de l'écran de résultat */
btnRecommencerTheme.addEventListener("click", recommencerMemeTheme);
btnRetourThemes.addEventListener("click", retournerAuxThemes);

/* Bouton de l'historique */
btnEffacerHistorique.addEventListener("click", effacerHistorique);

/* DÉLÉGATION D'ÉVÉNEMENTS : plutôt que de brancher un écouteur sur
   chaque bouton radio (qui sont recréés à chaque question), on
   écoute l'événement "change" sur le <fieldset> parent. L'événement
   « remonte » (bubbling) de l'input vers le fieldset : une seule
   fonction gère tous les radios, présents et futurs. */
blocPropositions.addEventListener("change", function (evenement) {
  /* evenement.target = l'élément précis qui a déclenché l'événement. */
  if (evenement.target.type === "radio") {
    /* input.value est une CHAÎNE de caractères ("0", "1"...) :
       Number() la convertit en nombre pour le tableau reponses. */
    memoriserReponse(Number(evenement.target.value));
  }
});
