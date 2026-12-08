// ==========================================
// CALCULATEUR D'EXPÉDITION
// ==========================================

// ==========================================
// PARAMÈTRES
// ==========================================

const TAUX_YUAN_AR_DEFAUT = 670;

// ==========================================
// URL DU WORKER
// ==========================================

const URL_WORKER =
    "https://calculateur-expedition-api.jjandrianarivony.workers.dev/";


// ==========================================
// TARIFS PAR DÉFAUT
// ==========================================

const CLE_TARIFS_DEFAUT =
    "calculateurTarifsDefautV1";

// Tarifs initiaux
const TARIFS_AVION_INITIAUX = {
    express: 78800,
    normal_general: 65800,
    normal_batterie: 128000,
    normal_poudre: 88000
};

const TARIFS_MARITIME_INITIAUX = {
    unique: 360
};

// Charger les tarifs sauvegardés
function chargerTarifsParDefaut() {

    let tarifsEnregistres = null;

    try {

        tarifsEnregistres = JSON.parse(
            localStorage.getItem(CLE_TARIFS_DEFAUT) || "null"
        );

    } catch (erreur) {

        tarifsEnregistres = null;

    }

    return {

        avion: {
            ...TARIFS_AVION_INITIAUX,
            ...(tarifsEnregistres?.avion || {})
        },

        maritime: {
            ...TARIFS_MARITIME_INITIAUX,
            ...(tarifsEnregistres?.maritime || {})
        }

    };
}

// Initialiser les tarifs actifs
const tarifsDefautCharges = chargerTarifsParDefaut();

let TARIFS_AVION = tarifsDefautCharges.avion;

let TARIFS_MARITIME = tarifsDefautCharges.maritime;

// ==========================================
// GESTION DES TRANSITAIRES
// ==========================================

const CLE_TRANSITAIRES = "calculateurTransitairesV1";

let transitaires = JSON.parse(
    localStorage.getItem(CLE_TRANSITAIRES) || "[]"
);

let transitaireActif = null;

// Identifiant du transitaire en cours de modification
let transitaireEnModification = null;

// Enregistrer les transitaires
function sauvegarderTransitaires() {
    localStorage.setItem(
        CLE_TRANSITAIRES,
        JSON.stringify(transitaires)
    );
}
// ==========================================
// AFFICHER LES TRANSITAIRES
// ==========================================

function afficherTransitaires() {

    if (!selectTransitaire) {
        return;
    }

    selectTransitaire.innerHTML =
        '<option value="defaut">Tarifs par défaut</option>';

    transitaires.forEach(function (transitaire) {

        const option = document.createElement("option");

        option.value = transitaire.id;
        option.textContent = transitaire.nom;

        selectTransitaire.appendChild(option);

    });

}

// ==========================================
// AFFICHER LA LISTE DES TRANSITAIRES
// ==========================================

function afficherListeTransitaires() {

    if (!listeTransitaires) {
        return;
    }

    listeTransitaires.innerHTML = "";

    if (transitaires.length === 0) {

        listeTransitaires.innerHTML =
            "<p>Aucun transitaire personnalisé enregistré.</p>";

        return;
    }

    transitaires.forEach(function (transitaire) {

        // Compatibilité ancienne et nouvelle structure
        const tarifsAvion =
            transitaire.tarifsAvion ||
            transitaire.tarifs ||
            {};

        // Tarif maritime général
const tarifMaritimeGeneral =
    transitaire.tarifsMaritime
        ? (
            transitaire.tarifsMaritime.general ??
            transitaire.tarifsMaritime.unique
        )
        : transitaire.tarifs
            ? transitaire.tarifs.maritime
            : undefined;

// Tarif maritime batterie
const tarifMaritimeBatterie =
    transitaire.tarifsMaritime
        ? transitaire.tarifsMaritime.batterie
        : undefined;

        function afficherTarif(valeur) {

            return valeur !== undefined && valeur !== null
                ? Number(valeur).toLocaleString("fr-FR")
                : "Non renseigné";

        }

        // Créer le panneau individuel
        const bloc = document.createElement("details");

        bloc.className = "carte-transitaire";

        // Créer le bouton afficher / masquer
        const titre = document.createElement("summary");

        titre.textContent = "🚚 " + transitaire.nom;

        bloc.appendChild(titre);

        // Contenu du transitaire
        const contenu = document.createElement("div");

        contenu.className = "contenu-transitaire";

        // Afficher les tarifs
        contenu.innerHTML = `
            <p>✈️ EXPRESS : ${afficherTarif(tarifsAvion.express)} Ar/kg</p>

            <p>✈️ NORMAL général : ${afficherTarif(tarifsAvion.normal_general)} Ar/kg</p>

            <p>🔋 NORMAL batterie : ${afficherTarif(tarifsAvion.normal_batterie)} Ar/kg</p>

            <p>📦 NORMAL poudre : ${afficherTarif(tarifsAvion.normal_poudre)} Ar/kg</p>

            <p>🚢 MARITIME général : ${afficherTarif(tarifMaritimeGeneral)} $/m³</p>

             <p>🔋 MARITIME batterie : ${afficherTarif(tarifMaritimeBatterie)} $/m³</p>
        `;

        // Bouton modifier
        const boutonModifier = document.createElement("button");

        boutonModifier.type = "button";

        boutonModifier.textContent = "✏️ Modifier";

        boutonModifier.addEventListener("click", function () {

            modifierTransitaire(transitaire.id);

        });

        contenu.appendChild(boutonModifier);

        // Bouton supprimer
        const boutonSupprimer = document.createElement("button");

        boutonSupprimer.type = "button";

        boutonSupprimer.textContent = "🗑️ Supprimer";

        boutonSupprimer.addEventListener("click", function () {

            supprimerTransitaire(transitaire.id);

        });

        contenu.appendChild(boutonSupprimer);

        // Ajouter le contenu au panneau
        bloc.appendChild(contenu);

        // Ajouter le panneau à la liste
        listeTransitaires.appendChild(bloc);

    });

}
// ==========================================
// MODIFIER UN TRANSITAIRE
// ==========================================

function modifierTransitaire(id) {

    const transitaire = transitaires.find(function (t) {
        return t.id === id;
    });

    if (!transitaire) {
        alert("Transitaire introuvable.");
        return;
    }

    // Compatibilité ancienne et nouvelle structure
    const tarifsAvion =
        transitaire.tarifsAvion ||
        transitaire.tarifs ||
        {};

    const tarifMaritimeGeneralActuel =
    transitaire.tarifsMaritime
        ? (
            transitaire.tarifsMaritime.general ??
            transitaire.tarifsMaritime.unique
        )
        : transitaire.tarifs
            ? transitaire.tarifs.maritime
            : "";

const tarifMaritimeBatterieActuel =
    transitaire.tarifsMaritime
        ? transitaire.tarifsMaritime.batterie ?? ""
        : "";

    // Remplir le formulaire
    nomNouveauTransitaire.value = transitaire.nom || "";

    tarifExpress.value =
        tarifsAvion.express ?? "";

    tarifNormalGeneral.value =
        tarifsAvion.normal_general ?? "";

    tarifNormalBatterie.value =
        tarifsAvion.normal_batterie ?? "";

    tarifNormalPoudre.value =
        tarifsAvion.normal_poudre ?? "";

    tarifMaritimeGeneral.value =
    tarifMaritimeGeneralActuel ?? "";

tarifMaritimeBatterie.value =
    tarifMaritimeBatterieActuel ?? "";

    // Activer le mode modification
    transitaireEnModification = transitaire.id;

    btnAjouterTransitaire.textContent =
        "💾 Enregistrer les modifications";
}

// ==========================================
// SUPPRIMER UN TRANSITAIRE
// ==========================================

function supprimerTransitaire(id) {

    const confirmation = confirm(
        "Voulez-vous vraiment supprimer ce transitaire ?"
    );

    if (!confirmation) {
        return;
    }

    // Rechercher le transitaire
    const index = transitaires.findIndex(function (t) {
        return t.id === id;
    });

    if (index === -1) {
        alert("Transitaire introuvable.");
        return;
    }

    // Supprimer le transitaire
    transitaires.splice(index, 1);

    // Si le transitaire supprimé était en modification
    if (transitaireEnModification === id) {

        transitaireEnModification = null;

        nomNouveauTransitaire.value = "";
        tarifExpress.value = "";
        tarifNormalGeneral.value = "";
        tarifNormalBatterie.value = "";
        tarifNormalPoudre.value = "";
        tarifMaritimeGeneral.value = "";
tarifMaritimeBatterie.value = "";

        btnAjouterTransitaire.textContent =
            "💾 Enregistrer le transitaire";
    }

   // Si le transitaire supprimé était sélectionné
if (transitaireActif && transitaireActif.id === id) {

    transitaireActif = null;

    selectTransitaire.value = "defaut";

    // Mémoriser le retour aux tarifs par défaut
    localStorage.setItem(
        "calculateurTransitaireActifV1",
        "defaut"
    );
}

    // Enregistrer et actualiser
    sauvegarderTransitaires();

    afficherTransitaires();

    afficherListeTransitaires();

    alert("Transitaire supprimé avec succès !");
}
// ==========================================
// AJOUTER OU MODIFIER UN TRANSITAIRE
// ==========================================

