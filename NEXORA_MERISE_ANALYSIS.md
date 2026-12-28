# Analyse MERISE 2 — NEXORA

## 1. Présentation fonctionnelle du système

### 1.1 Finalité

NEXORA est une place de marché électronique mettant en relation des acheteurs, appelés Shoppers, avec des vendeurs indépendants, appelés Sellers.

Le système permet :

- de consulter publiquement les boutiques, catégories, produits, variantes et avis ;
- de créer et gérer un compte ;
- de gérer les profils d'achat et de vente ;
- de créer et gérer des boutiques ;
- de publier des produits et des variantes ;
- de gérer les catégories de produits ;
- de gérer les adresses de livraison ;
- de constituer un panier ;
- d'aimer des produits ;
- de suivre des boutiques ;
- de passer des commandes ;
- de déclarer des paiements ;
- de suivre les commandes ;
- d'évaluer les produits achetés ;
- d'échanger avec un assistant marchand à partir du catalogue.

### 1.2 Périmètre métier

Le périmètre couvert comprend les opérations réalisées avant, pendant et après l'achat :

1. identification d'un utilisateur ;
2. recherche de l'offre ;
3. constitution du choix d'achat ;
4. sélection de l'adresse ;
5. passage de commande ;
6. gestion du stock ;
7. demande de paiement ;
8. préparation et suivi de commande ;
9. avis sur les produits ;
10. relation avec les boutiques et les assistants commerciaux.

La consultation du catalogue est publique. Les opérations personnelles, commerciales ou administratives sont réservées aux acteurs autorisés.

## 2. Acteurs et responsabilités

| Acteur | Responsabilités |
|---|---|
| Visiteur | Consulter les boutiques, catégories, produits, variantes et avis publics ; créer un compte ; s'identifier. |
| Utilisateur connecté | Accéder à ses fonctions personnelles ; ouvrir une conversation ; échanger avec l'assistant marchand. |
| Shopper | Gérer son profil ; enregistrer ses adresses ; constituer son panier ; aimer des produits ; suivre des boutiques ; passer des commandes ; consulter ses achats ; déclarer un paiement ; demander l'annulation ou suivre une commande ; laisser un avis si l'éligibilité est vérifiée. |
| Seller | Gérer ses boutiques ; gérer les catégories qu'il peut publier ; publier et modifier les produits ; gérer les variantes et les stocks ; gérer les propriétaires autorisés ; consulter et traiter les commandes concernées. |
| Propriétaire de boutique | Agir comme Seller pour une boutique déterminée : modifier les informations, gérer les offres, les catégories, les propriétaires autorisés et les commandes liées. |
| Assistant marchand | Proposer des réponses et des suggestions sur la base du catalogue et de l'historique de conversation. |
| Prestataire de paiement | Confirmer, rejeter ou rembourser un paiement dans le cadre d'un service externe. Cet acteur n'est pas actuellement relié à un processus confirmé. |
| Prestataire de livraison | Assurer la préparation ou la livraison hors périmètre. Son intervention et ses responsabilités ne sont pas définies. |

### 2.1 Rôles métier

**Utilisateur** désigne tout compte existant.

**Shopper** désigne le profil d'une personne qui réalise des achats.

**Seller** désigne le profil d'une personne qui publie une offre commerciale.

La spécialisation exacte n'est pas confirmée : le système permet aujourd'hui de représenter au plus un profil Shopper ou Seller pour un compte, mais il n'a pas été établi qu'un utilisateur ne peut pas cumuler les deux rôles.

## 3. Inventaire des fonctionnalités

### 3.1 Gestion des comptes

| Fonctionnalité | Acteur initiateur | Objectif | Informations nécessaires | Informations produites ou modifiées | Conditions | Résultat |
|---|---|---|---|---|---|---|
| Créer un compte | Visiteur | Ouvrir un accès personnel | Nom, adresse électronique, mot de passe, rôle, téléphone facultatif, photo facultative | Compte, profil Shopper ou Seller | Adresse électronique unique ; mot de passe d'au moins huit caractères ; rôle Shopper ou Seller ; rôle par défaut Shopper | Compte créé |
| Se connecter | Visiteur | Accéder aux fonctions réservées | Adresse électronique, mot de passe | Accès personnel actif | Identifiants cohérents | Utilisateur identifié |
| Se déconnecter | Utilisateur connecté | Fermer l'accès personnel | Accès actif | Accès fermé | Utilisateur connecté | Accès personnel fermé |
| Consulter son profil | Utilisateur connecté | Lire ses informations | Identité de l'utilisateur | Informations personnelles | Accès limité au compte courant | Profil affiché |
| Modifier son profil | Utilisateur connecté | Mettre à jour ses coordonnées | Nom, adresse électronique, téléphone, photo | Profil utilisateur | Adresse électronique unique sauf pour l'utilisateur courant ; nom obligatoire | Profil actualisé |

### 3.2 Boutiques

| Fonctionnalité | Acteur initiateur | Objectif | Informations nécessaires | Informations produites ou modifiées | Conditions | Résultat |
|---|---|---|---|---|---|---|
| Consulter les boutiques | Visiteur | Découvrir les commerces | Liste ou identifiant | Liste ou fiche de boutique | Consultation publique | Boutique trouvée |
| Créer une boutique | Seller | Ouvrir une boutique | Nom, identifiant commercial, ville, description, informations de présentation, politiques de vente | Boutique ; rattachement du créateur | Rôle Seller obligatoire | Boutique créée |
| Modifier une boutique | Propriétaire de boutique | Maintenir les informations commerciales | Informations modifiables | Informations de boutique | Propriété ou droit confirmé | Boutique actualisée |
| Supprimer une boutique | Propriétaire de boutique | Retirer une boutique | Identifiant de la boutique | Suppression de la boutique | Propriété confirmée ; au moins un propriétaire doit être conservé | Boutique retirée |
| Ajouter un propriétaire | Propriétaire de boutique | Donner un droit de gestion | Seller à ajouter | Relation de propriété | Le Seller ajouté doit exister | Nouveau propriétaire |
| Retirer un propriétaire | Propriétaire de boutique | Enlever un droit de gestion | Propriétaire à retirer | Relation de propriété supprimée | Le dernier propriétaire ne peut être retiré | Propriété retirée |

### 3.3 Catégories

