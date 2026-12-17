// ===== 1. Préparation =====

// On récupère les éléments de la page dont on a besoin
const formulaire = document.getElementById("formulaire");
const liste = document.getElementById("liste");
const zoneFavoris = document.getElementById("favoris");
const messageFavoris = document.getElementById("message-favoris");

// La date du jour (ex : "17/12/2026"), qui sert de nom à la sauvegarde
const aujourdhui = new Date().toLocaleDateString("fr-FR");
const cleSauvegarde = "aliments-" + aujourdhui;

// Les aliments mangés aujourd'hui (ou une liste vide)
let aliments = JSON.parse(localStorage.getItem(cleSauvegarde)) || [];

// Mes aliments favoris, gardés pour toujours (pas seulement aujourd'hui)
let favoris = JSON.parse(localStorage.getItem("favoris")) || [];

// ===== 2. Petites fonctions utiles =====

// Arrondit à 1 chiffre après la virgule
function arrondir(nombre) {
  return Math.round(nombre * 10) / 10;
}

// Enregistre les aliments du jour dans le navigateur
function sauvegarder() {
  localStorage.setItem(cleSauvegarde, JSON.stringify(aliments));
}

// Enregistre les favoris dans le navigateur
function sauvegarderFavoris() {
  localStorage.setItem("favoris", JSON.stringify(favoris));
}

// Mémorise un aliment dans les favoris (ou met à jour celui qui existe déjà)
function memoriserFavori(aliment) {
  // On cherche si un favori porte déjà ce nom (sans tenir compte des majuscules)
  const existant = favoris.find(function (favori) {
    return favori.nom.toLowerCase() === aliment.nom.toLowerCase();
  });

  if (existant) {
    // Déjà connu : on garde les dernières valeurs et on compte une utilisation de plus
    existant.calories = aliment.calories;
    existant.proteines = aliment.proteines;
    existant.glucides = aliment.glucides;
    existant.lipides = aliment.lipides;
    existant.utilisations = existant.utilisations + 1;
  } else {
    // Nouveau : on l'ajoute avec une première utilisation
    favoris.push({
      nom: aliment.nom,
      calories: aliment.calories,
      proteines: aliment.proteines,
      glucides: aliment.glucides,
      lipides: aliment.lipides,
      utilisations: 1
    });
  }

  sauvegarderFavoris();
}

// Ajoute un aliment à la journée (utilisé par le formulaire ET par les favoris)
function ajouterAliment(aliment) {
  aliments.push(aliment);
  sauvegarder();
  memoriserFavori(aliment);
  afficher();
}

// ===== 3. Affichage =====

// Affiche les pastilles "Mes aliments"
function afficherFavoris() {
  zoneFavoris.innerHTML = "";

  // Le petit texte d'aide n'apparaît que s'il n'y a encore aucun favori
  if (favoris.length === 0) {
    messageFavoris.style.display = "block";
  } else {
    messageFavoris.style.display = "none";
  }

  // On trie une copie de la liste : les plus utilisés en premier
  const favorisTries = favoris.slice().sort(function (a, b) {
    return b.utilisations - a.utilisations;
  });

  favorisTries.forEach(function (favori) {
    // La pastille
    const pastille = document.createElement("div");
    pastille.className = "favori";

    // La partie qui ajoute l'aliment à la journée
    const boutonAjouter = document.createElement("button");
    boutonAjouter.className = "ajouter-favori";
    boutonAjouter.textContent = "+ " + favori.nom + " (" + favori.calories + " kcal)";
    boutonAjouter.addEventListener("click", function () {
      ajouterAliment({
        nom: favori.nom,
        calories: favori.calories,
        proteines: favori.proteines,
        glucides: favori.glucides,
        lipides: favori.lipides
      });
    });

    // Le petit ✕ pour retirer ce favori
    const boutonRetirer = document.createElement("button");
    boutonRetirer.className = "retirer-favori";
    boutonRetirer.textContent = "✕";
    boutonRetirer.addEventListener("click", function () {
      if (confirm("Retirer « " + favori.nom + " » de tes aliments ?")) {
        favoris = favoris.filter(function (f) {
          return f !== favori;
        });
        sauvegarderFavoris();
        afficherFavoris();
      }
    });

    pastille.appendChild(boutonAjouter);
    pastille.appendChild(boutonRetirer);
    zoneFavoris.appendChild(pastille);
  });
}

// Affiche la liste du jour, les totaux et les favoris
function afficher() {
  // On vide la liste affichée avant de la reconstruire
  liste.innerHTML = "";

  let totalCalories = 0;
  let totalProteines = 0;
  let totalGlucides = 0;
  let totalLipides = 0;

  // Pour chaque aliment mangé aujourd'hui...
  aliments.forEach(function (aliment, position) {
    // ...on crée une ligne
    const ligne = document.createElement("li");
    ligne.textContent = aliment.nom + " : " + aliment.calories + " kcal, " + aliment.proteines + " g P, " + aliment.glucides + " g G, " + aliment.lipides + " g L";

    // ...avec un bouton pour la supprimer
    const boutonSupprimer = document.createElement("button");
    boutonSupprimer.textContent = "✕";
    boutonSupprimer.className = "supprimer";
    boutonSupprimer.addEventListener("click", function () {
      aliments.splice(position, 1); // retire cet aliment de la journée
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

  // Et on met à jour les pastilles "Mes aliments"
  afficherFavoris();
}

// ===== 4. Quand on clique sur "Ajouter" =====

formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault();

  ajouterAliment({
    nom: document.getElementById("nom").value.trim(),
    calories: Number(document.getElementById("calories").value),
    proteines: Number(document.getElementById("proteines").value),
    glucides: Number(document.getElementById("glucides").value),
    lipides: Number(document.getElementById("lipides").value)
  });

  // On vide le formulaire et on replace le curseur sur "Nom"
  formulaire.reset();
  document.getElementById("nom").focus();
});

// ===== 5. Au chargement de la page, on affiche tout =====
afficher();