function ajouterTransitaire() {

    const nom = nomNouveauTransitaire.value.trim();

    const express = Number(tarifExpress.value);
    const normalGeneral = Number(tarifNormalGeneral.value);
    const normalBatterie = Number(tarifNormalBatterie.value);
    const normalPoudre = Number(tarifNormalPoudre.value);
    const maritimeGeneral =
    Number(tarifMaritimeGeneral.value);

const maritimeBatterie =
    Number(tarifMaritimeBatterie.value);

    if (!nom) {
        alert("Veuillez saisir le nom du transitaire.");
        return;
    }

    if (
        tarifExpress.value === "" ||
        tarifNormalGeneral.value === "" ||
        tarifNormalBatterie.value === "" ||
        tarifNormalPoudre.value === "" ||
        tarifMaritimeGeneral.value === "" ||
        tarifMaritimeBatterie.value === "" ||
        express <= 0 ||
        normalGeneral <= 0 ||
        normalBatterie <= 0 ||
        normalPoudre <= 0 ||
        maritimeGeneral <= 0 ||
        maritimeBatterie <= 0
    ) {
        alert("Veuillez saisir correctement les 6 tarifs.");
        return;
    }

    // Créer la nouvelle structure des tarifs
    const nouveauxTarifs = {
        express: express,
        normal_general: normalGeneral,
        normal_batterie: normalBatterie,
        normal_poudre: normalPoudre
    };

    let transitaireEnregistre;

    // ==========================================
    // MODE MODIFICATION
    // ==========================================

    if (transitaireEnModification !== null) {

        const index = transitaires.findIndex(function (t) {
            return t.id === transitaireEnModification;
        });

        if (index === -1) {
            alert("Transitaire introuvable.");
            return;
        }

        transitaires[index].nom = nom;

        transitaires[index].tarifsAvion = nouveauxTarifs;

        transitaires[index].tarifsMaritime = {
    general: maritimeGeneral,
    batterie: maritimeBatterie
};

        // Conserver le même identifiant
        transitaireEnregistre = transitaires[index];

        transitaireEnModification = null;

    } else {

        // ==========================================
        // MODE AJOUT
        // ==========================================

        transitaireEnregistre = {
            id: Date.now().toString(),
            nom: nom,
            tarifsAvion: nouveauxTarifs,
            tarifsMaritime: {
    general: maritimeGeneral,
    batterie: maritimeBatterie
}
        };

        transitaires.push(transitaireEnregistre);
    }

    // ==========================================
    // ENREGISTRER ET ACTUALISER
    // ==========================================

    sauvegarderTransitaires();

    afficherTransitaires();

    afficherListeTransitaires();

    selectTransitaire.value = transitaireEnregistre.id;

    transitaireActif = transitaireEnregistre;

    // Vider le formulaire
    nomNouveauTransitaire.value = "";
    tarifExpress.value = "";
    tarifNormalGeneral.value = "";
    tarifNormalBatterie.value = "";
    tarifNormalPoudre.value = "";
    tarifMaritimeGeneral.value = "";
tarifMaritimeBatterie.value = "";

    // Réinitialiser le bouton
    btnAjouterTransitaire.textContent =
        "💾 Enregistrer le transitaire";

    alert("Transitaire enregistré ou modifié avec succès !");
}

// ==========================================
// ÉLÉMENTS HTML
// ==========================================

const transport =
    document.getElementById("transport");

const marchandise =
    document.getElementById("marchandise");

const service =
    document.getElementById("service");

const blocService =
    document.getElementById("bloc-service");

const blocMarchandise = document.getElementById("bloc-marchandise");

// Sélecteur du transitaire
const selectTransitaire =
    document.getElementById("transitaire-selectionne");

const blocPoids =
    document.getElementById("bloc-poids");

const hauteur =
    document.getElementById("hauteur");

const longueur =
    document.getElementById("longueur");

const largeur =
    document.getElementById("largeur");

const poids =
    document.getElementById("poids");

const prixYuan =
    document.getElementById("prix-yuan");

const tauxYuan =
    document.getElementById("taux-yuan");

const tauxDollar =
    document.getElementById("taux-dollar");

const zoneTauxDollar =
    document.getElementById("zone-taux-dollar");

// ==========================================
// CHAMPS TARIFS PAR DÉFAUT
// ==========================================

const defautExpress =
    document.getElementById("defaut-express");

const defautNormalGeneral =
    document.getElementById("defaut-normal-general");

const defautNormalBatterie =
    document.getElementById("defaut-normal-batterie");

const defautNormalPoudre =
    document.getElementById("defaut-normal-poudre");

const defautMaritime =
    document.getElementById("defaut-maritime");

const btnEnregistrerTarifsDefaut =
    document.getElementById("btn-enregistrer-tarifs-defaut");

const boutonCalculer =
    document.getElementById("calculer");

const resultats =
    document.getElementById("resultats");

const choixEmballage =
    document.getElementById("choix-emballage");

// ==========================================
// CHAMPS GESTION DES TRANSITAIRES
// ==========================================

const nomNouveauTransitaire =
    document.getElementById("nom-nouveau-transitaire");

const tarifExpress =
    document.getElementById("tarif-express");

const tarifNormalGeneral =
    document.getElementById("tarif-normal-general");

const tarifNormalBatterie =
    document.getElementById("tarif-normal-batterie");

const tarifNormalPoudre =
    document.getElementById("tarif-normal-poudre");

const tarifMaritimeGeneral =
    document.getElementById("tarif-maritime-general");

const tarifMaritimeBatterie =
    document.getElementById("tarif-maritime-batterie");

const btnAjouterTransitaire =
    document.getElementById("btn-ajouter-transitaire");

const listeTransitaires =
    document.getElementById("liste-transitaires");

// ==========================================
// AFFICHER LES TARIFS PAR DÉFAUT
// ==========================================

function afficherTarifsParDefaut() {

    if (
        !defautExpress ||
        !defautNormalGeneral ||
        !defautNormalBatterie ||
        !defautNormalPoudre ||
        !defautMaritime
    ) {
        return;
    }

    defautExpress.value = TARIFS_AVION.express;

    defautNormalGeneral.value =
        TARIFS_AVION.normal_general;

    defautNormalBatterie.value =
        TARIFS_AVION.normal_batterie;

    defautNormalPoudre.value =
        TARIFS_AVION.normal_poudre;

    defautMaritime.value =
        TARIFS_MARITIME.unique;

}
// ==========================================
// ENREGISTRER LES TARIFS PAR DÉFAUT
// ==========================================

function enregistrerTarifsParDefaut() {

    const express = Number(defautExpress.value);

    const normalGeneral =
        Number(defautNormalGeneral.value);

    const normalBatterie =
        Number(defautNormalBatterie.value);

    const normalPoudre =
        Number(defautNormalPoudre.value);

    const maritime = Number(defautMaritime.value);

    // Vérifier les tarifs
    if (
        !express || express <= 0 ||
        !normalGeneral || normalGeneral <= 0 ||
        !normalBatterie || normalBatterie <= 0 ||
        !normalPoudre || normalPoudre <= 0 ||
        !maritime || maritime <= 0
    ) {

        alert("Veuillez saisir des tarifs valides et supérieurs à zéro.");

        return;
    }

    // Mettre à jour les tarifs actifs
    TARIFS_AVION = {
        express: express,
        normal_general: normalGeneral,
        normal_batterie: normalBatterie,
        normal_poudre: normalPoudre
    };

    TARIFS_MARITIME = {
        unique: maritime
    };

    // Sauvegarder dans le navigateur
    localStorage.setItem(
        CLE_TARIFS_DEFAUT,
        JSON.stringify({
            avion: TARIFS_AVION,
            maritime: TARIFS_MARITIME
        })
    );

    alert("Les tarifs par défaut ont été enregistrés avec succès !");

}
// ==========================================
// BOUTON ENREGISTRER LES TARIFS PAR DÉFAUT
// ==========================================

if (btnEnregistrerTarifsDefaut) {

    btnEnregistrerTarifsDefaut.addEventListener(
        "click",
        enregistrerTarifsParDefaut
    );

}
// Afficher les tarifs par défaut au démarrage
afficherTarifsParDefaut();
// ==========================================
// INITIALISER LE SÉLECTEUR TRANSITAIRE
// ==========================================

if (selectTransitaire) {

    afficherTransitaires();

    afficherListeTransitaires();

    // Récupérer le dernier transitaire sélectionné
    const dernierTransitaire =
        localStorage.getItem("calculateurTransitaireActifV1");

    // Restaurer le dernier choix
    const transitaireMemorise =
        transitaires.find(function (transitaire) {
            return transitaire.id === dernierTransitaire;
        });

    if (transitaireMemorise) {

        selectTransitaire.value = transitaireMemorise.id;

        transitaireActif = transitaireMemorise;

    } else {

        selectTransitaire.value = "defaut";

        transitaireActif = null;

    }

    // Enregistrer chaque nouveau choix
    selectTransitaire.addEventListener(
        "change",
        function () {

            const idSelectionne =
                selectTransitaire.value;

            transitaireActif =
                transitaires.find(function (transitaire) {
                    return transitaire.id === idSelectionne;
                }) || null;

            localStorage.setItem(
                "calculateurTransitaireActifV1",
                idSelectionne
            );

        }
    );

}

// ==========================================
// BOUTON ENREGISTRER TRANSITAIRE
// ==========================================

if (btnAjouterTransitaire) {

    btnAjouterTransitaire.addEventListener(
        "click",
        ajouterTransitaire
    );

}


// ==========================================
// AFFICHER / CACHER LES CHAMPS
// ==========================================

function mettreAJourTransport() {

    if (!transport) {
        return;
    }

    // Sélecteur réservé au transport maritime
    const blocMarchandiseMaritime =
        document.getElementById("bloc-marchandise-maritime");

    if (transport.value === "avion") {

        // Afficher le service avion
        if (blocService) {
            blocService.style.display = "block";
        }

        // Afficher ou cacher la marchandise selon le service
        if (blocMarchandise) {
            blocMarchandise.style.display =
                service && service.value === "normal"
                    ? "block"
                    : "none";
        }

        // Cacher le sélecteur maritime
        if (blocMarchandiseMaritime) {
            blocMarchandiseMaritime.hidden = true;
        }

        // Afficher le poids
        if (blocPoids) {
            blocPoids.style.display = "block";
        }

        // Cacher le taux dollar
        if (zoneTauxDollar) {
            zoneTauxDollar.style.display = "none";
        }

        if (tauxDollar) {
            tauxDollar.value = "";
        }

    } else {

        // Cacher le service avion
        if (blocService) {
            blocService.style.display = "none";
        }

        // Cacher la marchandise avion
        if (blocMarchandise) {
            blocMarchandise.style.display = "none";
        }

        // Afficher le sélecteur maritime
        if (blocMarchandiseMaritime) {
            blocMarchandiseMaritime.hidden = false;
        }

        // Cacher le poids
        if (blocPoids) {
            blocPoids.style.display = "none";
        }

        // Afficher le taux dollar
        if (zoneTauxDollar) {
            zoneTauxDollar.style.display = "block";
        }

    }

}

// ==========================================
// CALCUL POIDS VOLUMÉTRIQUE
// ==========================================
function calculerPoidsVolumetrique(
    typeEmballage = "carton"
) {

    const H =
        parseFloat(hauteur?.value) || 0;

    const L =
        parseFloat(longueur?.value) || 0;

    const l =
        parseFloat(largeur?.value) || 0;


    let marge = 0;


    switch (typeEmballage) {

        case "petit-sachet":
            marge = 1;
            break;

        case "sachet":
            marge = 1.5;
            break;

        case "enveloppe":
            marge = 2;
            break;

        case "petit-carton":
            marge = 2;
            break;

        case "carton":
            marge = 3;
            break;

                case "grand-carton":
            marge = 5;
            break;

        case "":
            marge = 0;
            break;

        default:
            marge = 3;
            break;
    }


    const hauteurColis =
        H + marge * 2;

    const longueurColis =
        L + marge * 2;

    const largeurColis =
        l + marge * 2;


    return (
        hauteurColis *
        longueurColis *
        largeurColis
    ) / 6000;

}