| Fonctionnalité | Acteur initiateur | Objectif | Informations nécessaires | Informations produites ou modifiées | Conditions | Résultat |
|---|---|---|---|---|---|---|
| Consulter les catégories | Visiteur | Parcourir le catalogue | Liste ou identifiant | Liste ou fiche de catégorie | Consultation publique | Catégorie affichée |
| Créer une catégorie | Seller | Classer les produits | Nom, identifiant textuel, type | Catégorie | Rôle Seller ; identifiant unique | Catégorie créée |
| Modifier une catégorie | Seller | Maintenir le classement | Identifiant et nouvelles valeurs | Catégorie | Rôle Seller | Catégorie actualisée |
| Supprimer une catégorie | Seller | Retirer une classe | Identifiant | Catégorie supprimée | Rôle Seller | Catégorie retirée |
| Associer une catégorie | Propriétaire de boutique | Organiser les produits d'une boutique | Boutique, catégorie | Association boutique-catégorie | Un même lien au plus une fois | Association créée |
| Dissocier une catégorie | Propriétaire de boutique | Modifier l'organisation | Boutique, catégorie | Association supprimée | Propriétaire autorisé | Association retirée |

### 3.4 Produits et variantes

| Fonctionnalité | Acteur initiateur | Objectif | Informations nécessaires | Informations produites ou modifiées | Conditions | Résultat |
|---|---|---|---|---|---|---|
| Consulter les produits | Visiteur | Découvrir l'offre | Liste, boutique ou identifiant | Liste ou fiche produit | Consultation publique | Produit trouvé |
| Publier un produit | Seller propriétaire | Mettre un produit en vente | Nom, description, prix, ancien prix facultatif, stock global, image, libellé, état, catégorie facultative, couleurs ou options | Produit ; variantes | Produit relié à une boutique ; prix positif ; ancien prix strictement supérieur au prix lorsqu'il existe ; état Actif ou Brouillon | Produit créé |
| Modifier un produit | Seller propriétaire | Maintenir l'offre | Identifiant et nouvelles valeurs | Produit | Propriété de boutique ; mêmes contraintes | Produit actualisé |
| Supprimer un produit | Seller propriétaire | Retirer l'offre | Identifiant du produit | Produit supprimé | Propriété de boutique | Produit retiré |
| Définir une variante | Seller propriétaire | Représenter une déclinaison | Produit, option, valeur, stock | Variante | Variante liée à un produit ; stock nul ou positif | Variante créée |
| Modifier le stock d'une variante | Seller propriétaire | Maintenir la disponibilité | Variante, stock disponible | Stock de variante | Quantité entière positive ou nulle | Disponibilité actualisée |

### 3.5 Adresses

| Fonctionnalité | Acteur initiateur | Objectif | Informations nécessaires | Informations produites ou modifiées | Conditions | Résultat |
|---|---|---|---|---|---|---|
| Consulter ses adresses | Shopper | Afficher son carnet | Identité du Shopper | Liste des adresses | Adresses personnelles uniquement | Adresses affichées |
| Ajouter une adresse | Shopper | Enregistrer une livraison | Libellé, rue, ville, code postal facultatif, pays, défaut facultatif | Adresse | Une seule adresse par défaut au maximum ; la première adresse devient par défaut | Adresse créée |
| Modifier une adresse | Shopper | Corriger une adresse | Adresse et nouvelles valeurs | Adresse | Adresse personnelle ; une seule adresse par défaut | Adresse actualisée |
| Supprimer une adresse | Shopper | Retirer une adresse | Adresse | Adresse supprimée | Adresse personnelle ; une autre adresse peut devenir par défaut si nécessaire | Adresse retirée |

### 3.6 Panier

| Fonctionnalité | Acteur initiateur | Objectif | Informations nécessaires | Informations produites ou modifiées | Conditions | Résultat |
|---|---|---|---|---|---|---|
| Consulter le panier | Shopper | Vérifier les choix | Identité du Shopper | Lignes du panier | Panier personnel | Sélections affichées |
| Ajouter une variante | Shopper | Préparer un achat | Variante | Ligne du panier | La variante existe ; un même couple Shopper-Variante ne peut être sélectionné qu'une fois | Variante ajoutée ou ajout déjà existant |
| Modifier la sélection | Shopper | Ajuster le choix | Ligne du panier | Quantité ou variante | Règle de quantité persistante non confirmée | Modification éventuelle |
| Retirer une variante | Shopper | Modifier le panier | Ligne du panier | Ligne supprimée | Ligne personnelle | Sélection retirée |
| Vider le panier | Shopper | Annuler les sélections | Identité du Shopper | Toutes les lignes supprimées | Panier personnel | Panier vide |

### 3.7 Likes et suivis

| Fonctionnalité | Acteur initiateur | Objectif | Informations nécessaires | Informations produites ou modifiées | Conditions | Résultat |
|---|---|---|---|---|---|---|
| Aimer un produit | Shopper | Marquer son intérêt | Produit | Association aimer | Produit existant ; un seul lien par couple Shopper-Produit | Produit aimé |
| Retirer l'appréciation | Shopper | Annuler l'intérêt | Produit | Association supprimée | Lien existant | Produit non aimé |
| Suivre une boutique | Shopper | S'abonner à une boutique | Boutique | Association suivre | Boutique existante ; un seul lien par couple Shopper-Boutique | Boutique suivie |
| Ne plus suivre | Shopper | Cesser l'abonnement | Boutique | Association supprimée | Lien existant | Boutique non suivie |

### 3.8 Commandes

| Fonctionnalité | Acteur initiateur | Objectif | Informations nécessaires | Informations produites ou modifiées | Conditions | Résultat |
|---|---|---|---|---|---|---|
| Passer une commande | Shopper | Acheter les variantes choisies | Boutique, lignes de variantes, quantités, adresse de livraison, frais de livraison | Commande, lignes, stock, éventuel paiement | Au moins une ligne ; toutes les lignes appartenant à une même boutique ; variantes existantes ; quantité positive ; stock suffisant | Commande créée |
| Consulter ses commandes | Shopper | Suivre ses achats | Identité du Shopper | Liste ou détail | Commandes personnelles uniquement | Commandes affichées |
| Consulter les commandes de boutique | Propriétaire de boutique | Préparer ou traiter les ventes | Boutique | Liste des commandes | Propriété de la boutique | Commandes concernées affichées |
| Modifier le statut | Shopper propriétaire ou propriétaire de boutique | Faire évoluer ou annuler une commande | Commande, nouveau statut | Statut de commande | Acteur autorisé ; statut défini | Statut modifié |

### 3.9 Paiements

| Fonctionnalité | Acteur initiateur | Objectif | Informations nécessaires | Informations produites ou modifiées | Conditions | Résultat |
|---|---|---|---|---|---|---|
| Déclarer une demande de paiement | Shopper | Associer un règlement à une commande | Commande, fournisseur, montant, devise, référence facultative | Paiement | Commande personnelle ; montant égal au total | Paiement en attente |
| Consulter les paiements | Shopper | Vérifier les règlements | Commande | Liste des paiements | Commande personnelle | Paiements affichés |
| Confirmer un paiement | Prestataire de paiement | Valider le règlement | Paiement, résultat externe | Statut du paiement | Processus externe requis | Payé ou rejeté ; processus externe non confirmé |

