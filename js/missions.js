// Scénario complet des 7 Nuits de Seven Nights at Shadowstrip
window.NightMissions = (function () {
  const MISSIONS = {
    1: {
      subtitle: 'Dossiers sur les animatroniques',
      itemLabel: 'Dossiers Animatroniques',
      items: [
        {
          id: 'n1-1', kind: 'dossier',
          title: 'Dossier #01 — Shadowstrip',
          body: "Shadowstrip est un chat tigré robotique très rapide. Astuce : braque ta lampe torche dans ses yeux pour l'éblouir et le ralentir !",
          x: -4.6, y: 0.94, z: -5.2
        },
        {
          id: 'n1-2', kind: 'dossier',
          title: 'Dossier #02 — Jazzy',
          body: "Jazzy est le pingouin musicien au saxophone doré. Il repère facilement le bruit : évite de courir quand tu entends son saxo !",
          x: -7.5, y: 0.85, z: -15.5, pedestal: true
        },
        {
          id: 'n1-3', kind: 'dossier',
          title: 'Dossier #03 — Buddy',
          body: "Buddy est le chien robotique à la main métallique. Il patrouille autour de la salle d'arcade, mais ton masque le trompe facilement.",
          x: -17.4, y: 0.85, z: 9.8, pedestal: true
        },
        {
          id: 'n1-4', kind: 'dossier',
          title: 'Dossier #04 — Gravy',
          body: "Gravy est le cochon cuisinier armé d'un couteau. Il rôde dans la cuisine et les couloirs Est. Utilise les caméras [V] ou les casiers !",
          x: 18.2, y: 0.98, z: -1.5
        }
      ]
    },
    2: {
      subtitle: 'Informations sur la pizzeria',
      itemLabel: 'Dossiers Pizzeria',
      items: [
        {
          id: 'n2-1', kind: 'dossier',
          title: 'Archive #01 — Pizzeria Abandonnée',
          body: "Cette pizzeria a été abandonnée du jour au lendemain après des événements inquiétants. Plus personne n'ose y entrer la nuit.",
          x: 4.6, y: 0.94, z: 1.2
        },
        {
          id: 'n2-2', kind: 'dossier',
          title: 'Archive #02 — Les Animatroniques',
          body: "Avant la fermeture, il y avait des animatroniques sur scène pour divertir les clients : Shadowstrip, Jazzy, Buddy et Gravy.",
          x: -7.5, y: 0.85, z: -15.5, pedestal: true
        },
        {
          id: 'n2-3', kind: 'dossier',
          title: 'Archive #03 — Leur Chef : Sprint Rap',
          body: "Des notes cachées révèlent que les animatroniques ne sont pas seuls : leur véritable chef s'appelle SPRINT RAP.",
          x: 18.2, y: 0.98, z: -1.5
        },
        {
          id: 'n2-4', kind: 'dossier',
          title: 'Archive #04 — Le Secret des Enfants',
          body: "Vérité glaçante : à la base, ces animatroniques étaient des enfants... Ils sont coincés à l'intérieur des robots !",
          x: -18.0, y: 0.85, z: -16.0, pedestal: true
        }
      ]
    },
    3: {
      subtitle: 'Informations sur Sprint Rap',
      itemLabel: 'Dossiers Sprint Rap',
      items: [
        {
          id: 'n3-1', kind: 'dossier',
          title: 'Enquête #01 — Sprint Rap est Père',
          body: "Dossier personnel : avant de sombrer dans la folie, Sprint Rap était un père de famille.",
          x: -4.6, y: 0.94, z: 1.2
        },
        {
          id: 'n3-2', kind: 'dossier',
          title: 'Enquête #02 — Un Scientifique Fou',
          body: "Sprint Rap est en réalité un scientifique fou qui faisait des expériences interdites dans l'arrière-salle de la pizzeria.",
          x: -17.4, y: 0.85, z: 9.8, pedestal: true
        },
        {
          id: 'n3-3', kind: 'dossier',
          title: 'Enquête #03 — Les Kidnappings',
          body: "C'est Sprint Rap qui a kidnappé les enfants pour les enfermer dans les animatroniques !",
          x: -18.0, y: 0.85, z: -16.0, pedestal: true
        },
        {
          id: 'n3-4', kind: 'dossier',
          title: 'Enquête #04 — Manipulés malgré eux',
          body: "Les animatroniques ne sont pas méchants au fond : c'est Sprint Rap qui les manipule et les force à attaquer !",
          x: 18.2, y: 0.98, z: -1.5
        }
      ]
    },
    4: {
      subtitle: 'Ce qui tue les animatroniques',
      itemLabel: 'Dossiers Points Faibles',
      items: [
        {
          id: 'n4-1', kind: 'dossier',
          title: "Point Faible #01 — L'Eau",
          body: "L'eau provoque un énorme court-circuit dans les circuits électriques des animatroniques et les blesse gravement !",
          x: 18.2, y: 0.98, z: -1.5
        },
        {
          id: 'n4-2', kind: 'dossier',
          title: 'Point Faible #02 — Couper les Câbles',
          body: "En coupant les câbles de leur système avec une scie, on peut endommager leur endosquelette et les ralentir.",
          x: -18.0, y: 0.85, z: -16.0, pedestal: true
        },
        {
          id: 'n4-3', kind: 'dossier',
          title: 'Point Faible #03 — Les Pièges (Trous)',
          body: "Des pièges comme des trous creusés sur leur chemin permettent de les faire tomber et de casser leurs systèmes.",
          x: -17.4, y: 0.85, z: 9.8, pedestal: true
        },
        {
          id: 'n4-4', kind: 'dossier',
          title: 'Point Faible #04 — Sprint Rap',
          body: "Puisque c'est Sprint Rap qui les commande tous, il faudra aussi l'affronter et le neutraliser pour libérer la pizzeria !",
          x: 4.6, y: 0.94, z: -5.2
        }
      ]
    },
    5: {
      subtitle: "Plans d'arme et de pièges",
      itemLabel: 'Plans Secrets',
      items: [
        {
          id: 'n5-1', kind: 'dossier',
          title: "Plan #01 — L'Invention d'une Arme",
          body: "Plan de fabrication : combiner un pistolet à eau haute pression (court-circuit) et une scie coupe-câbles pour combattre les animatroniques !",
          x: -18.0, y: 0.85, z: -16.0, pedestal: true
        },
        {
          id: 'n5-2', kind: 'dossier',
          title: 'Plan #02 — Pièges à Faire',
          body: "Plan de pièges : utiliser une pelle pour creuser des trous camouflés dans le sol de la pizzeria afin de piéger les animatroniques et Sprint Rap !",
          x: 18.2, y: 0.98, z: -1.5
        }
      ]
    },
    6: {
      subtitle: 'Récupérer les matériaux',
      itemLabel: 'Matériaux',
      items: [
        {
          id: 'n6-1', kind: 'watergun',
          title: 'Matériau #01 — Pistolet à eau',
          body: "Tu as trouvé le Pistolet à eau haute pression ! Il servira à court-circuiter les animatroniques lors de la Nuit 7.",
          x: -17.4, y: 0.9, z: 9.8, pedestal: true
        },
        {
          id: 'n6-2', kind: 'saw',
          title: 'Matériau #02 — Scie coupe-câbles',
          body: "Tu as trouvé la Scie métallique ! Elle permettra de trancher les câbles du système des animatroniques.",
          x: -18.0, y: 0.9, z: -16.0, pedestal: true
        },
        {
          id: 'n6-3', kind: 'shovel',
          title: 'Matériau #03 — Pelle (pour creuser des trous)',
          body: "Tu as trouvé la Pelle ! Tu pourras creuser des trous piégés sur le passage de Sprint Rap et des animatroniques !",
          x: 18.2, y: 1.0, z: -1.5
        }
      ]
    },
    7: {
      subtitle: 'Combat Final contre Sprint Rap !',
      itemLabel: 'Boss Final',
      isBossNight: true,
      items: []
    }
  };

  function get(night) {
    return MISSIONS[night] || MISSIONS[1];
  }

  return { get };
})();