// ==========================================
// POIDS DE L'EMBALLAGE
// ==========================================

function obtenirPoidsEmballage(
    typeEmballage = "carton"
) {

    switch (typeEmballage) {

        case "petit-sachet":
            return 0.010;

        case "sachet":
            return 0.020;

        case "enveloppe":
            return 0.030;

        case "petit-carton":
            return 0.050;

        case "carton":
            return 0.150;

                case "grand-carton":
            return 0.300;

        case "":
            return 0;

        default:
            return 0.150;
    }

}


// ==========================================
// MARGE EMBALLAGE
// ==========================================

function obtenirMargeEmballage(
    typeEmballage = "carton"
) {

    switch (typeEmballage) {

        case "petit-sachet":
            return 1;

        case "sachet":
            return 1.5;

        case "enveloppe":
            return 2;

        case "petit-carton":
            return 2;

        case "carton":
            return 3;

                case "grand-carton":
            return 5;

        case "":
            return 0;

        default:
            return 3;
    }

}


// ==========================================
// CALCUL POIDS FACTURABLE
// ==========================================

function calculerPoidsFacturable(
    typeEmballage = "carton"
) {

    const poidsProduit =
        parseFloat(poids?.value) || 0;

console.log(
    "EMBALLAGE REÇU :",
    typeEmballage
);

console.log(
    "POIDS PRODUIT :",
    poidsProduit
);
    
    const poidsEmballage =
        obtenirPoidsEmballage(
            typeEmballage
        );


    const poidsReelColis =
        poidsProduit +
        poidsEmballage;


    const poidsVolumetrique =
        calculerPoidsVolumetrique(
            typeEmballage
        );


    return Math.max(
        poidsReelColis,
        poidsVolumetrique
    );

}

// ==========================================
// INFORMATIONS EMBALLAGE
// ==========================================

function calculerInformationsEmballage(
    type
) {

    const typeInfo =
        document.getElementById(
            "type-emballage-info"
        );

    const poidsInfo =
        document.getElementById(
            "poids-emballage-info"
        );

    const dimensionsInfo =
        document.getElementById(
            "dimensions-emballage-info"
        );

    const emballageInfo =
        document.getElementById(
            "emballage-recherche"
        );


    if (
        !type ||
        !typeInfo ||
        !poidsInfo ||
        !dimensionsInfo ||
        !emballageInfo
    ) {

        return;
    }


    const H =
        parseFloat(hauteur?.value) || 0;

    const L =
        parseFloat(longueur?.value) || 0;

    const l =
        parseFloat(largeur?.value) || 0;


    if (
        H <= 0 ||
        L <= 0 ||
        l <= 0
    ) {

        emballageInfo.textContent =
            "📦 EMBALLAGE : —";

        typeInfo.textContent =
            "🏷️ Type : Dimensions du produit nécessaires";

        poidsInfo.textContent =
            "⚖️ Poids emballage : —";

        dimensionsInfo.textContent =
            "📏 Dimensions emballage : —";

        return;
    }


    const marge =
        obtenirMargeEmballage(type);

    const poidsEmballage =
        obtenirPoidsEmballage(type);

    let nomEmballage =
        "Carton";

    switch (type) {

    case "petit-sachet":
        nomEmballage = "Sachet";
        break;

    case "petit-carton":
        nomEmballage = "Carton";
        break;

}   

    const emballageDejaApplique =
    window.emballageDejaApplique === true;

const hauteurEmballage =
    emballageDejaApplique
        ? H
        : H + marge * 2;

const longueurEmballage =
    emballageDejaApplique
        ? L
        : L + marge * 2;

const largeurEmballage =
    emballageDejaApplique
        ? l
        : l + marge * 2;

    emballageInfo.textContent =
        "📦 EMBALLAGE : " +
        nomEmballage;

    typeInfo.textContent =
        "🏷️ Type : " +
        nomEmballage;


    poidsInfo.textContent =
        "⚖️ Poids emballage : " +
        poidsEmballage.toFixed(3) +
        " kg";


    dimensionsInfo.textContent =
        "📏 Dimensions emballage : " +
        hauteurEmballage.toFixed(2) +
        " × " +
        longueurEmballage.toFixed(2) +
        " × " +
        largeurEmballage.toFixed(2) +
        " cm";

}


// ==========================================
// APPLIQUER LES DIMENSIONS DE L'EMBALLAGE
// ==========================================

const btnAppliquerEmballage =
    document.getElementById(
        "btn-appliquer-emballage"
    );

if (btnAppliquerEmballage) {

    btnAppliquerEmballage.addEventListener(
        "click",
        function () {

            const type =
                choixEmballage?.value;

            if (!type) {
                alert("Veuillez sélectionner un emballage.");
                return;
            }

            const H =
                parseFloat(hauteur?.value) || 0;

            const L =
                parseFloat(longueur?.value) || 0;

            const l =
                parseFloat(largeur?.value) || 0;

            const poidsProduit =
                parseFloat(poids?.value) || 0;

            if (H <= 0 || L <= 0 || l <= 0) {
                alert("Veuillez d'abord renseigner les dimensions du produit.");
                return;
            }
           
            const marge =
                obtenirMargeEmballage(type);

            const poidsEmballage =
                obtenirPoidsEmballage(type);

            // Calcul des dimensions finales du colis
const hauteurEmballage =
    H + marge * 2;

const longueurEmballage =
    L + marge * 2;

const largeurEmballage =
    l + marge * 2;

// Calcul du poids volumétrique final
const poidsVolumetriqueFinal =
    (
        hauteurEmballage *
        longueurEmballage *
        largeurEmballage
    ) / 6000;

// Vérifier si le poids actuel est une estimation volumétrique
const poidsEstime =
    window.poidsEstimeVolumetrique === true;

// Calcul du poids réel emballé
const poidsReelEmballage =
    poidsEstime || poidsProduit <= 0
        ? 0
        : poidsProduit + poidsEmballage;

// Poids facturable final
const poidsTotal =
    Math.max(
        poidsReelEmballage,
        poidsVolumetriqueFinal
    );

            // Remplir les champs principaux
            hauteur.value =
                hauteurEmballage.toFixed(2);

            longueur.value =
                longueurEmballage.toFixed(2);

            largeur.value =
                largeurEmballage.toFixed(2);

            poids.value =
                poidsTotal.toFixed(3);

            // Signaler que l'emballage est déjà inclus
            window.emballageDejaApplique = true;

            // Actualiser les informations affichées
            calculerInformationsEmballage(type);

            // Actualiser le poids facturable
            const poidsFacturable =
                Math.max(
                    poidsTotal,
                    (
                        hauteurEmballage *
                        longueurEmballage *
                        largeurEmballage
                    ) / 6000
                );

            const affichagePoids =
                document.getElementById(
                    "poids-facturable-recherche"
                );

            if (affichagePoids) {
                affichagePoids.textContent =
                    "💰 Poids facturable : " +
                    poidsFacturable.toFixed(3) +
                    " kg";
            }

            alert("Les dimensions et le poids de l'emballage ont été appliqués !");
        }
    );

}

// ==========================================
// VOLUME MARITIME
// ==========================================

function calculerVolumeMaritime() {

    const H =
        parseFloat(hauteur?.value) || 0;

    const L =
        parseFloat(longueur?.value) || 0;

    const l =
        parseFloat(largeur?.value) || 0;


    return (
        H *
        L *
        l
    ) / 1000000;

}


// ==========================================
// DÉTECTION AUTOMATIQUE EMBALLAGE
// ==========================================

function detecterEmballageAutomatique(
    produit
) {

    const texte =
        (produit || "").toLowerCase();


    // Petits accessoires

    if (
        texte.includes("câble") ||
        texte.includes("cable") ||
        texte.includes("chargeur") ||
        texte.includes("écouteur") ||
        texte.includes("ecouteur") ||
        texte.includes("airpods") ||
        texte.includes("coque") ||
        texte.includes("étui") ||
        texte.includes("etui") ||
        texte.includes("adaptateur") ||
        texte.includes("montre") ||
        texte.includes("watch")
    ) {

        return "petit-sachet";

    }


    // Documents / petits objets plats

    if (
        texte.includes("document") ||
        texte.includes("livre") ||
        texte.includes("enveloppe") ||
        texte.includes("photo") ||
        texte.includes("papier") ||
        texte.includes("poster")
    ) {

        return "enveloppe";

    }


    // Gros produits

    if (
        texte.includes("ordinateur") ||
        texte.includes("pc portable") ||
        texte.includes("laptop") ||
        texte.includes("écran") ||
        texte.includes("ecran") ||
        texte.includes("moniteur") ||
        texte.includes("télévision") ||
        texte.includes("television") ||
        texte.includes("tv") ||
        texte.includes("imprimante") ||
        texte.includes("réfrigérateur") ||
        texte.includes("refrigerateur") ||
        texte.includes("micro-onde") ||
        texte.includes("micro onde")
    ) {

        return "grand-carton";

    }


    // Téléphones et tablettes

    if (
        texte.includes("iphone") ||
        texte.includes("ipad") ||
        texte.includes("smartphone") ||
        texte.includes("téléphone") ||
        texte.includes("telephone") ||
        texte.includes("samsung galaxy") ||
        texte.includes("galaxy") ||
        texte.includes("xiaomi") ||
        texte.includes("redmi") ||
        texte.includes("pixel") ||
        texte.includes("huawei") ||
        texte.includes("oppo") ||
        texte.includes("oneplus") ||
        texte.includes("realme") ||
        texte.includes("vivo") ||
        texte.includes("tablette")
    ) {

        return "carton";

    }


    // Chaussures

    if (
        texte.includes("chaussure") ||
        texte.includes("chaussures") ||
        texte.includes("sneaker") ||
        texte.includes("sneakers") ||
        texte.includes("basket") ||
        texte.includes("baskets") ||
        texte.includes("nike") ||
        texte.includes("adidas") ||
        texte.includes("puma") ||
        texte.includes("reebok") ||
        texte.includes("new balance") ||
        texte.includes("converse") ||
        texte.includes("asics") ||
        texte.includes("vans") ||
        texte.includes("jordan")
    ) {

        return "carton";

    }


    // Vêtements

    if (
        texte.includes("vêtement") ||
        texte.includes("vetement") ||
        texte.includes("chemise") ||
        texte.includes("pantalon") ||
        texte.includes("jean") ||
        texte.includes("robe") ||
        texte.includes("manteau") ||
        texte.includes("veste") ||
        texte.includes("pull") ||
        texte.includes("t-shirt") ||
        texte.includes("tee shirt")
    ) {

        return "sachet";

    }


    // Défaut

    return "carton";

}