### 3.10 Avis

| Fonctionnalité | Acteur initiateur | Objectif | Informations nécessaires | Informations produites ou modifiées | Conditions | Résultat |
|---|---|---|---|---|---|---|
| Consulter les avis | Visiteur | Lire les évaluations | Produit | Liste des avis | Consultation publique | Avis affichés |
| Publier un avis | Shopper | Évaluer un produit acheté | Produit, note de 1 à 5, commentaire facultatif | Avis | Commande terminée ; paiement payé ; produit figurant dans la commande ; un seul avis par Shopper et Produit | Avis publié |
| Modifier un avis | Auteur Shopper | Corriger son avis | Avis et nouvelles valeurs | Avis | Auteur uniquement | Avis actualisé |
| Supprimer un avis | Auteur Shopper | Retirer son avis | Avis | Avis supprimé | Auteur uniquement | Avis retiré |

### 3.11 Conversations

| Fonctionnalité | Acteur initiateur | Objectif | Informations nécessaires | Informations produites ou modifiées | Conditions | Résultat |
|---|---|---|---|---|---|---|
| Ouvrir une conversation | Utilisateur connecté | Commencer ou retrouver un échange | Identité de l'utilisateur | Conversation | Une seule conversation par utilisateur | Conversation active |
| Envoyer un message | Utilisateur | Transmettre une demande | Conversation, contenu | Message | Contenu obligatoire | Message enregistré |
| Produire une réponse | Assistant marchand | Répondre à partir du catalogue | Histoire récente, produits actifs, boutiques | Message assistant, suggestions | Catalogue disponible | Réponse proposée |
| Lire les messages | Utilisateur | Consulter l'historique | Conversation | Liste des messages | Conversation personnelle | Messages affichés |
| Terminer une conversation | Utilisateur | Marquer la fin de l'échange | Conversation | État de l'échange | Conversation personnelle ; une décision de fin n'est pas encore définie | Conversation terminée |

## 4. Règles de gestion

### 4.1 Règles confirmées

RG01. Une adresse électronique appartient à un seul compte.

RG02. Lors de l'inscription, le rôle est Shopper ou Seller ; sans choix, Shopper est attribué.

RG03. Seul un Seller peut créer une boutique ou une catégorie.

RG04. Seul un propriétaire autorisé peut modifier ou supprimer une boutique.

RG05. Une boutique doit conserver au moins un propriétaire.

RG06. Une catégorie ne peut être associée qu'une fois à une même boutique.

RG07. Un Produit appartient à une seule Boutique.

RG08. Une VarianteProduit appartient à un seul Produit.

RG09. Une consultation publique ne modifie pas les informations commerciales.

RG10. La première adresse créée devient l'adresse par défaut ; un Shopper ne peut avoir qu'une adresse par défaut.

RG11. Une LignePanier représente la sélection d'une VarianteProduit par un Shopper.

RG12. Un même couple Shopper-VarianteProduit ne peut être sélectionné qu'une fois dans le panier.

RG13. Une commande contient au moins une ligne.

RG14. Toutes les lignes d'une commande appartiennent à une même boutique.

RG15. Une quantité commandée doit être supérieure ou égale à un.

RG16. Une variante doit avoir une quantité suffisante avant achat.

RG17. Le prix d'une ligne est conservé au moment de l'achat.

RG18. Le total d'une commande est égal au sous-total augmenté des frais de livraison.

RG19. Les informations de livraison utilisées sont conservées avec la commande.

RG20. La création d'une commande et la diminution des stocks forment une opération cohérente : aucune modification partielle ne doit être conservée en cas d'échec.

RG21. Seul le Shopper propriétaire peut déclarer un paiement pour sa commande.

RG22. Le montant du paiement doit être égal au total de la commande.

RG23. Un paiement créé commence à l'état En attente.

RG24. Seul le propriétaire de la commande ou un propriétaire de sa boutique peut modifier son statut.

RG25. Les statuts d'application connus pour une commande sont En traitement, Expédiée, Terminée et Annulée.

RG26. Un avis n'est possible que si l'achat est terminé, le paiement est payé et le produit apparaît dans une ligne de la commande.

RG27. Un Shopper ne peut publier qu'un seul avis pour un produit.

RG28. Seul l'auteur peut modifier ou supprimer son avis.

RG29. Une seule conversation peut exister pour un utilisateur.

RG30. Les messages proviennent soit de l'utilisateur, soit de l'assistant.

RG31. L'assistant ne réalise aucune opération d'achat, de panier ou de paiement.

### 4.2 Règles non confirmées

- cumul des rôles Shopper et Seller ;
- cardinalité exacte entre Seller et Boutique ;
- distinction entre propriétaire principal et propriétaires supplémentaires ;
- persistance de la quantité dans la LignePanier ;
- commande regroupant plusieurs boutiques ;
- livraison à plusieurs adresses ;
- annulation après expédition ;
- séquence obligatoire des statuts de commande ;
- acteur autorisé à confirmer un paiement ;
- paiement partiel ou paiements multiples ;
- service de livraison ;
- retour en stock lors d'une annulation ;
- remboursement lors d'une annulation ;
- modération des avis ;
- validation préalable des produits ;
- rôle d'administrateur ;
- seuil exact de livraison gratuite ;
- devise commerciale de référence.

## 5. MCD — Modèle Conceptuel des Données

### 5.1 Entités

| Entité | Définition | Attributs |
|---|---|---|
| Utilisateur | Personne possédant un compte | Identifiant, nom, adresse électronique, mot de passe, téléphone, avatar, état actif |
| Shopper | Profil d'acheteur | Identifiant du profil |
| Seller | Profil de vendeur | Identifiant du profil |
| Boutique | Commerce présentant une offre | Identifiant, nom, identifiant commercial, ville, description, logo, bannière, couleur, politiques, coordonnées, seuil de livraison gratuite, nombre de visites |
| Catégorie | Classement des offres | Identifiant, nom, identifiant textuel, type |
| Produit | Bien vendu dans une boutique | Identifiant, nom, description, prix, ancien prix, stock global, image, libellé, état |
| VarianteProduit | Déclinaison d'un produit | Identifiant, nature de l'option, valeur de l'option, stock disponible |
| Adresse | Adresse enregistrée par un Shopper | Identifiant, libellé, rue, ville, code postal, pays, statut par défaut |
| LignePanier | Sélection d'une variante par un Shopper | Identifiant, variante, quantité si décision métier confirmée |
| Commande | Achat effectué | Identifiant, sous-total, frais de livraison, total, statut, numéro de suivi, nom de livraison, rue, ville, code postal, pays |
| LigneCommande | Élément inclus dans une commande | Identifiant, quantité, prix unitaire historique, total |
| Paiement | Règlement demandé ou réalisé pour une commande | Identifiant, fournisseur, référence, montant, devise, statut, date de paiement |
| Avis | Évaluation d'un produit par un Shopper | Identifiant, note, commentaire |
| Conversation | Fil d'échange avec l'assistant | Identifiant, titre |
| Message | Échange individuel | Identifiant, rôle, contenu |

