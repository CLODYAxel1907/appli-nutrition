// ===== 1. Préparation =====

// On récupère les éléments de la page dont on a besoin
const formulaire = document.getElementById("formulaire");
const liste = document.getElementById("liste");

// La date du jour (ex : "16/12/2026"), qui sert de nom à la sauvegarde
const aujourdhui = new Date().toLocaleDateString("fr-FR");
const cleSauvegarde = "aliments-" + aujourdhui;

// On récupère les aliments déjà sauvegardés aujourd'hui (ou une liste vide)
let aliments = JSON.parse(localStorage.getItem(cleSauvegarde)) || [];

// ===== 2. Petites fonctions utiles =====

// Arrondit à 1 chiffre après la virgule
function arrondir(nombre) {
  return Math.round(nombre * 10) / 10;
}

// Enregistre la liste des aliments dans le navigateur
function sauvegarder() {
  localStorage.setItem(cleSauvegarde, JSON.stringify(aliments));
}

// Affiche la liste et les totaux à partir des aliments enregistrés
function afficher() {
  // On vide la liste affichée avant de la reconstruire
  liste.innerHTML = "";

  let totalCalories = 0;
  let totalProteines = 0;
  let totalGlucides = 0;
  let totalLipides = 0;

  // Pour chaque aliment de la liste...
  aliments.forEach(function (aliment, position) {
    // ...on crée une ligne
    const ligne = document.createElement("li");
    ligne.textContent = aliment.nom + " : " + aliment.calories + " kcal, " + aliment.proteines + " g P, " + aliment.glucides + " g G, " + aliment.lipides + " g L";

    // ...avec un bouton pour le supprimer
    const boutonSupprimer = document.createElement("button");
    boutonSupprimer.textContent = "✕";
    boutonSupprimer.className = "supprimer";
    boutonSupprimer.addEventListener("click", function () {
      aliments.splice(position, 1); // retire cet aliment de la liste
      sauvegarder();
      afficher();
    });
    ligne.appendChild(boutonSupprimer);
    liste.appendChild(ligne);

    // ...et on ajoute ses valeurs aux totaux
    totalCalories = totalCalories + aliment.calories;
    totalProteines = totalProteines + aliment.proteines;
    totalGlucides = totalGlucides + aliment.glucides;
    totalLipides = totalLipides + aliment.lipides;
  });

  // On affiche les totaux sur la page
  document.getElementById("total-calories").textContent = arrondir(totalCalories);
  document.getElementById("total-proteines").textContent = arrondir(totalProteines);
  document.getElementById("total-glucides").textContent = arrondir(totalGlucides);
  document.getElementById("total-lipides").textContent = arrondir(totalLipides);
}

// ===== 3. Quand on clique sur "Ajouter" =====

formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault();

  // On crée une "fiche" aliment avec ce que l'utilisateur a tapé
  const aliment = {
    nom: document.getElementById("nom").value,
    calories: Number(document.getElementById("calories").value),
    proteines: Number(document.getElementById("proteines").value),
    glucides: Number(document.getElementById("glucides").value),
    lipides: Number(document.getElementById("lipides").value)
  };

  aliments.push(aliment); // on l'ajoute à la liste
  sauvegarder();
  afficher();

  // On vide le formulaire et on replace le curseur sur "Nom"
  formulaire.reset();
  document.getElementById("nom").focus();
});

// ===== 4. Au chargement de la page, on affiche ce qui était sauvegardé =====
afficher();