// ==========================================
// EXTRAIRE LE MEILLEUR POIDS DU DIAGNOSTIC
// ==========================================

function extrairePoidsDiagnostic(
    diagnostic
) {

    if (
        !Array.isArray(diagnostic)
    ) {

        return null;
    }


    const candidats = [];


    diagnostic.forEach(function(item) {

        if (!item) {
            return;
        }


        const poidsTrouve =
            parseFloat(
                item.poids_trouve
            );


        if (
            Number.isFinite(poidsTrouve) &&
            poidsTrouve > 0
        ) {

            candidats.push({

                poids: poidsTrouve,

                produitTrouve:
                    item.produit_trouve === true,

                numero:
                    item.numero || 999

            });

        }

    });


    if (
        candidats.length === 0
    ) {

        return null;
    }


    // Priorité :
    // 1. Produit identifié
    // 2. Poids trouvé

    candidats.sort(function(a, b) {

        function score(x) {

            let valeur = 0;

            if (x.produitTrouve) {
                valeur += 10;
            }

            return valeur;
        }


        const difference =
            score(b) -
            score(a);


        if (
            difference !== 0
        ) {

            return difference;

        }


        return a.numero -
            b.numero;

    });


    return candidats[0].poids;

}


// ==========================================
// EXTRAIRE SOURCE DU DIAGNOSTIC
// ==========================================

function extraireSourceDiagnostic(
    diagnostic
) {

    if (
        !Array.isArray(diagnostic)
    ) {

        return null;
    }


    for (
        const item of diagnostic
    ) {

        if (!item) {
            continue;
        }


        if (
            item.poids_trouve !== null &&
            item.poids_trouve !== undefined
        ) {

            if (item.url) {

                return item.url;

            }

        }

    }


    return null;

}


// ==========================================
// BOUTON CALCULER
// ==========================================

if (boutonCalculer) {

    boutonCalculer.addEventListener(
        "click",
        function() {


            const H =
                parseFloat(
                    hauteur?.value
                );

            const L =
                parseFloat(
                    longueur?.value
                );

            const l =
                parseFloat(
                    largeur?.value
                );

            const P =
                parseFloat(
                    poids?.value
                );

            const prix =
                parseFloat(
                    prixYuan?.value
                );


            // Vérification dimensions

            if (
                !H ||
                H <= 0 ||
                !L ||
                L <= 0 ||
                !l ||
                l <= 0
            ) {

                resultats.innerHTML = `

                    <p>
                        ⚠️ <strong>
                        Veuillez renseigner correctement
                        la hauteur, la longueur
                        et la largeur.
                        </strong>
                    </p>

                `;

                return;
            }


            // Vérification poids avion

            if (
                transport.value === "avion" &&
                (!P || P <= 0)
            ) {

                resultats.innerHTML = `

                    <p>
                        ⚠️ <strong>
                        Veuillez renseigner
                        le poids réel.
                        </strong>
                    </p>

                `;

                return;
            }


            // Vérification prix

            if (
                !prix ||
                prix < 0
            ) {

                resultats.innerHTML = `

                    <p>
                        ⚠️ <strong>
                        Veuillez renseigner
                        le prix de la marchandise
                        en Yuan.
                        </strong>
                    </p>

                `;

                return;
            }


            const montantYuan =
                parseFloat(
                    prixYuan.value
                ) || 0;


            const tauxYuanUtilise =
                parseFloat(
                    tauxYuan.value
                ) ||
                TAUX_YUAN_AR_DEFAUT;


            const montantMarchandiseAR =
                montantYuan *
                tauxYuanUtilise;


            if (
                transport.value === "avion"
            ) {

                calculerAvion(
                    montantYuan,
                    montantMarchandiseAR
                );

            }

            else if (
                transport.value === "maritime"
            ) {

                calculerMaritime(
                    montantYuan,
                    montantMarchandiseAR
                );

            }

        }
    );

}

// ==========================================
// CALCUL AVION
// ==========================================

function calculerAvion(
    montantYuan,
    montantMarchandiseAR
) {

        // Tarifs avion du transitaire sélectionné ou tarifs par défaut
const tarifsAvionActifs =
    transitaireActif
        ? (
            transitaireActif.tarifsAvion ||
            transitaireActif.tarifs ||
            TARIFS_AVION
        )
        : TARIFS_AVION;
    
        const emballageDejaApplique =
        window.emballageDejaApplique === true;

    const poidsProduit =
        parseFloat(
            poids?.value
        ) || 0;

    const typeEmballageAuto =
        window.typeEmballageAuto !== undefined &&
        window.typeEmballageAuto !== null
            ? window.typeEmballageAuto
            : "petit-sachet";

    const poidsEmballage =
    emballageDejaApplique ||
    window.poidsEstimeVolumetrique === true
        ? 0
        : obtenirPoidsEmballage(
            typeEmballageAuto
        );

    const poidsReel =
        poidsProduit +
        poidsEmballage;

    const poidsVolumetrique =
        emballageDejaApplique
            ? (
                (parseFloat(hauteur?.value) || 0) *
                (parseFloat(longueur?.value) || 0) *
                (parseFloat(largeur?.value) || 0)
              ) / 6000
            : calculerPoidsVolumetrique(
                typeEmballageAuto
            );

    const poidsFacturable =
        Math.max(
            poidsReel,
            poidsVolumetrique
        );

    let tarif = 0;
let nomTarif = "";

    // ==========================================
    // SERVICE EXPRESS
    // ==========================================

    if (service.value === "express") {

        tarif = tarifsAvionActifs.express;

        nomTarif = "EXPRESS - Toutes marchandises";

        
    }

    // ==========================================
    // SERVICE NORMAL
    // ==========================================

    else if (service.value === "normal") {

        if (marchandise.value === "general") {

            tarif = tarifsAvionActifs.normal_general;

            nomTarif = "Marchandise générale - NORMAL";

            
        }

        else if (marchandise.value === "batterie") {

            tarif = tarifsAvionActifs.normal_batterie;

            nomTarif = "Marchandise avec batterie - NORMAL";

            
        }

        else if (marchandise.value === "poudre") {

            tarif = tarifsAvionActifs.normal_poudre;

            nomTarif = "Poudre / Liquide / Aimant - NORMAL";
            
        }

        else {

            alert("Veuillez sélectionner une marchandise valide.");

            return;

        }

    }

    else {

        alert("Veuillez sélectionner un service valide.");

        return;

    }

    // ==========================================
    // CALCUL DES FRAIS
    // ==========================================

    const fraisTransport =
        poidsFacturable *
        tarif;

    const total =
        fraisTransport +
        montantMarchandiseAR;

    // ==========================================
    // AFFICHAGE DES RÉSULTATS
    // ==========================================

    resultats.innerHTML = `

        <h3>
            ✈️ TRANSPORT : AVION
        </h3>

        <p>
            📦 Type :
            <strong>
                ${nomTarif}
            </strong>
        </p>

        <p>
            ⚖️ Poids réel :
            <strong>
                ${poidsReel.toFixed(2)}
                kg
            </strong>
        </p>

        <p>
            📦 Poids volumétrique :
            <strong>
                ${poidsVolumetrique.toFixed(2)}
                kg
            </strong>
        </p>

        <p>
            💰 Poids facturable :
            <strong>
                ${poidsFacturable.toFixed(2)}
                kg
            </strong>
        </p>

        <p>
            💵 Tarif :
            <strong>
                ${tarif.toLocaleString("fr-FR")}
                AR/kg
            </strong>
        </p>

        <p>
            🚚 Frais de transport :
            <strong>
                ${fraisTransport.toLocaleString("fr-FR")}
                AR
            </strong>
        </p>

        <hr>

        <p>
            💴 Prix marchandise :
            <strong>
                ${montantYuan.toLocaleString("fr-FR")}
                Yuan
            </strong>
        </p>

        <p>
            💰 Valeur marchandise :
            <strong>
                ${montantMarchandiseAR.toLocaleString("fr-FR")}
                AR
            </strong>
        </p>

        <hr>

        <p>
            🧾 TOTAL :
            <strong>
                ${total.toLocaleString("fr-FR")}
                AR
            </strong>
        </p>
       
    `;

}

// ==========================================
// CALCUL MARITIME
// ==========================================

function calculerMaritime(
    montantYuan,
    montantMarchandiseAR
) {

    const volume =
        calculerVolumeMaritime();

    // Type de marchandise maritime sélectionné
    const marchandiseMaritime =
        document.getElementById("marchandise-maritime");

    const typeMarchandise =
        marchandiseMaritime
            ? marchandiseMaritime.value
            : "general";

    // ==========================================
    // SÉLECTION DU TARIF MARITIME
    // ==========================================

    let tarif;
    let nomTarif;

    if (typeMarchandise === "batterie") {

        nomTarif =
            "Marchandise avec batterie";

        if (
            transitaireActif &&
            transitaireActif.tarifsMaritime
        ) {

            tarif =
                transitaireActif.tarifsMaritime.batterie;

        }

    } else {

        nomTarif =
            "Marchandise générale";

        if (
            transitaireActif &&
            transitaireActif.tarifsMaritime
        ) {

            tarif =
                transitaireActif.tarifsMaritime.general ??
                transitaireActif.tarifsMaritime.unique;

        } else if (
            transitaireActif &&
            transitaireActif.tarifs
        ) {

            tarif =
                transitaireActif.tarifs.maritime;

        } else {

            tarif =
                TARIFS_MARITIME.unique;

        }

    }

    // ==========================================
    // VÉRIFICATION DU TARIF
    // ==========================================

    tarif = Number(tarif);

    if (
        !Number.isFinite(tarif) ||
        tarif <= 0
    ) {

        resultats.innerHTML = `

            <p>
                ⚠️ Le tarif maritime pour
                <strong>
                    ${nomTarif}
                </strong>
                n'est pas renseigné.
            </p>

            <p>
                Veuillez vérifier les tarifs
                du transitaire sélectionné.
            </p>

        `;

        return;

    }

    // ==========================================
    // TAUX DOLLAR
    // ==========================================

    const tauxDollarUtilise =
        parseFloat(
            tauxDollar?.value
        ) || 0;

    if (
        tauxDollarUtilise <= 0
    ) {

        resultats.innerHTML = `

            <p>
                ⚠️ Veuillez saisir le
                <strong>
                    taux Dollar → AR
                </strong>
                avant de calculer.
            </p>

        `;

        return;

    }

    // ==========================================
    // CALCUL DES FRAIS
    // ==========================================

    const fraisDollar =
        volume *
        tarif;

    const fraisTransportAR =
        fraisDollar *
        tauxDollarUtilise;

    const total =
        fraisTransportAR +
        montantMarchandiseAR;

    // ==========================================
    // AFFICHAGE DES RÉSULTATS
    // ==========================================

    resultats.innerHTML = `

        <h3>
            🚢 TRANSPORT : MARITIME
        </h3>

        <p>
            📦 Type :
            <strong>
                ${nomTarif}
            </strong>
        </p>

        <p>
            📐 Volume :
            <strong>
                ${volume.toFixed(6)}
                m³
            </strong>
        </p>

        <p>
            💵 Tarif :
            <strong>
                ${tarif.toLocaleString("fr-FR")}
                $/m³
            </strong>
        </p>

        <p>
            🚢 Transport :
            <strong>
                ${fraisDollar.toLocaleString("fr-FR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 6
                })}
                $
            </strong>
        </p>

        <p>
            💱 Taux Dollar :
            <strong>
                ${tauxDollarUtilise.toLocaleString("fr-FR")}
                AR/$
            </strong>
        </p>

        <p>
            🚢 Transport en AR :
            <strong>
                ${fraisTransportAR.toLocaleString("fr-FR")}
                AR
            </strong>
        </p>

        <hr>

        <p>
            💴 Prix marchandise :
            <strong>
                ${montantYuan.toLocaleString("fr-FR")}
                Yuan
            </strong>
        </p>

        <p>
            💰 Valeur marchandise :
            <strong>
                ${montantMarchandiseAR.toLocaleString("fr-FR")}
                AR
            </strong>
        </p>

        <hr>

        <p>
            🧾 TOTAL :
            <strong>
                ${total.toLocaleString("fr-FR")}
                AR
            </strong>
        </p>

    `;

}