### 5.2 Identifiants

| Entité | Identifiant métier |
|---|---|
| Utilisateur | Identifiant du compte |
| Shopper | Identifiant du compte Utilisateur associé |
| Seller | Identifiant du compte Utilisateur associé |
| Boutique | Identifiant de boutique |
| Catégorie | Identifiant de catégorie |
| Produit | Identifiant de produit |
| VarianteProduit | Identifiant de variante |
| Adresse | Identifiant d'adresse |
| LignePanier | Couple Shopper-VarianteProduit |
| Commande | Identifiant de commande |
| LigneCommande | Identifiant de ligne |
| Paiement | Identifiant de paiement |
| Avis | Couple Shopper-Produit |
| Conversation | Identifiant de conversation |
| Message | Identifiant de message |

### 5.3 Associations et cardinalités

| Association | Extrémité A | Cardinalité | Extrémité B | Cardinalité |
|---|---|---:|---|---:|
| Posséder le profil | Utilisateur | 1,1 | Shopper | 0,1 |
| Posséder le profil | Utilisateur | 1,1 | Seller | 0,1 |
| Être propriétaire principal | Seller | 0,N | Boutique | 0,1 |
| Gérer en tant que propriétaire | Seller | 0,N | Boutique | 0,N |
| Enregistrer | Shopper | 1,1 | Adresse | 0,N |
| Sélectionner | Shopper | 1,1 | LignePanier | 0,N |
| Désigner | LignePanier | 0,N | VarianteProduit | 1,1 |
| Décliner | Produit | 1,1 | VarianteProduit | 0,N |
| Commercialiser | Boutique | 1,1 | Produit | 0,N |
| Classer | Catégorie | 0,1 | Produit | 0,N |
| Associer | Boutique | 0,N | Catégorie | 0,N |
| Aimer | Shopper | 0,N | Produit | 0,N |
| Suivre | Shopper | 0,N | Boutique | 0,N |
| Passer | Shopper | 1,1 | Commande | 0,N |
| Recevoir | Boutique | 1,1 | Commande | 0,N |
| Composer | Commande | 1,1 | LigneCommande | 1,N |
| Concerner | LigneCommande | 0,N | Produit | 1,1 |
| Provenir | LigneCommande | 0,N | VarianteProduit | 1,1 |
| Régler | Commande | 1,1 | Paiement | 0,N |
| Émettre | Shopper | 1,1 | Avis | 0,N |
| Évaluer | Produit | 1,1 | Avis | 0,N |
| Ouvrir | Utilisateur | 1,1 | Conversation | 0,1 |
| Contenir | Conversation | 1,1 | Message | 0,N |

### 5.4 Entités associatives

| Entité associative | Associations représentées | Identifiant | Attributs |
|---|---|---|---|
| PropriétéBoutique | Seller - Boutique | Couple Seller-Boutique | Est propriétaire principal ou propriétaire supplémentaire |
| AssociationBoutiqueCatégorie | Boutique - Catégorie | Couple Boutique-Catégorie | Aucun autre attribut utile actuellement |
| SuiviBoutique | Shopper - Boutique | Couple Shopper-Boutique | Date de suivi |
| AimerProduit | Shopper - Produit | Couple Shopper-Produit | Date de création |
| LignePanier | Shopper - VarianteProduit | Couple Shopper-VarianteProduit | Quantité seulement si elle devient persistante |
| LigneCommande | Commande - Produit - VarianteProduit | Identifiant de ligne | Quantité, prix unitaire, total |

### 5.5 Contraintes conceptuelles

- Un Shopper ne peut avoir qu'une seule Adresse par défaut.
- Une seule LignePanier existe pour un couple Shopper-VarianteProduit.
- Une seule relation AimerProduit existe pour un couple Shopper-Produit.
- Une seule relation SuiviBoutique existe pour un couple Shopper-Boutique.
- Un seul Avis existe pour un couple Shopper-Produit.
- Une seule Conversation existe pour un Utilisateur.
- Une Commande doit contenir au moins une LigneCommande.
- Toutes les lignes d'une commande doivent concerner une seule boutique.
- Une VarianteProduit ne peut appartenir qu'à un seul Produit.
- Une LigneCommande conserve son Produit et son Prix unitaire indépendamment des modifications futures.
- Une Adresse de livraison utilisée par une commande est conservée dans cette commande.
- Une Adresse par défaut est une propriété de l'association entre Shopper et Adresse, pas une caractéristique permanente de tous les comptes.

### 5.6 Correction conceptuelle du stock

Le Stock du Produit est une information globale ou commerciale. Le Stock de la VarianteProduit est la quantité réellement vérifiée pour une sélection ou un achat.

- Un produit peut être constitué de plusieurs variantes.
- Une variante dispose d'un stock propre.
- Une vente décrémente le stock de la variante concernée.
- Le stock global du produit ne remplace pas le contrôle du stock de variante.
- L'état de disponibilité peut être déduit du stock de la variante.

## 6. MLD — Modèle Logique des Données

### 6.1 Relations principales

| Relation | Clé primaire | Clés étrangères | Cardinalités appliquées |
|---|---|---|---|
| Utilisateur | IdentifiantUtilisateur | — | Source des profils Shopper et Seller |
| Shopper | IdentifiantShopper | IdentifiantUtilisateur | 0,1 pour un Utilisateur |
| Seller | IdentifiantSeller | IdentifiantUtilisateur | 0,1 pour un Utilisateur |
| Boutique | IdentifiantBoutique | IdentifiantSeller principal | 0,1 ou propriétaire principal à confirmer |
| Catégorie | IdentifiantCategorie | — | Associée à plusieurs boutiques |
| Produit | IdentifiantProduit | IdentifiantBoutique, IdentifiantCategorie facultatif | Plusieurs produits par boutique |
| VarianteProduit | IdentifiantVariante | IdentifiantProduit | Plusieurs variantes par produit |
| Adresse | IdentifiantAdresse | IdentifiantShopper ou IdentifiantUtilisateur | Plusieurs adresses par Shopper |
| LignePanier | IdentifiantLignePanier | IdentifiantShopper, IdentifiantVariante | Une ligne au plus par couple |
| Commande | IdentifiantCommande | IdentifiantShopper, IdentifiantBoutique | Plusieurs commandes par acteur |
| LigneCommande | IdentifiantLigneCommande | IdentifiantCommande, IdentifiantProduit, IdentifiantVariante | Une à plusieurs lignes par commande |
| Paiement | IdentifiantPaiement | IdentifiantCommande | Zéro à plusieurs paiements par commande |
| Avis | IdentifiantAvis | IdentifiantShopper, IdentifiantProduit | Une ligne au plus par couple |
| Conversation | IdentifiantConversation | IdentifiantUtilisateur | Zéro ou une par utilisateur |
| Message | IdentifiantMessage | IdentifiantConversation | Plusieurs messages par conversation |

### 6.2 Relations associatives

| Relation | Clé primaire | Clés étrangères | Unicité |
|---|---|---|---|
| PropriétéBoutique | IdentifiantPropriété | IdentifiantSeller, IdentifiantBoutique | Couple Seller-Boutique unique |
| AssociationBoutiqueCatégorie | IdentifiantAssociation | IdentifiantBoutique, IdentifiantCategorie | Couple Boutique-Catégorie unique |
| SuiviBoutique | IdentifiantSuivi | IdentifiantShopper, IdentifiantBoutique | Couple Shopper-Boutique unique |
| AimerProduit | IdentifiantAimer | IdentifiantShopper, IdentifiantProduit | Couple Shopper-Produit unique |

### 6.3 Contraintes logiques utiles

- Une clé étrangère de propriété doit désigner un Seller existant.
- Une adresse de défaut ne peut être attribuée qu'à son Shopper.
- Une LignePanier doit désigner une VarianteProduit existante.
- Une commande doit désigner une boutique existante et un Shopper existant.
- Toutes les lignes d'une commande doivent concerner des produits de la boutique désignée.
- Une LigneCommande doit désigner une VarianteProduit existante.
- Un Paiement doit référencer une commande existante.
- Un Avis doit référencer un Shopper et un Produit existants.
- Une Conversation doit référencer un Utilisateur existant.
- Un Message doit référencer une Conversation existante.

## 7. MCT — Modèle Conceptuel des Traitements

### 7.1 Traitements principaux

| Référence | Événement déclencheur | Entrées | Opérations | Conditions | Résultats | Événement produit |
|---|---|---|---|---|---|---|
| T01 Inscription | Soumission du dossier d'inscription | Nom, adresse électronique, mot de passe, rôle | Vérifier les données ; vérifier l'unicité ; créer le compte ; créer le profil | Adresse disponible ; mot de passe valide ; rôle autorisé | Compte créé | Compte créé |
| T02 Connexion | Demande d'identification | Adresse électronique, mot de passe | Rechercher le compte ; vérifier les identifiants ; déterminer le rôle | Compte connu ; identifiants valides | Accès personnel établi | Utilisateur identifié |
| T03 Consultation | Demande de catalogue | Critères ou identifiant | Rechercher les objets publics | Objet existant | Liste ou fiche | Résultat de consultation |
| T04 Gestion du profil | Demande de modification | Nouvelles coordonnées | Vérifier l'utilisateur ; vérifier l'unicité ; mettre à jour | Adresse disponible | Profil modifié | Profil actualisé |
| T05 Gestion des adresses | Création, modification ou suppression | Adresse | Vérifier le Shopper ; enregistrer ; appliquer la règle par défaut ; remplacer une adresse supprimée si nécessaire | Adresse personnelle | Adresse créée, modifiée ou supprimée | Adresse actualisée |
| T06 Création de boutique | Demande du Seller | Informations commerciales | Vérifier le rôle ; créer la boutique ; ajouter le créateur | Rôle Seller ; données valides | Boutique créée | Boutique créée |
| T07 Gestion des propriétaires | Demande d'ajout ou retrait | Seller, Boutique | Vérifier l'autorisation ; ajouter ou retirer ; préserver un propriétaire | Au moins un propriétaire | Relations mises à jour | Droits modifiés |
| T08 Gestion des catégories | Création, modification, association ou suppression | Catégorie, boutique | Vérifier les droits ; contrôler l'unicité ; mettre à jour | Rôle ou propriété autorisée | Classement modifié | Catégorie ou lien modifié |
| T09 Publication du produit | Demande du Seller | Produit, prix, état, catégorie, variantes | Vérifier la propriété ; contrôler les montants ; créer le produit ; créer les variantes | Prix positif ; ancien prix supérieur ; état autorisé | Offre publiée ou brouillon | Produit créé |
| T10 Modification du stock | Demande de stock | Variante, quantité | Vérifier l'autorisation ; mettre à jour ; déterminer la disponibilité | Quantité positive ou nulle ; droit confirmé | Stock modifié | Stock actualisé |
| T11 Ajout au panier | Sélection du Shopper | Variante | Vérifier la variante ; rechercher le doublon ; ajouter | Variante existante ; sélection unique | Ligne créée ou déjà existante | Panier modifié |
| T12 Modification du panier | Retrait ou vidage | Ligne ou panier | Vérifier le propriétaire ; supprimer les lignes | Panier personnel | Panier modifié | Panier actualisé |
| T13 Relation sociale | Action J'aime ou Suivre | Produit ou boutique | Vérifier l'objet ; créer ou retirer l'association | Objet existant ; lien unique | Relation créée ou supprimée | Relation modifiée |
| T14 Passage de commande | Validation du panier | Boutique, lignes, quantités, adresse, frais | Vérifier les lignes ; vérifier les stocks ; calculer les montants ; créer les lignes ; enregistrer l'adresse ; décrémenter les stocks | Même boutique ; variantes existantes ; stock suffisant ; quantité positive | Commande créée | Commande créée |
| T15 Paiement | Demande de paiement | Commande, fournisseur, montant | Vérifier le propriétaire ; comparer au total ; créer le paiement | Montant égal au total | Paiement en attente | Paiement demandé |
| T16 Confirmation paiement | Résultat externe | Paiement, résultat | Rechercher le paiement ; appliquer le résultat | Confirmation externe | Paiement payé ou rejeté | Paiement confirmé |
| T17 Modification de commande | Demande de changement d'état | Commande, statut | Vérifier les droits ; vérifier le statut ; mettre à jour | Acteur autorisé ; statut autorisé | Statut modifié | Commande évoluée |
| T18 Annulation | Demande d'annulation | Commande | Vérifier les droits ; vérifier l'état ; annuler ; déterminer le réapprovisionnement | Transition autorisée | Commande annulée ou refusée | Commande annulée |
| T19 Éligibilité avis | Demande d'avis | Produit, note, commentaire | Vérifier l'achat ; vérifier la commande terminée ; vérifier le paiement payé ; vérifier le produit acheté ; contrôler l'unicité | Toutes les conditions réunies | Avis créé | Avis publié |
| T20 Gestion avis | Modification ou suppression | Avis | Vérifier l'auteur ; mettre à jour ou retirer | Auteur uniquement | Avis modifié ou supprimé | Avis actualisé |
| T21 Conversation | Ouverture ou message | Utilisateur, contenu | Rechercher ou ouvrir la conversation ; enregistrer le message ; analyser le catalogue ; produire une réponse | Utilisateur connecté | Messages et suggestions | Réponse assistant |
| T22 Fin de conversation | Demande de clôture | Conversation | Vérifier le propriétaire ; mettre fin à l'échange | Conversation personnelle | Conversation terminée | Échange terminé |