// ==========================================
// INITIALISATION TRANSPORT
// ==========================================

if (transport) {

    transport.addEventListener(
        "change",
        mettreAJourTransport
    );

    mettreAJourTransport();

}
// ==========================================
// CHANGEMENT MANUEL EMBALLAGE
// ==========================================

if (choixEmballage) {

    choixEmballage.addEventListener(
        "change",
        function() {

            const emballageChoisi =
                choixEmballage.value;
            
            window.emballageDejaApplique = false;

            console.log(
                "🔎 CHANGEMENT SELECT EMBALLAGE :",
                emballageChoisi
            );

            window.typeEmballageAuto =
                emballageChoisi;

            // Actualiser les informations de l'emballage
            calculerInformationsEmballage(
                emballageChoisi
            );

            // Vérifier si les dimensions sont disponibles
            const dimensionsDisponibles =
                hauteur &&
                longueur &&
                largeur &&
                parseFloat(hauteur.value) > 0 &&
                parseFloat(longueur.value) > 0 &&
                parseFloat(largeur.value) > 0;

            // Recalculer le poids facturable
            const poidsFacturable =
                dimensionsDisponibles
                    ? calculerPoidsFacturable(emballageChoisi)
                    : null;

            const poidsFacturableRecherche =
                document.getElementById(
                    "poids-facturable-recherche"
                );

            if (poidsFacturableRecherche) {

                poidsFacturableRecherche.textContent =
                    poidsFacturable !== null
                        ? "💰 Poids facturable : " +
                          poidsFacturable.toFixed(3) +
                          " kg"
                        : "💰 Poids facturable : Non calculable";

            }

        }
    );

}
// ==========================================
// RÉINITIALISER
// ==========================================

function reinitialiser() {

    if (hauteur) {
        hauteur.value = "";
    }

    if (longueur) {
        longueur.value = "";
    }

    if (largeur) {
        largeur.value = "";
    }

    if (poids) {
        poids.value = "";
    }

    if (prixYuan) {
        prixYuan.value = "";
    }

    if (tauxYuan) {
        tauxYuan.value = "670";
    }

    if (tauxDollar) {
        tauxDollar.value = "";
    }


    if (resultats) {
        resultats.innerHTML = "";
    } 

    window.typeEmballageAuto =
    "petit-sachet";


if (choixEmballage) {
    choixEmballage.value = "petit-sachet";
}

    const nomProduit =
        document.getElementById(
            "nom-produit"
        );


    if (nomProduit) {
        nomProduit.value = "";
    }


    const rechercheProduit =
        document.getElementById(
            "recherche-produit"
        );


    if (rechercheProduit) {
        rechercheProduit.value = "";
    }


    const apercuCapture =
        document.getElementById(
            "apercu-capture"
        );


    if (apercuCapture) {
        apercuCapture.innerHTML = "";
    }


    const captureProduit =
        document.getElementById(
            "capture-produit"
        );


    if (captureProduit) {
        captureProduit.value = "";
    }

}


// ==========================================
// NUMÉRO DE DEVIS
// ==========================================

let numeroDevis = 0;


// ==========================================
// AJOUTER UN DEVIS
// ==========================================

function ajouterDevis() {

    const nomProduit =
        document.getElementById(
            "nom-produit"
        );

    const resultatsElement =
        document.getElementById(
            "resultats"
        );

    const listeDevis =
        document.getElementById(
            "liste-devis"
        );


    if (
        !nomProduit ||
        !nomProduit.value.trim()
    ) {

        alert(
            "⚠️ Veuillez renseigner le nom du produit."
        );

        if (nomProduit) {
            nomProduit.focus();
        }

        return;
    }


    if (
        !resultatsElement ||
        !resultatsElement.innerText.trim()
    ) {

        alert(
            "⚠️ Veuillez d'abord effectuer un calcul."
        );

        return;
    }


    if (!listeDevis) {
        return;
    }


    numeroDevis++;


    const maintenant =
        new Date();


    const dateDevis =
        maintenant.toLocaleDateString(
            "fr-FR"
        );


    const texteResultat =
        resultatsElement.innerText
            .replace(
                /📅 Départ :[^\n]*/g,
                ""
            )
            .replace(
                /⏱️ Délai :[^\n]*/g,
                ""
            )
            .replace(
                /\n{2,}/g,
                "\n"
            )
            .trim();

    if (
        numeroDevis === 1
    ) {

        listeDevis.innerText =

`════════════════════════════════
         DEVIS EXPÉDITION
════════════════════════════════

Date : ${dateDevis}

1) 📦 Nom du produit : ${nomProduit.value.trim()}
${texteResultat}

`;

    }

    else {

        listeDevis.innerText +=

`────────────────────────────────
${numeroDevis}) 📦 Nom du produit : ${nomProduit.value.trim()}
${texteResultat}

`;

    }


    listeDevis.scrollTop =
        listeDevis.scrollHeight;


    localStorage.setItem(
        "devisExpedition",
        listeDevis.innerText
    );

}


// ==========================================
// EFFACER DEVIS
// ==========================================

function effacerDevis() {

    const listeDevis =
        document.getElementById(
            "liste-devis"
        );


    if (
        !listeDevis ||
        !listeDevis.innerText.trim()
    ) {

        alert(
            "ℹ️ Aucun devis à effacer."
        );

        return;
    }


    const confirmation =
        confirm(
            "⚠️ Voulez-vous vraiment effacer tous les devis ?"
        );


    if (!confirmation) {
        return;
    }


    listeDevis.innerText = "";


    numeroDevis = 0;


    localStorage.removeItem(
        "devisExpedition"
    );

}


// ==========================================
// COPIER DEVIS
// ==========================================

async function copierDevis() {

    const listeDevis =
        document.getElementById(
            "liste-devis"
        );


    if (
        !listeDevis ||
        !listeDevis.innerText.trim()
    ) {

        alert(
            "ℹ️ Aucun devis à copier."
        );

        return;
    }


    try {

        await navigator.clipboard.writeText(
            listeDevis.innerText.trim()
        );


        alert(
            "✅ Tous les devis ont été copiés."
        );

    }

    catch (erreur) {

        alert(
            "⚠️ Impossible de copier les devis."
        );


        console.error(erreur);

    }

}


// ==========================================
// IMPRIMER DEVIS
// ==========================================

function imprimerDevis() {

    const listeDevis =
        document.getElementById(
            "liste-devis"
        );


    if (
        !listeDevis ||
        !listeDevis.innerText.trim()
    ) {

        alert(
            "ℹ️ Aucun devis à imprimer."
        );

        return;
    }


    const contenuDevis =
        listeDevis.innerText.trim();


    const fenetreImpression =
        window.open(
            "",
            "_blank",
            "width=800,height=600"
        );


    if (!fenetreImpression) {

        alert(
            "⚠️ La fenêtre d'impression a été bloquée par le navigateur."
        );

        return;
    }


    fenetreImpression.document.write(`

<!DOCTYPE html>

<html>

<head>

<meta charset="UTF-8">

<title>Devis</title>

<style>

body {

    font-family:
        "Courier New",
        monospace;

    font-size: 14px;

    line-height: 1.4;

    white-space: pre-wrap;

    padding: 30px;

}

</style>

</head>

<body>

<div>
${contenuDevis}
</div>

</body>

</html>

`);


    fenetreImpression.document.close();


    fenetreImpression.focus();


    setTimeout(
        function() {

            fenetreImpression.print();

        },
        300
    );

}


// ==========================================
// AFFICHER / MASQUER DEVIS
// ==========================================

function afficherMasquerDevis() {

    const blocDevis =
        document.getElementById(
            "bloc-devis"
        );

    const boutonDevis =
        document.getElementById(
            "btnAfficherDevis"
        );


    if (!blocDevis) {
        return;
    }


    if (
        blocDevis.style.display === "none"
    ) {

        blocDevis.style.display =
            "block";


        if (boutonDevis) {

            boutonDevis.innerHTML =
                "📄 MASQUER LES DEVIS";

        }


        blocDevis.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

    else {

        blocDevis.style.display =
            "none";


        if (boutonDevis) {

            boutonDevis.innerHTML =
                "📄 DEVIS";

        }

    }

}


// ==========================================
// CHARGER DEVIS
// ==========================================

window.addEventListener(
    "DOMContentLoaded",
    function() {

        const listeDevis =
            document.getElementById(
                "liste-devis"
            );


        if (!listeDevis) {
            return;
        }


        const devisSauvegardes =
            localStorage.getItem(
                "devisExpedition"
            );


        if (
            devisSauvegardes &&
            devisSauvegardes.trim()
        ) {

            listeDevis.innerText =
                devisSauvegardes;


            const correspondances =
                devisSauvegardes.match(
                    /^\d+\) 📦 Nom du produit :/gm
                );


            if (correspondances) {

                numeroDevis =
                    correspondances.length;

            }

        }

    }
);

// =====================================================
// 📷 CAPTURE PRODUIT + OCR
// =====================================================

const captureProduit =
    document.getElementById("capture-produit");

const apercuCapture =
    document.getElementById("apercu-capture");

const etatRechercheProduit =
    document.getElementById("etat-recherche-produit");


if (captureProduit && apercuCapture) {

    captureProduit.addEventListener(
        "change",
        async function () {

            const fichier = this.files?.[0];

            if (!fichier) {
                return;
            }


            // ==========================================
            // VÉRIFICATION IMAGE
            // ==========================================

            if (!fichier.type.startsWith("image/")) {

                apercuCapture.innerHTML =
                    "<p>❌ Veuillez sélectionner une image.</p>";

                return;
            }


            // ==========================================
            // AFFICHER L'IMAGE
            // ==========================================

            const lecteur =
                new FileReader();

        lecteur.onload =
    function (e) {

        apercuCapture.innerHTML = `

            <div class="cadre-apercu-capture">

                <p>
                    📸 Capture sélectionnée :
                </p>

                <img
                    id="image-capture-produit"
                    src="${e.target.result}"
                    alt="Capture du produit"
                    style="
                        max-width:100%;
                        height:auto;
                        display:block;
                        margin:auto;
                    "
                >

                <br>

                <button
                    type="button"
                    id="analyser-capture">

                    🤖 ANALYSER LA CAPTURE

                </button>

                <br><br>

                <button
                    type="button"
                    id="supprimer-capture">

                    🗑️ SUPPRIMER LA CAPTURE

                </button>

            </div>

        `;

                    const boutonSupprimer =
                        document.getElementById(
                            "supprimer-capture"
                        );


                    if (boutonSupprimer) {

                        boutonSupprimer.addEventListener(
                            "click",
                            function () {

                                captureProduit.value = "";

                                apercuCapture.innerHTML = "";

                                if (etatRechercheProduit) {

                                    etatRechercheProduit.textContent =
                                        "";

                                }

                            }
                        );

                    }

                };


            lecteur.readAsDataURL(fichier);


            // ==========================================
            // VÉRIFIER TESSERACT
            // ==========================================

            if (
                typeof Tesseract === "undefined"
            ) {

                if (etatRechercheProduit) {

                    etatRechercheProduit.textContent =
                        "❌ Le système OCR n'est pas chargé.";

                }

                console.error(
                    "Tesseract.js non chargé."
                );

                return;
            }


            // ==========================================
            // DÉBUT OCR
            // ==========================================

            if (etatRechercheProduit) {

                etatRechercheProduit.textContent =
                    "🔎 Lecture du texte de la capture...";

            }


            try {

                const resultatOCR =
                    await Tesseract.recognize(
                        fichier,
                        "eng+fra",
                        {

                            logger: function (info) {

                                console.log(
                                    "OCR :",
                                    info
                                );


                                if (
                                    etatRechercheProduit &&
                                    info.status ===
                                        "recognizing text"
                                ) {

                                    const progression =
                                        Math.round(
                                            (info.progress || 0) *
                                            100
                                        );


                                    etatRechercheProduit.textContent =
                                        "🔎 Lecture de la capture : " +
                                        progression +
                                        "%";

                                }

                            }

                        }
                    );


                // ==========================================
                // TEXTE OCR
                // ==========================================

                const texteOCR =
                    resultatOCR.data.text
                        .replace(/\s+/g, " ")
                        .trim();


                console.log(
                    "================================="
                );

                console.log(
                    "TEXTE OCR :",
                    texteOCR
                );

                console.log(
                    "================================="
                );


                if (!texteOCR) {

                    if (etatRechercheProduit) {

                        etatRechercheProduit.textContent =
                            "⚠️ Aucun texte détecté dans la capture.";

                    }

                    return;
                }


                // ==========================================
                // REMPLIR LE CHAMP RECHERCHE
                // ==========================================

                const rechercheProduit =
                    document.getElementById(
                        "recherche-produit"
                    );


                if (rechercheProduit) {

                    rechercheProduit.value =
                        texteOCR;


                    rechercheProduit.dispatchEvent(
                        new Event(
                            "input",
                            {
                                bubbles: true
                            }
                        )
                    );

                }


                // ==========================================
                // ÉTAT FINAL
                // ==========================================

                if (etatRechercheProduit) {

                    etatRechercheProduit.innerHTML =
                        "✅ Texte détecté dans la capture.<br>" +
                        "🔎 Vérifiez le texte puis cliquez sur RECHERCHER.";

                }

            }
            catch (erreur) {

                console.error(
                    "Erreur OCR :",
                    erreur
                );


                if (etatRechercheProduit) {

                    etatRechercheProduit.textContent =
                        "❌ Impossible de lire le texte de la capture.";

                }

            }

        }
    );

}

// =====================================================
// RECHERCHE INFORMATIONS PRODUIT
// =====================================================

const btnRechercheProduit =
    document.getElementById(
        "btnRechercheProduit"
    );