### 7.2 Synchronisations

- **S01 — Validation d'une commande** : les stocks, le prix, la boutique et les lignes doivent être vérifiés avant toute création définitive.
- **S02 — Création d'une commande** : la commande, les lignes, l'adresse historique et le décrément des stocks doivent avoir une issue cohérente.
- **S03 — Paiement** : un paiement est lié à une commande existante.
- **S04 — Avis** : les informations d'achat, de paiement et de livraison doivent être simultanément vérifiées.
- **S05 — Conversation** : les suggestions de l'assistant sont consultatives et ne déclenchent aucune opération commerciale automatique.

### 7.3 Alternative lors d'une erreur

Toute défaillance dans la validation du panier entraîne l'arrêt du passage de commande. Aucun prix ni stock ne doit être conservé partiellement.

Toute défaillance dans la vérification du paiement entraîne le maintien du paiement en attente.

Toute demande d'avis non éligible entraîne un refus sans création d'avis.

## 8. MCTA — Modèle Conceptuel des Traitements Analytiques

### 8.1 MCTA — Inscription

1. Recevoir une demande d'inscription.
2. Contrôler la présence des informations obligatoires.
3. Contrôler l'unicité de l'adresse électronique.
4. Si elle est déjà utilisée : produire « inscription refusée ».
5. Sinon, créer l'Utilisateur.
6. Créer le profil Shopper ou Seller selon le rôle.
7. Produire « compte créé ».

### 8.2 MCTA — Création d'une boutique

1. Recevoir la demande du Seller.
2. Vérifier le rôle Seller.
3. Vérifier les informations obligatoires.
4. Si une contrainte est absente : produire un refus.
5. Sinon, créer la Boutique.
6. Associer le créateur comme propriétaire.
7. Produire « boutique créée ».

### 8.3 MCTA — Publication d'un produit

1. Recevoir la demande du propriétaire.
2. Vérifier la propriété de la boutique.
3. Vérifier les données du produit.
4. Si ancien prix renseigné : vérifier qu'il est supérieur au prix.
5. Vérifier que l'état est Actif ou Brouillon.
6. Créer le Produit.
7. Créer les variantes correspondantes.
8. Produire « produit publié ».

### 8.4 MCTA — Passage d'une commande

1. Recevoir les lignes du panier et l'adresse.
2. Vérifier que le panier n'est pas vide.
3. Vérifier que toutes les variantes existent.
4. Vérifier que toutes les lignes appartiennent à une même boutique.
5. Vérifier que chaque quantité est positive.
6. Pour chaque variante : vérifier le stock suffisant.
7. Si une vérification échoue : produire « commande refusée ».
8. Sinon, calculer les prix unitaires courants.
9. Calculer le sous-total.
10. Ajouter les frais de livraison.
11. Conserver les données de livraison.
12. Créer la Commande.
13. Créer les lignes de commande.
14. Décrémenter les stocks.
15. Retirer les lignes concernées du panier selon l'option retenue.
16. Produire « commande créée ».

### 8.5 MCTA — Déclaration d'un paiement

1. Recevoir la demande du Shopper.
2. Vérifier que la commande appartient au Shopper.
3. Vérifier que le montant est égal au total.
4. Si une vérification échoue : produire un refus.
5. Sinon, créer le Paiement.
6. Affecter l'état En attente.
7. Produire « paiement en attente ».

### 8.6 MCTA — Modification du statut de commande

1. Recevoir la commande et le nouveau statut.
2. Vérifier que l'acteur est le Shopper propriétaire ou un propriétaire de boutique.
3. Vérifier que le statut appartient aux états connus.
4. Vérifier si la transition est autorisée.
5. Si elle ne l'est pas : produire un refus.
6. Sinon, mettre à jour le statut.
7. Produire « statut mis à jour ».

### 8.7 MCTA — Éligibilité d'un avis

1. Recevoir la demande d'avis.
2. Vérifier que le Shopper a acheté le Produit.
3. Vérifier que la Commande est Terminée.
4. Vérifier que le Paiement est payé.
5. Vérifier que le Produit apparaît dans une ligne de la Commande.
6. Vérifier qu'aucun avis n'existe déjà.
7. Si une condition échoue : produire « avis refusé ».
8. Sinon, créer l'Avis.
9. Produire « avis publié ».

### 8.8 MCTA — Conversation

1. Recevoir une demande d'échange.
2. Rechercher la conversation de l'utilisateur.
3. Si elle n'existe pas : créer la Conversation.
4. Enregistrer le Message utilisateur.
5. Rechercher les informations commerciales nécessaires.
6. Produire une réponse.
7. Enregistrer le Message assistant.
8. Produire les suggestions éventuelles.

## 9. MOT — Modèle Organisationnel des Traitements

### 9.1 Acteurs responsables

| Processus | Opération | Responsable | Lieu | Nature |
|---|---|---|---|---|
| Inscription | Saisir les informations | Visiteur | Côté Visiteur | Manuel |
| Inscription | Vérifier les données | Système | Système | Automatisé |
| Inscription | Créer le compte | Système | Système | Automatisé |
| Boutique | Saisir les informations | Seller | Côté Seller | Manuel |
| Boutique | Vérifier l'autorisation | Système | Système | Automatisé |
| Boutique | Gérer les propriétaires | Seller | Côté Seller | Manuel |
| Produit | Saisir l'offre | Seller | Côté Seller | Manuel |
| Produit | Contrôler les valeurs | Système | Système | Automatisé |
| Produit | Ajuster le stock | Seller | Côté Seller | Manuel assisté |
| Panier | Choisir une variante | Shopper | Côté Shopper | Manuel |
| Panier | Vérifier les doublons | Système | Système | Automatisé |
| Panier | Modifier ou vider | Shopper | Côté Shopper | Manuel |
| Commande | Choisir l'adresse et les lignes | Shopper | Côté Shopper | Manuel |
| Commande | Vérifier les stocks et montants | Système | Système | Automatisé |
| Commande | Préparer ou expédier | Seller | Côté Seller | Manuel |
| Commande | Modifier le statut | Seller ou Shopper autorisé | Côté concerné | Manuel assisté |
| Paiement | Demander le règlement | Shopper | Côté Shopper | Manuel |
| Paiement | Vérifier le montant | Système | Système | Automatisé |
| Paiement | Confirmer ou rejeter | Prestataire de paiement | Hors périmètre confirmé | Externe |
| Avis | Vérifier l'éligibilité | Système | Système | Automatisé |
| Avis | Rédiger l'avis | Shopper | Côté Shopper | Manuel |
| Conversation | Poser une question | Utilisateur | Côté Utilisateur | Manuel |
| Conversation | Produire une réponse | Assistant marchand | Système | Automatisé |

### 9.2 Séquence du parcours d'achat

1. Le Visiteur ou le Shopper consulte les produits.
2. Le Shopper choisit une variante.
3. Le système vérifie que la sélection peut être ajoutée au panier.
4. Le Shopper choisit une adresse.
5. Le Shopper demande la création de la commande.
6. Le système vérifie les lignes, les stocks, la boutique commune et les montants.
7. Le système crée la commande et ses lignes.
8. Le système décrémente les stocks.
9. Le Shopper demande éventuellement un paiement.
10. Le système crée le paiement en attente.
11. Le Seller prépare la commande.
12. Le statut est modifié par un acteur autorisé.
13. Si la commande est terminée et le paiement payé, le Shopper peut laisser un avis.

### 9.3 Échanges d'information

| Émetteur | Récepteur | Information |
|---|---|---|
| Visiteur | Système | Informations d'inscription |
| Système | Visiteur | Résultat de création du compte |
| Shopper | Système | Panier, adresse, commande, paiement, avis |
| Système | Shopper | Confirmation, liste, statut, refus |
| Seller | Système | Boutique, produit, variante, stock, catégorie |
| Système | Seller | Autorisation, commandes concernées, résultat |
| Utilisateur | Assistant | Question |
| Assistant | Utilisateur | Réponse et suggestions |

## 10. CVO — Cycle de Vie des Objets

### 10.1 Compte Utilisateur

| État | Événement | Conditions | Responsabilité | État suivant | Conséquence |
|---|---|---|---|---|---|
| Inexistant | Demande d'inscription | Informations valides | Visiteur / Système | Actif | Compte créé |
| Actif | Connexion | Identifiants valides | Utilisateur / Système | Connecté | Accès autorisé |
| Connecté | Déconnexion | Accès actif | Utilisateur | Actif hors accès personnel | Accès fermé |
| Actif hors accès personnel | Connexion | Identifiants valides | Utilisateur | Connecté | Accès rouvert |

La désactivation complète du compte n'a pas de processus confirmé.

### 10.2 Boutique

| État | Événement | Conditions | Responsabilité | État suivant | Conséquence |
|---|---|---|---|---|---|
| Inexistante | Demande de création | Seller autorisé | Seller | Active | Boutique disponible |
| Active | Modification | Propriétaire autorisé | Seller | Active | Informations modifiées |
| Active | Suppression | Propriétaire autorisé ; autre propriétaire conservé | Seller | Supprimée | Boutique retirée |

### 10.3 Produit

| État | Événement | Conditions | Responsabilité | État suivant | Conséquence |
|---|---|---|---|---|---|
| Inexistant | Création à l'état Brouillon | Données valides | Seller | Brouillon | Offre non publiée |
| Brouillon | Publication | Prix et données valides | Seller | Actif | Offre visible |
| Actif | Passage en brouillon | Demande du propriétaire | Seller | Brouillon | Offre retirée de l'état actif |
| Actif | Rupture | Stock nul | Système | Rupture | Offre indisponible |
| Rupture | Réapprovisionnement | Stock positif | Seller | Actif | Offre disponible |
| Actif ou Brouillon | Suppression | Propriétaire autorisé | Seller | Supprimé | Offre retirée |

Le stock nul ne constitue pas un état exclusif du produit si seules certaines variantes sont en rupture. Le stock global ne remplace pas la disponibilité des variantes.

### 10.4 VarianteProduit

| État | Événement | Conditions | Responsabilité | État suivant | Conséquence |
|---|---|---|---|---|---|
| Inexistante | Création | Produit existant | Seller | Stockable | Variante disponible |
| Stockable | Stock nul | Stock égal à zéro | Seller / Système | Indisponible | Vente impossible |
| Indisponible | Stock positif | Stock supérieur à zéro | Seller / Système | Stockable | Vente possible |
| Stockable ou indisponible | Suppression | Autorisation | Seller | Supprimée | Variante retirée |

### 10.5 LignePanier

| État | Événement | Conditions | Responsabilité | État suivant | Conséquence |
|---|---|---|---|---|---|
| Absente | Premier ajout | Variante existante | Shopper | Présente | Sélection créée |
| Présente | Ajout identique | Sélection déjà existante | Shopper / Système | Présente | Aucun doublon |
| Présente | Retrait | Ligne personnelle | Shopper | Absente | Sélection supprimée |
| Présente | Vidage | Panier personnel | Shopper | Absente | Toutes les lignes supprimées |
| Présente | Validation | Commande créée | Shopper / Système | Absente | Ligne retirée si l'action est retenue |

La quantité n'a pas de cycle de vie propre tant qu'elle n'est pas une donnée persistante du panier.

### 10.6 Commande

| État | Événement | Conditions | Responsabilité | État suivant | Conséquence |
|---|---|---|---|---|---|
| Inexistante | Création validée | Ligne, stock et boutique valides | Shopper / Système | En traitement | Commande créée |
| En traitement | Expédition | Transition autorisée | Seller ou Shopper autorisé | Expédiée | Préparation achevée |
| En traitement | Annulation | Transition autorisée | Seller ou Shopper autorisé | Annulée | Vente arrêtée |
| Expédiée | Fin | Transition autorisée | Seller ou Shopper autorisé | Terminée | Vente terminée |
| Expédiée | Annulation | Transition autorisée | Seller ou Shopper autorisé | Annulée | Vente arrêtée |
| Terminée | Annulation | Transition autorisée à confirmer | Acteur autorisé | Annulée | Réaction métier non définie |

Les états ci-dessus sont ceux acceptés par le système, mais aucune séquence stricte n'est confirmée. Ils ne doivent pas être assimilés à un cycle de vie complet tant qu'une décision métier n'a pas fixé les transitions.