if (btnRechercheProduit) {

    btnRechercheProduit.addEventListener(
        "click",
        async function() {


            const rechercheProduit =
                document.getElementById(
                    "recherche-produit"
                );

            const sourceProduit =
                document.getElementById(
                    "source-produit"
                );

            const poidsRecherche =
                document.getElementById(
                    "poids-recherche"
                );

            const dimensionsRecherche =
                document.getElementById(
                    "dimensions-recherche"
                );

            const etatRechercheProduit =
                document.getElementById(
                    "etat-recherche-produit"
                );

            const poidsFacturableRecherche =
                document.getElementById(
                    "poids-facturable-recherche"
                );

            const produitRechercheAffiche =
                document.getElementById(
                    "produit-recherche-info"
                );
            
            const modeleAffiche =
                document.getElementById(
                    "modele-recherche-info"
                );

            const statutAffiche =
                document.getElementById(
                    "statut-recherche-info"
                );
    
            // ==========================================
            // TEXTE DE RECHERCHE
            // ==========================================

            const texteRecherche =
                rechercheProduit
                    ? rechercheProduit.value.trim()
                    : "";


            if (
                texteRecherche === ""
            ) {

                if (sourceProduit) {

                    sourceProduit.textContent =
                        "🌐 Source : Aucune recherche";

                }


                if (poidsRecherche) {

                    poidsRecherche.textContent =
                        "⚖️ Poids réel trouvé : Non disponible";

                }


                if (dimensionsRecherche) {

                    dimensionsRecherche.textContent =
                        "📏 Dimensions trouvées : Non disponibles";

                }


                if (poidsFacturableRecherche) {

                    poidsFacturableRecherche.textContent =
                        "💰 Poids facturable : Non calculable";

                }


                if (produitRechercheAffiche) {

                    produitRechercheAffiche.textContent =
                        "📦 Produit recherché : —";

                }

                if (modeleAffiche) {

                    modeleAffiche.textContent =
                        "🏷️ Modèle : —";

                }


                if (statutAffiche) {

                    statutAffiche.textContent =
                        "ℹ️ Statut : —";

                }


                if (etatRechercheProduit) {

                    etatRechercheProduit.textContent =
                        "⚠️ Veuillez indiquer un produit ou un lien.";

                }


                return;
            }


            // ==========================================
            // AFFICHAGE IMMÉDIAT
            // ==========================================

            if (
                produitRechercheAffiche
            ) {

                produitRechercheAffiche.textContent =
                    "📦 Produit recherché : " +
                    texteRecherche;

            }


            if (
                etatRechercheProduit
            ) {

                etatRechercheProduit.textContent =
                    "🔎 Recherche en cours...";

            }

// ==========================================
// POINTURE
// ==========================================

const champPointure =
    document.getElementById("pointure");

const pointureRecherchee =
    champPointure
        ? champPointure.value.trim()
        : "";


// ==========================================
// CONSTRUCTION URL WORKER
// ==========================================

let urlAPI =
    URL_WORKER +
    "?produit=" +
    encodeURIComponent(
        texteRecherche
    );


if (pointureRecherchee) {

    urlAPI +=
        "&pointure=" +
        encodeURIComponent(
            pointureRecherchee
        );

}


console.log(
    "POINTURE :",
    pointureRecherchee || "Aucune"
);
            
            console.log(
                "========================================"
            );

            console.log(
                "RECHERCHE :",
                texteRecherche
            );

            console.log(
                "URL WORKER :",
                urlAPI
            );

            console.log(
                "========================================"
            );


            // ==========================================
            // APPEL WORKER
            // ==========================================

            try {

                const response =
                    await fetch(
                        urlAPI,
                        {
                            method: "GET",
                            cache: "no-store"
                        }
                    );


                if (
                    !response.ok
                ) {

                    throw new Error(
                        "Erreur HTTP " +
                        response.status
                    );

                }


                const donnees =
                    await response.json();


                console.log(
                    "RÉPONSE WORKER :",
                    donnees
                );


                if (
                    !donnees.succes
                ) {

                    throw new Error(
                        donnees.message ||
                        "Erreur lors de la recherche"
                    );

                }


                // ==========================================
                // SOURCE
                // ==========================================

                let sourceFinale =
                    donnees.source ||
                    null;


                if (
                    !sourceFinale
                ) {

                    sourceFinale =
                        extraireSourceDiagnostic(
                            donnees.diagnostic
                        );

                }


                if (
                    sourceProduit
                ) {

                    sourceProduit.textContent =
                        "🌐 Source : " +
                        (
                            sourceFinale ||
                            "Non disponible"
                        );

                }


                // ==========================================
                // PRODUIT
                // ==========================================

                if (
                    produitRechercheAffiche
                ) {

                    produitRechercheAffiche.textContent =
                        "📦 Produit recherché : " +
                        (
                            donnees.produit ||
                            texteRecherche
                        );

                }

                // ==========================================
                // MODÈLE
                // ==========================================

                if (
                    modeleAffiche
                ) {

                    modeleAffiche.textContent =
                        "🏷️ Modèle : " +
                        (
                            donnees.modele ||
                            "—"
                        );

                }

                // ==========================================
// POIDS
// ==========================================

let poidsTrouve =
    null;

let originePoids =
    "aucune";


// ==========================================
// 🌐 POIDS INTERNET
// ==========================================

if (
    donnees.poids_reel !== null &&
    donnees.poids_reel !== undefined
) {

    const valeur =
        parseFloat(
            String(
                donnees.poids_reel
            ).replace(",", ".")
        );


    if (
        Number.isFinite(valeur) &&
        valeur > 0
    ) {

        poidsTrouve =
            valeur;

        originePoids =
            "internet";

    }

}


// ==========================================
// 🔎 DIAGNOSTIC INTERNET
// ==========================================

if (
    poidsTrouve === null
) {

    const poidsDiagnostic =
        extrairePoidsDiagnostic(
            donnees.diagnostic
        );


    if (
        poidsDiagnostic !== null &&
        Number.isFinite(
            poidsDiagnostic
        ) &&
        poidsDiagnostic > 0
    ) {

        poidsTrouve =
            poidsDiagnostic;

        originePoids =
            "internet";

    }

}


// ==========================================
// 🤖 ESTIMATION IA
// ==========================================

if (
    poidsTrouve === null &&
    window.estimationIA &&
    window.estimationIA.poids !== null &&
    window.estimationIA.poidsType === "ESTIME"
) {

    const poidsEstimeIA =
        parseFloat(
            String(
                window.estimationIA.poids
            ).replace(",", ".")
        );


    if (
        Number.isFinite(
            poidsEstimeIA
        ) &&
        poidsEstimeIA > 0
    ) {

        poidsTrouve =
            poidsEstimeIA;

        originePoids =
            "ia_estime";

    }

}


// ==========================================
// 📊 AFFICHAGE DU POIDS
// ==========================================

if (
    poidsTrouve !== null
) {

    if (
        poidsRecherche
    ) {

        if (
            originePoids === "internet"
        ) {

            poidsRecherche.textContent =
                "⚖️ Poids réel trouvé : " +
                poidsTrouve.toFixed(3) +
                " kg";

        }

        else if (
            originePoids === "ia_estime"
        ) {

            const confiance =
                window.estimationIA &&
                window.estimationIA.poidsConfiance
                    ? window.estimationIA.poidsConfiance
                    : "faible";


            poidsRecherche.textContent =
                "🤖 Poids estimé par IA : " +
                poidsTrouve.toFixed(3) +
                " kg" +
                " — confiance " +
                confiance;

        }

    }

console.log(
    "🔴 POIDS TROUVÉ AVANT REMPLISSAGE :",
    poidsTrouve
);

console.log(
    "🔴 ORIGINE DU POIDS :",
    originePoids
);
    
    if (poids) {
    poids.value = poidsTrouve;

    console.log("🟢 POIDS MIS DANS LE CHAMP :", poids.value);
}

}

else {

    if (
        poidsRecherche
    ) {

        poidsRecherche.textContent =
            "⚖️ Poids : Non disponible";

    }

}

                // ==========================================
                // DÉTECTION EMBALLAGE
                // ==========================================

                const typeDetecte =
                    detecterEmballageAutomatique(
                        texteRecherche
                    );


                window.typeEmballageAuto =
                    typeDetecte;

                // ==========================================
// DIMENSIONS
// ==========================================

let dimensionsTrouvees =
    false;

let origineDimensions =
    "aucune";


// ==========================================
// 🌐 DIMENSIONS INTERNET
// ==========================================

if (
    donnees.dimensions
) {

    const h =
        parseFloat(
            String(
                donnees.dimensions.hauteur_cm
            ).replace(",", ".")
        );

    const lo =
        parseFloat(
            String(
                donnees.dimensions.longueur_cm
            ).replace(",", ".")
        );

    const la =
        parseFloat(
            String(
                donnees.dimensions.largeur_cm
            ).replace(",", ".")
        );


    if (
        Number.isFinite(h) &&
        Number.isFinite(lo) &&
        Number.isFinite(la) &&
        h > 0 &&
        lo > 0 &&
        la > 0
    ) {

        dimensionsTrouvees =
            true;

        origineDimensions =
            "internet";


        if (
            dimensionsRecherche
        ) {

            dimensionsRecherche.textContent =
                "📏 Dimensions réelles trouvées : " +
                h.toFixed(2) +
                " × " +
                lo.toFixed(2) +
                " × " +
                la.toFixed(2) +
                " cm";

        }


        if (hauteur) {
            hauteur.value =
                h;
        }

        if (longueur) {
            longueur.value =
                lo;
        }

        if (largeur) {
            largeur.value =
                la;
        }

    }

}


// ==========================================
// 🤖 DIMENSIONS ESTIMÉES PAR IA
// ==========================================

if (
    !dimensionsTrouvees &&
    window.estimationIA &&
    window.estimationIA.dimensions &&
    window.estimationIA.dimensionsType === "ESTIME"
) {

    const hIA =
        parseFloat(
            String(
                window.estimationIA.dimensions.hauteur_cm
            ).replace(",", ".")
        );

    const loIA =
        parseFloat(
            String(
                window.estimationIA.dimensions.longueur_cm
            ).replace(",", ".")
        );

    const laIA =
        parseFloat(
            String(
                window.estimationIA.dimensions.largeur_cm
            ).replace(",", ".")
        );


    if (
        Number.isFinite(hIA) &&
        Number.isFinite(loIA) &&
        Number.isFinite(laIA) &&
        hIA > 0 &&
        loIA > 0 &&
        laIA > 0
    ) {

        dimensionsTrouvees =
            true;

        origineDimensions =
            "ia_estime";


        const confiance =
            window.estimationIA.dimensionsConfiance ||
            "faible";

       if (
    dimensionsRecherche
) {

    dimensionsRecherche.innerHTML =
        "🤖 Dimensions estimées par IA : " +
        hIA.toFixed(2) +
        " × " +
        loIA.toFixed(2) +
        " × " +
        laIA.toFixed(2) +
        " cm" +
        " — confiance " +
        confiance +
        "<br><br>" +
        "<button type=\"button\" id=\"btnUtiliserDimensionsIA\">" +
        "📐 UTILISER LES DIMENSIONS SUGGÉRÉES" +
        "</button>";

const btnUtiliserDimensionsIA =
    document.getElementById(
        "btnUtiliserDimensionsIA"
    );


if (btnUtiliserDimensionsIA) {

    btnUtiliserDimensionsIA.addEventListener(
        "click",
        function () {

            // Remplir les dimensions du produit
            if (hauteur) {
                hauteur.value = hIA;
            }

            if (longueur) {
                longueur.value = loIA;
            }

            if (largeur) {
    largeur.value = laIA;
}

// Si le poids réel est absent,
// calculer le poids volumétrique des dimensions IA
const poidsActuel =
    parseFloat(poids?.value) || 0;

if (poidsActuel <= 0 && poids) {

    const poidsVolumetriqueIA =
        (hIA * loIA * laIA) / 6000;

    poids.value =
        poidsVolumetriqueIA.toFixed(3);

    window.poidsEstimeVolumetrique = true;

} else {

    window.poidsEstimeVolumetrique = false;

}

origineDimensions = "ia_estime";
window.emballageDejaApplique = false;

            // Récupérer l'emballage actuellement sélectionné
            const emballageChoisi =
                choixEmballage && choixEmballage.value !== ""
                    ? choixEmballage.value === "auto"
                        ? (window.typeEmballageAuto || "carton")
                        : choixEmballage.value
                    : "carton";

            // Actualiser les dimensions de l'emballage
            calculerInformationsEmballage(
                emballageChoisi
            );

            // Recalculer le poids facturable
            const poidsFacturable =
                calculerPoidsFacturable(
                    emballageChoisi
                );

            if (poidsFacturableRecherche) {

                poidsFacturableRecherche.textContent =
                    "💰 Poids facturable : " +
                    poidsFacturable.toFixed(3) +
                    " kg";

            }

            console.log(
                "DIMENSIONS IA UTILISÉES :",
                hIA,
                loIA,
                laIA
            );

        }
    );

}
           
}

    }

}


// ==========================================
// ❌ AUCUNE DIMENSION
// ==========================================

if (
    !dimensionsTrouvees &&
    dimensionsRecherche
) {

    dimensionsRecherche.textContent =
        "📏 Dimensions : Non disponibles";

}

                // ==========================================
                // CHOIX EMBALLAGE
                // ==========================================  
                let emballageFinal = "petit-sachet";

if (choixEmballage) {

    if (
        choixEmballage.value === "petit-sachet" ||
        choixEmballage.value === "petit-carton"
    ) {

        emballageFinal =
            choixEmballage.value;

    }

}

window.typeEmballageAuto =
    emballageFinal;

                // ==========================================
                // AFFICHER EMBALLAGE
                // ==========================================

                calculerInformationsEmballage(
                    emballageFinal
                );


                // ==========================================
                // POIDS FACTURABLE
                // ==========================================

                if (
                    poidsTrouve !== null &&
                    hauteur &&
                    longueur &&
                    largeur &&
                    parseFloat(hauteur.value) > 0 &&
                    parseFloat(longueur.value) > 0 &&
                    parseFloat(largeur.value) > 0
                ) {

                    const poidsFacturable =
                        calculerPoidsFacturable(
                            emballageFinal
                        );


                    if (
                        poidsFacturableRecherche
                    ) {

                        poidsFacturableRecherche.textContent =
                            "💰 Poids facturable : " +
                            poidsFacturable.toFixed(3) +
                            " kg";

                    }

                }

                else {

                    if (
                        poidsFacturableRecherche
                    ) {

                        poidsFacturableRecherche.textContent =
                            "💰 Poids facturable : Non calculable";

                    }

                }


                // ==========================================
                // STATUT
                // ==========================================

                if (
                    statutAffiche
                ) {

                    statutAffiche.textContent =
                        "ℹ️ Statut : " +
                        (
                            donnees.statut ||
                            (
                                poidsTrouve !== null
                                    ? "Informations trouvées"
                                    : "Poids non trouvé"
                            )
                        );

                }


                // ==========================================
                // ÉTAT FINAL
                // ==========================================

                if (
                    etatRechercheProduit
                ) {

                    if (
                        poidsTrouve !== null
                    ) {

                        etatRechercheProduit.textContent =
                            "✅ Recherche effectuée pour : " +
                            texteRecherche;

                    }

                    else {

                        etatRechercheProduit.textContent =
                            "⚠️ Produit trouvé, mais poids non disponible.";

                    }

                }


                console.log(
                    "POIDS FINAL UTILISÉ :",
                    poidsTrouve
                );

                console.log(
                    "EMBALLAGE FINAL :",
                    emballageFinal
                );

                console.log(
                    "SOURCE FINALE :",
                    sourceFinale
                );

            }


            catch (erreur) {

                console.error(
                    "Erreur recherche produit :",
                    erreur
                );


                if (
                    sourceProduit
                ) {

                    sourceProduit.textContent =
                        "🌐 Source : Erreur";

                }


                if (
                    poidsRecherche
                ) {

                    poidsRecherche.textContent =
                        "⚖️ Poids réel trouvé : Non disponible";

                }


                if (
                    dimensionsRecherche
                ) {

                    dimensionsRecherche.textContent =
                        "📏 Dimensions trouvées : Non disponibles";

                }


                if (
                    poidsFacturableRecherche
                ) {

                    poidsFacturableRecherche.textContent =
                        "💰 Poids facturable : Non calculable";

                }


                if (
                    etatRechercheProduit
                ) {

                    etatRechercheProduit.textContent =
                        "❌ Impossible d'effectuer la recherche.";

                }

            }

        }
    );

}