### 10.7 Paiement

| État | Événement | Conditions | Responsabilité | État suivant | Conséquence |
|---|---|---|---|---|---|
| Inexistant | Demande de paiement | Montant égal au total | Shopper / Système | En attente | Paiement enregistré |
| En attente | Confirmation | Résultat externe confirmé | Prestataire de paiement | Payé | Règlement confirmé |
| En attente | Rejet | Résultat externe négatif | Prestataire de paiement | Rejeté | Règlement impossible |
| Payé | Remboursement | Décision à confirmer | Prestataire ou Système | Remboursé | Paiement annulé |

Seul l'état En attente est créé directement par les fonctions actuelles.

### 10.8 Adresse

| État | Événement | Conditions | Responsabilité | État suivant | Conséquence |
|---|---|---|---|---|---|
| Secondaire | Première création avec adresse existante | Adresse personnelle | Shopper | Secondaire | Adresse enregistrée |
| Par défaut | Première création ou choix | Une seule adresse par défaut | Shopper | Par défaut | Utilisée comme adresse principale |
| Secondaire | Passage à l'état par défaut | Choix du Shopper | Shopper | Par défaut | Ancienne adresse par défaut devient secondaire |
| Par défaut | Suppression | Adresse personnelle | Shopper | Supprimée | Une autre adresse peut devenir par défaut |

### 10.9 Avis

| État | Événement | Conditions | Responsabilité | État suivant | Conséquence |
|---|---|---|---|---|---|
| Inéligible | Vérification initiale | Achat absent | Système | Inéligible | Avis refusé |
| Éligible | Achat terminé, paiement payé, produit acheté | Toutes les conditions réunies | Système | Éligible | Avis possible |
| Publié | Création | Unicité respectée | Shopper | Publié | Avis visible |
| Publié | Modification | Auteur | Shopper | Publié | Avis actualisé |
| Publié | Suppression | Auteur | Shopper | Supprimé | Avis retiré |

### 10.10 Conversation

| État | Événement | Conditions | Responsabilité | État suivant | Conséquence |
|---|---|---|---|---|---|
| Inexistante | Première ouverture | Utilisateur connecté | Utilisateur / Système | Active | Conversation créée |
| Active | Envoi ou réception de message | Conversation existante | Utilisateur / Assistant | Active | Échange poursuivi |
| Active | Demande de fin | Conversation personnelle | Utilisateur | Terminée | Fin métier de l'échange |

Une conversation terminée ne signifie pas nécessairement la suppression définitive de son historique ; cette décision doit être prise au niveau métier.

## 11. Ambiguïtés et décisions métier à confirmer

| Sujet | Ambiguïté | État actuel | Décision nécessaire |
|---|---|---|---|
| Double rôle | Un compte peut-il être Shopper et Seller ? | Les deux profils sont distincts et peuvent être associés à un compte | Autoriser ou interdire le cumul |
| Propriétaire principal | Existe-t-il un propriétaire principal obligatoire ? | Une relation principale est distincte d'une gestion collective | Définir la relation et ses droits |
| Plusieurs propriétaires | Tous les propriétaires ont-ils les mêmes droits ? | Plusieurs propriétaires peuvent gérer une boutique | Définir les droits identiques ou hiérarchisés |
| Stock Produit | Stock global et stock Variante représentent-ils la même quantité ? | Les deux informations existent | Définir lequel contrôle la vente |
| Stock global | Est-il calculé ou saisi directement ? | Aucun calcul métier n'est confirmé | Définir la source et le calcul |
| Quantité du panier | Le panier conserve-t-il une quantité ? | La sélection de variante existe sans quantité persistante confirmée | Ajouter une quantité ou conserver une sélection sans quantité |
| Commande multi-boutiques | Peut-elle contenir plusieurs boutiques ? | Une seule boutique est imposée à toutes les lignes | Autoriser plusieurs boutiques ou fractionner |
| Adresse ponctuelle | Une adresse non enregistrée peut-elle être utilisée ? | L'adresse de livraison peut être conservée avec la commande | Définir si une adresse doit être enregistrée |
| Livraison gratuite | À partir de quel seuil s'applique-t-elle ? | Chaque boutique possède un seuil possible | Définir les conditions |
| Adresse de livraison | Peut-elle être modifiée après commande ? | Les données sont conservées avec la commande | Définir les droits de modification |
| Annulation | Peut-on annuler après expédition ? | L'état Annulée existe | Définir les états autorisés |
| Séquence de statut | Les états suivent-ils une séquence strictement ordonnée ? | Plusieurs statuts sont connus mais les transitions ne sont pas déterminées | Produire une séquence valide |
| Retour en stock | Une annulation augmente-t-elle les stocks ? | Aucun comportement est confirmé | Définir le réapprovisionnement |
| Paiement | Qui confirme qu'un paiement est payé ? | Aucun acteur externe confirmé | Désigner un acteur ou un service |
| Paiement partiel | Une commande peut-elle être réglée en plusieurs fois ? | Plusieurs paiements sont possibles au niveau conceptuel | Définir les paiements partiels et totaux |
| Remboursement | Quel acteur décide et réalise le remboursement ? | Aucun processus confirmé | Définir les responsabilités |
| Confirmation de livraison | Qui confirme la réception ? | Aucun prestataire ni processus n'est confirmé | Désigner l'acteur |
| Avis | Une commande peut-elle être terminée sans paiement payé ? | Les conditions du système exigent les deux | Confirmer si l'un ou l'autre suffit |
| Avis modérés | Les avis sont-ils soumis à validation ? | Aucun processus de modération n'est établi | Définir les états et le modérateur |
| Variantes | Une variante peut-elle représenter autre chose qu'une couleur ? | La nature de l'option n'est pas limitée par un choix confirmé | Définir les types d'options |
| Catégorie | Les catégories sont-elles globales ou propres aux boutiques ? | Une catégorie peut être liée à plusieurs boutiques | Définir le niveau de gestion |
| Produit | Une validation est-elle nécessaire avant publication ? | Les états Actif et Brouillon existent | Définir les étapes de validation |
| Conversation | Une fin représente-t-elle une clôture ou une suppression ? | La fermeture est distincte de la conservation des messages | Définir la conservation et l'archivage |
| Conversation | Peut-on rouvrir une conversation terminée ? | Une conversation unique est prévue | Définir réouverture ou nouvelle conversation |
| Administrateur | Existe-t-il un acteur administratif ? | Aucun rôle administratif n'est établi | Définir les missions et droits |
| Produit supprimé | Que devient son historique ? | Aucun comportement explicite n'est confirmé | Prévoir la conservation ou l'archivage |