// =====================================================
// 🤖 ANALYSE IA DE LA CAPTURE
// =====================================================

document.addEventListener(
    "click",
    async function(event) {

        // Vérifier que le clic vient bien
        // du bouton ANALYSER LA CAPTURE

        if (
            !event.target ||
            event.target.id !== "analyser-capture"
        ) {
            return;
        }


        // ==========================================
        // RÉCUPÉRER LES ÉLÉMENTS
        // ==========================================

        const boutonAnalyse =
            event.target;

        const imageCapture =
            document.getElementById(
                "image-capture-produit"
            );

        const etatRechercheProduit =
            document.getElementById(
                "etat-recherche-produit"
            );

        const rechercheProduit =
            document.getElementById(
                "recherche-produit"
            );


        // ==========================================
        // VÉRIFICATION IMAGE
        // ==========================================

        if (
            !imageCapture ||
            !imageCapture.src
        ) {

            if (etatRechercheProduit) {

                etatRechercheProduit.textContent =
                    "⚠️ Aucune capture à analyser.";

            }

            return;
        }


        // ==========================================
        // ÉTAT DU BOUTON
        // ==========================================

        boutonAnalyse.disabled = true;

        boutonAnalyse.textContent =
            "🤖 ANALYSE IA EN COURS...";


        if (etatRechercheProduit) {

            etatRechercheProduit.textContent =
                "🤖 L'IA analyse visuellement le produit...";

        }


        try {

            // ==========================================
            // ENVOYER L'IMAGE AU WORKER
            // ==========================================

            const response =
                await fetch(
                    URL_WORKER +
                    "analyser-image",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({
                                image:
                                    imageCapture.src
                            })
                    }
                );


            // ==========================================
            // VÉRIFIER RÉPONSE HTTP
            // ==========================================

            if (!response.ok) {

                throw new Error(
                    "Erreur HTTP " +
                    response.status
                );

            }


            // ==========================================
            // RÉCUPÉRER RÉSULTAT
            // ==========================================

            const donnees =
                await response.json();


            console.log(
                "========================================"
            );

            console.log(
                "🤖 RÉSULTAT ANALYSE IA :",
                donnees
            );

            console.log(
                "========================================"
            );


            if (
                !donnees.succes
            ) {

                throw new Error(
                    donnees.message ||
                    "L'analyse IA a échoué."
                );

            }


            // ==========================================
            // EXTRAIRE LA RÉPONSE DE L'IA
            // ==========================================

            let analyse = "";

if (
    donnees.analyse &&
    donnees.analyse.choices &&
    donnees.analyse.choices.length > 0 &&
    donnees.analyse.choices[0].message &&
    typeof donnees.analyse.choices[0].message.content ===
        "string"
) {

    analyse =
        donnees.analyse
            .choices[0]
            .message
            .content;

}
else if (
    donnees.analyse &&
    typeof donnees.analyse.response ===
        "string"
) {

    analyse =
        donnees.analyse.response;

}
else if (
    donnees.analyse &&
    typeof donnees.analyse.result ===
        "string"
) {

    analyse =
        donnees.analyse.result;

}
else if (
    typeof donnees.analyse ===
        "string"
) {

    analyse =
        donnees.analyse;

}
else {

    analyse =
        "";

}

            analyse =
    String(analyse || "")
        .trim();


// ======================================================
// 📦 RÉCUPÉRATION DES ESTIMATIONS IA
// ======================================================

function extraireChampIA(texte, nomChamp) {

    const nomEchappe =
        nomChamp.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const regex =
        new RegExp(
            "^" +
            nomEchappe +
            "\\s*:\\s*(.*)$",
            "im"
        );

    const match = texte.match(regex);

    return match
        ? match[1].trim()
        : "";
}

           const poidsIA =
    extraireChampIA(analyse, "POIDS");


// ======================================================
// ⚖️ NORMALISATION DU POIDS IA
// ======================================================

function normaliserPoidsIAFrontend(valeur) {

    if (
        valeur === null ||
        valeur === undefined
    ) {
        return null;
    }

    let texte =
        String(valeur)
            .trim()
            .toLowerCase()
            .replace(",", ".");

    if (
        !texte ||
        texte === "inconnu"
    ) {
        return null;
    }

    const nombre =
        parseFloat(
            texte.replace(/[^\d.-]/g, "")
        );

    if (
        !Number.isFinite(nombre) ||
        nombre <= 0
    ) {
        return null;
    }

    // Si Gemma précise les grammes
    if (
        texte.includes("g") &&
        !texte.includes("kg")
    ) {
        return nombre / 1000;
    }

    // Si Gemma renvoie une valeur
    // manifestement trop grande pour un produit
    if (nombre > 50) {

        // Exemple :
        // 700 = 700 g = 0,700 kg
        // 800 = 800 g = 0,800 kg

        if (
            nombre >= 100 &&
            nombre <= 10000
        ) {
            return nombre / 1000;
        }

        return null;
    }

    return nombre;
} 

const poidsTypeIA =
    extraireChampIA(analyse, "POIDS_TYPE")
        .toUpperCase();

const poidsConfianceIA =
    extraireChampIA(analyse, "POIDS_CONFIANCE");


const longueurIA =
    parseFloat(
        extraireChampIA(
            analyse,
            "LONGUEUR_CM"
        )
    );

const largeurIA =
    parseFloat(
        extraireChampIA(
            analyse,
            "LARGEUR_CM"
        )
    );

const hauteurIA =
    parseFloat(
        extraireChampIA(
            analyse,
            "HAUTEUR_CM"
        )
    );


const dimensionsTypeIA =
    extraireChampIA(
        analyse,
        "DIMENSIONS_TYPE"
    ).toUpperCase();


const dimensionsConfianceIA =
    extraireChampIA(
        analyse,
        "DIMENSIONS_CONFIANCE"
    );


// ======================================================
// 💾 STOCKAGE DES DONNÉES IA
// ======================================================

window.estimationIA = {

    poids:
    normaliserPoidsIAFrontend(
        poidsIA
    ),

    poidsType:
        poidsTypeIA || "INCONNU",

    poidsConfiance:
        poidsConfianceIA || "faible",

    dimensions: {

        longueur_cm:
            Number.isFinite(longueurIA)
                ? longueurIA
                : null,

        largeur_cm:
            Number.isFinite(largeurIA)
                ? largeurIA
                : null,

        hauteur_cm:
            Number.isFinite(hauteurIA)
                ? hauteurIA
                : null
    },

    dimensionsType:
        dimensionsTypeIA || "INCONNU",

    dimensionsConfiance:
        dimensionsConfianceIA || "faible"
};


// ======================================================
// 🧪 DIAGNOSTIC
// ======================================================

console.log(
    "🤖 DONNÉES IA :",
    window.estimationIA
);


// ==========================================
// AUCUNE ANALYSE
// ==========================================

if (!analyse) {

    if (etatRechercheProduit) {

                    etatRechercheProduit.textContent =
                        "⚠️ L'IA n'a pas pu identifier le produit.";

                }

                return;
            }


            // ==========================================
            // AFFICHER LE RÉSULTAT
            // ==========================================

            if (etatRechercheProduit) {

                etatRechercheProduit.innerHTML =
                    "🤖 <strong>Analyse IA :</strong><br>" +
                    analyse.replace(
                        /\n/g,
                        "<br>"
                    );

            }


            // ==========================================
            // REMPLIR LA RECHERCHE
            // ==========================================
            //
            // IMPORTANT :
            // Pour cette première étape, nous affichons
            // le résultat mais nous NE lançons PAS encore
            // automatiquement la recherche produit.
            //
            // Nous allons d'abord vérifier exactement
            // ce que l'IA retourne sur une vraie capture.
            //
            // ==========================================

           // =====================================================
// 🔎 CONSTRUCTION DE LA RECHERCHE À PARTIR DE L'IA
// =====================================================

if (rechercheProduit) {

    const lignesAnalyse =
        analyse.split("\n");

    const informationsRecherche = [];

    lignesAnalyse.forEach(function(ligne) {

        const partie =
            ligne.split(":");

        if (partie.length < 2) {
            return;
        }

        const champ =
            partie[0]
                .trim()
                .toUpperCase();

        const valeur =
            partie
                .slice(1)
                .join(":")
                .trim();

        if (
    !valeur ||
    valeur === "Non identifié" ||
    valeur === "Non identifiée" ||
    valeur === "Aucun" ||
    valeur === "Aucune" ||
    valeur === "À RECHERCHER"
) {
    return;
}

        const champsUtiles = [
    "TYPE_PRODUIT",
    "MARQUE",
    "MODELE",
    "REFERENCE",
    "MOTIF",
    "PERSONNAGES",
    "COULEUR"
];

        if (
            champsUtiles.includes(champ)
        ) {
            informationsRecherche.push(
                valeur
            );
        }

    });

    const requeteRecherche =
        informationsRecherche.join(" ");

// =====================================================
// ✂️ NETTOYAGE DE LA REQUÊTE
// =====================================================

const requeteRecherchePropre =
    requeteRecherche
        .replace(/\s+/g, " ")
        .trim();

rechercheProduit.value =
    requeteRecherchePropre;

console.log(
    "🔎 REQUÊTE DE RECHERCHE IA :",
    requeteRecherchePropre
);


// =====================================================
// 🔎 LANCER AUTOMATIQUEMENT LA RECHERCHE
// =====================================================

if (
    requeteRecherchePropre &&
    btnRechercheProduit
) {

    console.log(
        "🚀 Lancement automatique de la recherche..."
    );

    btnRechercheProduit.click();

}           
}
        }

        catch (erreur) {

            console.error(
                "❌ Erreur analyse IA :",
                erreur
            );


            if (etatRechercheProduit) {

                etatRechercheProduit.textContent =
                    "❌ Impossible d'analyser la capture avec l'IA.";
            }

        }

        finally {

            // ==========================================
            // RÉACTIVER LE BOUTON
            // ==========================================

            boutonAnalyse.disabled =
                false;

            boutonAnalyse.textContent =
                "🤖 ANALYSER LA CAPTURE";

        }

    }
);
