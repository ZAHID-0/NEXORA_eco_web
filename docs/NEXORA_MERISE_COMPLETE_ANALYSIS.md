# Analyse MERISE complète du projet Nexora

> Document d'analyse issu du code actuel. Il ne décrit pas seulement les migrations SQL : il couvre les parcours, les acteurs, les traitements, les contrôles d'autorisation, les API, les écrans React et les contradictions observées.

## 0. Synthèse exécutive

Nexora est un marché e-commerce multi-vendeurs dont les acteurs principaux sont les acheteurs (appelés « Shoppers »), les vendeurs (« Sellers ») et les utilisateurs possiblement non identifiés lors de la consultation publique. Le système permet de consulter des boutiques, des produits, des catégories, de créer un compte, de gérer un profil et des adresses, d'ajouter des variantes de produits dans un panier sans quantité persistante, de passer des commandes par boutique, d'enregistrer des paiements simulés ou déclarés, de suivre des boutiques, d'aimer des produits, de rédiger des avis après achat et d'utiliser un assistant conversationnel.

Deux environnements coexistent conceptuellement :

- une application réelle connectée à Laravel/Sanctum pour l'inscription, l'authentification, les produits, boutiques, paniers, adresses, commandes, paiements, avis, likes, abonnements aux boutiques et conversations ;
- des jeux de données frontend conservés sous forme de fichiers JSON ou de contextes React pour les vues de démonstration, les statistiques vendeur, les données historiques d'anciens écrans et les aperçus.

L'état réel actuel du frontend est piloté par des utilisateurs authentifiés avec `isDemo` de manière permanente à `false` dans `frontend/src/services/zahid/authService.ts`. Les branches « Demo » peuvent donc rester dans le code, mais ne représentent pas le parcours principal d'un utilisateur réel.

Sources principales : `frontend/src/App.tsx`, `frontend/src/contexts/zahid/MarketplaceProvider.tsx`, `frontend/src/contexts/oussama/SellerContext.tsx`, `backend/routes/api.php`, `backend/app/Http/Controllers/**/*.php`, `backend/app/Models/**/*.php`, `backend/database/migrations/**/*.php`.

---

# 1. Projet, architecture et périmètre

## 1.1 Finalité

Nexora met en relation plusieurs vendeurs indépendants et des acheteurs. Chaque vendeur peut posséder une boutique, publier des produits, définir des variantes et gérer le stock. Chaque acheteur peut chercher les produits et boutiques, constituer un panier, passer commande, payer une commande déclarée, suivre une boutique, aimer un produit, enregistrer des adresses et laisser un avis éligible.

## 1.2 Architecture générale

| Couche | Technologie | Responsabilité |
|---|---|---|
| Interface acheteur | React, TypeScript, Tailwind | Pages publiques et privées Shopper |
| Interface vendeur | React, TypeScript, Tailwind | Tableau de bord, produits, boutique, commandes, statistiques |
| Routage frontend | React Router | Pages, routes privées Shopper/Seller |
| Authentification frontend | localStorage + Sanctum Bearer | Conservation du jeton et de l'utilisateur |
| API backend | Laravel | Validation, authentification, autorisation, règles métier |
| Accès aux données | Eloquent + Query Builder | Relations, contraintes et transactions |
| Base de données | SQLite dans l'environnement actuel | Persistance applicative |
| Assistant conversationnel | Service PHP + script Python/OpenRouter | Génération de suggestions à partir du catalogue |

Sources : `frontend/package.json`, `frontend/src/App.tsx`, `backend/routes/api.php`, `backend/bootstrap/app.php`, `backend/app/Services/Zahid/AssistantService.php`.

## 1.3 Pages frontend réelles

| Zone | Routes | Fonction |
|---|---|---|
| Authentification | `/login`, `/signup` | Connexion, inscription Shopper/Seller |
| Marché | `/`, `/shop`, `/stores`, `/store/:storeId` | Accueil, catalogue, boutiques |
| Produit | `/product/:productId` | Fiche produit, variantes, avis |
| Compte acheteur | `/account`, `/account/orders`, `/orders`, `/bag` | Profil, adresses, commandes, panier |
| Espace vendeur | `/seller`, `/seller/products`, `/seller/add-product` | Tableau de bord et gestion des produits |
| Espace vendeur | `/seller/statistics`, `/seller/customers`, `/seller/settings`, `/seller/portal` | Statistiques, clients, boutique, portail |

Source : `frontend/src/App.tsx`.

## 1.4 Modules fonctionnels

1. Comptes et rôles.
2. Profils utilisateurs.
3. Boutiques et propriétaires.
4. Catégories et associations boutique/catégorie.
5. Produits et variantes.
6. Stock.
7. Adresses de livraison.
8. Panier par variante.
9. Likes de produits.
10. Suivi de boutiques.
11. Commandes et lignes de commande.
12. Paiements.
13. Avis produits.
14. Conversations et messages.
15. Assistant marchand.
16. Gestion vendeur.
17. Données de démonstration et tableaux de bord marketing.

---

# 2. Acteurs et permissions

## 2.1 Acteur Utilisateur non connecté

Peut consulter :

- la liste et les détails des boutiques ;
- la liste et les détails des produits ;
- les catégories ;
- les vendeurs ;
- les avis publics d'un produit ;
- les routes d'inscription et de connexion.

Une lecture de produit ou de boutique peut échouer avec 404 si l'objet n'existe pas.

## 2.2 Acteur Shopper

Un Shopper est lié à un `User` par une relation conceptuelle un-à-un. Le Shopper peut :

- modifier son profil ;
- créer, lire, modifier et supprimer ses adresses ;
- choisir une adresse par défaut ;
- aimer un produit et retirer cet amour ;
- suivre ou arrêter de suivre une boutique ;
- ajouter ou retirer des variantes dans son panier ;
- consulter son panier ;
- passer une commande ;
- consulter ses commandes ;
- créer un paiement pour ses commandes ;
- ouvrir une conversation ;
- lire et envoyer des messages ;
- finir une conversation ;
- déposer un avis si le produit est acheté, payé et que la commande est terminée ;
- modifier et supprimer uniquement ses avis ;
- mettre à jour une commande uniquement si elle lui appartient ou si il possède la boutique concernée.

## 2.3 Acteur Seller

Un Seller est lié à un `User` par une relation un-à-un. Le Seller peut :

- créer sa boutique ;
- mettre à jour et supprimer uniquement une boutique dont il est propriétaire via `store_owners` ;
- lire les boutiques publiques ;
- créer des catégories, sous réserve d'un rôle Seller ;
- modifier/supprimer des catégories si Seller ;
- gérer les produits uniquement sur ses boutiques ;
- modifier le stock d'une variante uniquement sur ses produits ;
- ajouter ou retirer des propriétaires ;
- associer ou retirer des catégories d'une boutique ;
- consulter les commandes liées à ses boutiques ;
- modifier le statut des commandes liées à ses boutiques ;
- gérer son propre enregistrement Seller.

## 2.4 Administrateur

Il n'existe aucun acteur Administrateur explicite dans les routes ou les modèles. Aucun rôle `admin` n'est prévu dans l'inscription ni dans la base. Toute présence d'administration est donc à confirmer et n'est pas implémentée.

## 2.5 Matrice synthétique

| Fonction | Visiteur | Shopper | Seller | Administrateur |
|---|---:|---:|---:|---:|
| Inscription/connexion | Oui | Oui | Oui | Non défini |
| Consulter boutiques/produits | Oui | Oui | Oui | Non défini |
| Gérer son profil | Non | Oui | Oui | Non défini |
| Gérer ses adresses | Non | Oui | Oui | Non défini |
| Créer une boutique | Non | Non | Oui | Non défini |
| Gérer ses produits | Non | Non | Oui | Non défini |
| Gérer le panier | Non | Oui | Non prévu | Non défini |
| Passer commande | Non | Oui | Non prévu | Non défini |
| Modifier une commande | Non | Oui | Oui si propriétaire de la boutique | Non défini |
| Gérer les paiements | Non | Oui pour ses commandes | Non défini | Non défini |
| Laisser un avis | Non | Oui sous conditions | Non explicitement prévu | Non défini |
| Assistant de chat | Non | Oui | Oui selon authentification | Non défini |

---

# 3. Inventaire fonctionnel complet

## 3.1 Authentification

### Inscription

- Entrées : `name`, `email`, `password`, `phone` facultatif, `avatar_url` facultatif, `role` facultatif ;
- rôles acceptés : `shopper`, `seller` ;
- rôle par défaut : `shopper` ;
- mot de passe : chaîne minimale de 8 caractères ;
- email unique ;
- création d'un `Shopper` ou d'un `Seller` lié au nouvel utilisateur ;
- retour : utilisateur enrichi du champ `role` et jeton Sanctum.

Sources : `backend/app/Http/Controllers/Zahid/AuthController.php`, `frontend/src/pages/auth/manal/SignUp.tsx`, `frontend/src/services/manal/authService.ts`.

### Connexion

- Entrées : `email`, `password`.
- Validation : email et mot de passe obligatoires.
- Vérification du hash du mot de passe.
- Détermination du rôle : Seller si un enregistrement Seller existe, sinon Shopper.
- Retour : utilisateur et jeton.
- Échec : HTTP 401.

### Déconnexion

- Requiert Sanctum.
- Supprime le jeton d'accès courant.

### Persistance de session frontend

- Jeton stocké dans `localStorage` sous `auth_token` ;
- utilisateur stocké sous `auth_user` ;
- au chargement, `/api/me` recharge les données ;
- session invalide : jeton supprimé ;
- non authentifié : redirection vers `/login`.

Sources : `frontend/src/services/zahid/api.ts`, `frontend/src/services/zahid/useAuthUser.ts`, `frontend/src/services/zahid/authService.ts`, `frontend/src/components/zahid/common/RoleRoute.tsx`.

## 3.2 Profil

- Lecture de `/api/me`.
- Modification des champs `name`, `email`, `phone`, `avatar_url`.
- Email unique sauf pour l'utilisateur courant.
- Nom obligatoire lors de la mise à jour.

Source : `backend/app/Http/Controllers/Zahid/AccountController.php`.

## 3.3 Boutiques

- Liste publique.
- Détail public.
- Création par Seller.
- Mise à jour par propriétaire.
- Suppression par propriétaire.
- La création affecte automatiquement le Seller connecté.
- `seller_id` fourni par le frontend ou API externe n'est pas accepté pour la création/mise à jour.
- Ajout de propriétaires.
- Retrait de propriétaires avec interdiction de supprimer le dernier propriétaire.

Source : `backend/app/Http/Controllers/Manal/StoreController.php`, `backend/app/Http/Controllers/Oussama/StoreOwnerController.php`.

## 3.4 Catégories

- Liste publique.
- Détail public.
- Création/modification/suppression réservée aux Sellers.
- Champs : `name`, `slug` unique, `category_type`.
- Association avec boutiques par relation plusieurs-à-plusieurs.
- Empêchement des doublons de liens boutique/catégorie.

Sources : `backend/app/Http/Controllers/Manal/CategoryController.php`, `backend/app/Http/Controllers/Oussama/StoreCategoryController.php`.

## 3.5 Produits

- Liste publique.
- Liste par boutique.
- Détail public.
- Création/modification/suppression réservée aux propriétaires de la boutique.
- Nom, description, prix, ancien prix, stock global, label, statut, image, catégorie optionnelle et couleurs.
- Comparaison obligatoire : ancien prix strictement supérieur au prix si présent.
- Statut autorisé : `active` ou `draft`.
- Chaque couleur crée une variante avec `option_name = color`.

## 3.6 Variantes de produit

- Entité associée à un produit.
- Champs : nom d'option, valeur d'option, stock.
- Une variante peut être ajoutée au panier.
- Une variante peut faire partie d'une ligne de commande.
- Mise à jour du stock réservée au propriétaire de la boutique.
- Stock entier supérieur ou égal à zéro.

Source : `backend/app/Http/Controllers/Oussama/ProductController.php`.

## 3.7 Adresses

- Une adresse appartient à un utilisateur.
- Champs : label, rue, ville, code postal facultatif, pays facultatif, défaut facultatif.
- La première adresse créée devient automatiquement adresse par défaut.
- Une adresse définie comme défaut désactive les autres adresses du même utilisateur.
- La suppression d'une adresse par défaut attribue le défaut à une autre adresse si possible.
- Lecture/modification/suppression limitées à l'utilisateur connecté.

## 3.8 Panier

- Un Shopper possède zéro ou plusieurs lignes de panier.
- Une ligne référence une variante, pas un produit.
- Une ligne ne contient aucune quantité persistante.
- Une variante ne peut être présente qu'une fois par utilisateur grâce à l'unicité composite.
- Ajout répété : retourne HTTP 200 et ne crée pas de doublon.
- Premier ajout : HTTP 201.
- Mise à jour de quantité : explicitement rejetée avec HTTP 422.
- Frontend maintient toutefois une quantité locale pour l'expérience utilisateur.

Cette divergence frontend/backend est majeure pour la MERISE : la quantité est conceptuelle au niveau ligne de panier côté interface mais absente du modèle logique persistant.

## 3.9 Likes

- Beaucoup à plusieurs entre Shopper et Produit.
- Unique par couple utilisateur/produit.
- Ajout/retrait par actions dédiées.
- Endpoint alternatif de bascule.

## 3.10 Suivi de boutiques

- Beaucoup à plusieurs entre Shopper et Boutique.
- Unique par couple utilisateur/boutique.
- Suivi ou arrêt du suivi.

## 3.11 Commandes

- Une commande appartient à un Shopper et une boutique.
- Elle contient au moins une ligne.
- Chaque ligne référence une variante existante.
- Tous les produits des lignes doivent appartenir à la même boutique.
- Quantité entière minimale 1.
- Stock vérifié avant création.
- Prix unitaire calculé côté serveur depuis le produit courant.
- Sous-total, frais de livraison et total calculés côté serveur.
- Snapshot historique de livraison : nom, rue, ville, code postal, pays.
- Numéro de suivi généré.
- Création dans une transaction :
  - verrouillage des variantes ;
  - création de commande ;
  - création des lignes ;
  - décrément du stock ;
  - optionnellement vidage du panier.
- Tout échec annule la création et les décrémentations.
- Lecture limitée au Shopper propriétaire et aux propriétaires de la boutique concernée via l'implémentation d'index.
- Détail limité au propriétaire Shopper dans `show`.
- Statuts autorisés : `processing`, `shipped`, `completed`, `cancelled`.
- Une modification de statut peut être effectuée par le Shopper propriétaire ou un propriétaire de la boutique.

Le seeder utilise encore `delivered`, alors que l'API n'autorise pas ce statut. C'est une contradiction à résoudre.

## 3.12 Paiements

- Plusieurs paiements peuvent être liés à une commande.
- Création limitée au propriétaire de la commande.
- Fournisseur, référence facultative, montant, devise, statut, date de paiement.
- Montant obligatoire égal au total de la commande.
- Statut créé comme `pending`.
- `paid_at` reste nul côté API, aucun fournisseur externe ne peut être vérifié.
- Aucun endpoint ne permet de marquer un paiement comme payé.

## 3.13 Avis

- Un avis appartient à un Shopper et un Produit.
- Un avis n'est autorisé que si :
  - le Shopper a un achat ;
  - la commande est `completed` ;
  - un paiement associé est `paid` ;
  - une ligne de commande contient le produit.
- Un seul avis par utilisateur et produit.
- Note entre 1 et 5.
- Commentaire facultatif.
- Modification/suppression réservées à l'auteur.

## 3.14 Conversations et messages

- Un utilisateur possède au plus une conversation grâce à l'unicité `conversations.user_id`.
- Une conversation possède plusieurs messages.
- Ouvrir une conversation utilise `firstOrCreate`.
- Envoyer un message peut créer implicitement une conversation.
- Rôle valide : `user` ou `assistant`.
- Le rôle utilisateur par défaut est `user`.
- Si un message utilisateur est envoyé, le service Assistant peut produire une réponse.
- Fin de conversation supprime tous les messages.
- En cas d'indisponibilité du moteur Python/OpenRouter, la réponse de secours est « shopping assistant temporarily unavailable ».

## 3.15 Assistant marchand

- Traite les produits actifs, les boutiques et l'historique des dix derniers messages.
- Envoie un catalogue compact à un script Python.
- Peut suggérer des produits et des boutiques.
- Retourne une réponse textuelle, un type de suggestion, des produits, des boutiques et un moteur.
- N'exécute pas d'achat.
- Aucun paiement ni panier n'est modifié.

## 3.16 Gestion vendeur

- Tableau de bord, produits, ajout produit, statistiques, clients, paramètres boutique et portail.
- Les produits, boutiques et commandes réelles utilisent les API disponibles.
- Les statistiques, clients et certaines analyses restent principalement locales, JSON ou placeholders.
- Les commandes du vendeur sont obtenues via `/api/orders`, puis filtrées côté frontend par `store_id`.
- Aucun endpoint complet n'existe pour l'analytics vendeur ou les clients agrégés.

---

# 4. Parcours métier détaillés

## 4.1 Inscription Shopper

**Déclencheur** : utilisateur soumet `/signup` en sélectionnant « Shop ».

1. Le frontend contrôle le mot de passe minimum et les champs obligatoires.
2. POST `/api/register` avec nom, email, mot de passe et rôle `shopper`.
3. Laravel valide l'unicité email et les contraintes.
4. Laravel crée l'Utilisateur.
5. Laravel crée le Shopper associé.
6. Laravel crée un jeton Sanctum.
7. Le frontend conserve jeton et utilisateur.
8. La route Shopper est autorisée.
9. Le frontend redirige vers `/`.

**Alternatives** : email déjà utilisé, mot de passe insuffisant, réseau indisponible.

## 4.2 Inscription Seller

1. Sélection du rôle Seller.
2. POST `/api/register`.
3. Création de l'Utilisateur.
4. Création du Seller.
5. Aucun store n'est créé automatiquement.
6. Le frontend redirige vers `/seller`.
7. Le Seller doit ensuite créer une boutique via les paramètres.

## 4.3 Connexion

1. Entrée email/mot de passe.
2. Recherche de l'utilisateur.
3. Vérification du hash.
4. Détermination du rôle.
5. Création d'un jeton.
6. Conservation frontend.
7. Requête `/api/me` pour synchroniser l'utilisateur.
8. Redirection selon rôle.

## 4.4 Parcours panier

**Préconditions** : utilisateur Shopper connecté.

1. Le frontend charge `/api/bag`.
2. Le frontend résout chaque élément vers produit et variante.
3. L'utilisateur choisit une variante et ajoute le produit.
4. Le frontend appelle POST `/api/bag` avec `product_variant_id`.
5. Backend vérifie l'existence de la variante.
6. Backend recherche un doublon utilisateur/variante.
7. Si absent, création ; sinon aucun ajout.
8. Le frontend conserve les quantités localement.
9. Au checkout, chaque ligne est résolue vers une variante réelle.

**Restriction** : la quantité locale n'est pas persistée au backend.

## 4.5 Parcours checkout

**Préconditions** : panier non vide, variante disponible, boutique connue.

1. L'utilisateur choisit une adresse ou saisit les données historiques.
2. L'utilisateur choisit une méthode de paiement.
3. Le frontend groupe les lignes par boutique.
4. Pour chaque boutique :
   - résolution des variantes ;
   - POST `/api/orders` avec `store_id`, lignes, frais de livraison et adresse ;
   - vérification du stock et du rattachement store ;
   - création transactionnelle ;
   - décrément ;
   - vidage du panier si demandé ;
   - création du paiement associé ;
5. Affichage de confirmation uniquement après succès backend.

**Alternatives** : panier vide, variante inexistante, stock insuffisant, lignes de boutiques différentes, montant de paiement différent du total.

## 4.6 Création produit vendeur

1. Vérification Seller et possession de la boutique.
2. Saisie des données.
3. Validation de prix, ancien prix, stock, statut.
4. Recherche de catégorie par nom.
5. Création du produit.
6. Création d'une variante par couleur.
7. Retour du produit chargé avec variantes/catégorie.

## 4.7 Création boutique vendeur

1. Vérification Seller.
2. Validation des champs.
3. Affectation automatique du Seller connecté.
4. Création boutique.
5. Ajout du créateur dans `store_owners`.

## 4.8 Conversation assistant

1. Utilisateur ouvre `/api/conversation/open`.
2. Backend récupère ou crée une conversation unique.
3. Frontend charge les messages.
4. Envoi d'un message utilisateur.
5. Création du message.
6. Historique des dix derniers messages.
7. AssistantService lit catalogue boutiques/produits actifs.
8. Appel optionnel au moteur Python/OpenRouter.
9. Création de la réponse assistant.
10. Retour des suggestions.

---

# 5. Règles métier et contraintes

## 5.1 Identité et rôles

- Email unique.
- Mot de passe hashé.
- Un Shopper ne peut pas être Seller de la manière normale attendue dans le flux d'inscription, puisque le rôle est choisi.
- Un même utilisateur peut avoir un seul Shopper et un seul Seller en raison des tables avec `user_id` unique.
- Le frontend affiche les permissions par rôle.

## 5.2 Boutiques

- Le slug est unique.
- Chaque boutique est liée à un Seller via `seller_id`.
- Plusieurs propriétaires peuvent être enregistrés dans `store_owners`.
- Suppression du dernier propriétaire interdite par le contrôleur.

## 5.3 Produits

- Nom obligatoire.
- Prix strictement positif.
- Stock entier positif ou nul.
- Ancien prix nul ou strictement supérieur au prix.
- Statut limité à `active` ou `draft`.
- Relation obligatoire avec une boutique.
- Catégorie facultative.

## 5.4 Variantes

- Rattachées à un produit.
- Une variante possède une option et une valeur.
- Stock entier minimum zéro.
- Une variante peut être référencée dans panier ou commande.

## 5.5 Panier

- Pas de quantité dans le MLD.
- Une seule ligne par couple utilisateur/variante.
- Mise à jour quantité explicitement interdite.
- Suppression individuelle ou totale possible.

## 5.6 Commande

- Une commande contient au moins une ligne.
- Les lignes sont distinctes par variante.
- Quantité minimale 1.
- Stock suffisant.
- Même boutique pour toutes les lignes.
- Prix unité = prix courant du produit au checkout.
- Sous-total = somme des lignes.
- Total = sous-total + frais.
- Livraison historique conservée sous forme de colonnes snapshot.
- Vidage du panier et décrément stock sont transactionnels.

## 5.7 Paiement

- Montant égal au total.
- Devise par défaut MAD.
- Paiement initial à l'état `pending`.
- Aucun paiement payé ne peut être créé directement via le contrôleur.

## 5.8 Avis

- Note 1 à 5.
- Commentaire facultatif.
- Achat complété requis.
- Paiement payé requis.
- Ligne contenant le produit requise.
- Un seul avis par utilisateur/produit.

## 5.9 Conversation

- Une seule conversation par utilisateur.
- Messages liés à une conversation.
- Rôle limité à `user` ou `assistant`.
- Contenu obligatoire jusqu'à 2000 caractères côté API.

---

# 6. Spécifications MCD

## 6.1 Entités conceptuelles

| Entité | Définition | Identifiant conceptuel |
|---|---|---|
| Utilisateur | Compte pouvant être Shopper ou Seller | id utilisateur |
| Shopper | Profil acheteur associé à un compte | id utilisateur |
| Seller | Profil vendeur associé à un compte | id utilisateur |
| Boutique | Commerce géré par un ou plusieurs vendeurs | identifiant boutique |
| Catégorie | Classement des produits ou boutiques | identifiant catégorie |
| Produit | Bien commercialisé dans une boutique | identifiant produit |
| VarianteProduit | Déclinaison d'un produit | identifiant variante |
| Adresse | Adresse de livraison enregistrée | identifiant adresse |
| LignePanier | Sélection d'une variante par Shopper | couple utilisateur/variante |
| Commande | Transaction d'achat | identifiant commande |
| LigneCommande | Produit/variante acheté avec quantité et prix | identifiant ligne |
| Paiement | Tentative de règlement d'une commande | identifiant paiement |
| Avis | Évaluation d'un produit par un Shopper | couple utilisateur/produit |
| Conversation | Fil de discussion avec l'assistant | identifiant conversation |
| Message | Échange individuel dans une conversation | identifiant message |

## 6.2 Attributs conceptuels

### Utilisateur

- identifiant
- nom
- email
- mot de passe
- téléphone
- avatar
- actif
- dates

### Shopper

- identifiant utilisateur

### Seller

- identifiant utilisateur

### Boutique

- identifiant
- identifiant Seller principal
- nom
- slug
- ville
- description
- logos
- couleurs
- politiques livraison/retour
- emails/téléphone
- seuil livraison gratuite
- nombre de visites

### Catégorie

- identifiant
- nom
- slug
- type

### Produit

- identifiant
- boutique
- catégorie facultative
- nom
- description
- prix
- ancien prix
- stock global
- image
- label
- statut

### VarianteProduit

- identifiant
- produit
- nom d'option
- valeur
- stock

### Adresse

- identifiant
- utilisateur
- label
- rue
- ville
- code postal
- pays
- adresse par défaut

### LignePanier

- identifiant technique
- utilisateur
- variante

### Commande

- identifiant
- utilisateur
- boutique
- sous-total
- frais
- total
- pays
- statut
- suivi
- snapshot d'adresse

### LigneCommande

- identifiant
- commande
- produit
- variante
- quantité
- prix unitaire
- total ligne

### Paiement

- identifiant
- commande
- fournisseur
- référence fournisseur
- montant
- devise
- statut
- date paiement

### Avis

- identifiant
- produit
- utilisateur
- note
- commentaire

### Conversation

- identifiant
- utilisateur
- titre

### Message

- identifiant
- conversation
- rôle
- contenu

## 6.3 Associations avec cardinalités

| Association | Entité A | Cardinalité A | Entité B | Cardinalité B | Nature |
|---|---|---:|---|---:|---|
| posséder | Utilisateur | 1,1 | Shopper | 0,1 | spécialisation/rôle |
| posséder | Utilisateur | 1,1 | Seller | 0,1 | spécialisation/rôle |
| administrer | Seller | 0,N | Boutique | 1,1 | propriétaire principal |
| posséder ensemble | Utilisateur | 0,N | Boutique | 0,N | association `store_owners` |
| enregistrer | Shopper | 1,1 | Adresse | 0,N | adresse |
| suivre | Shopper | 0,N | Boutique | 0,N | `store_follows` |
| aimer | Shopper | 0,N | Produit | 0,N | `product_likes` |
| contenir | Shopper | 1,1 | LignePanier | 0,N | panier |
| concerner | VarianteProduit | 1,1 | LignePanier | 0,N | variante |
| comporter | Produit | 1,1 | VarianteProduit | 0,N | variantes |
| appartenir | Produit | 0,N | Boutique | 1,1 | stock marchand |
| classer | Produit | 0,N | Catégorie | 0,1 | catégorie |
| associer | Boutique | 0,N | Catégorie | 0,N | `store_categories` |
| passer | Shopper | 1,1 | Commande | 0,N | achat |
| concerner | Boutique | 1,1 | Commande | 0,N | vente |
| composer | Commande | 1,1 | LigneCommande | 1,N | lignes |
| concerner | VarianteProduit | 1,1 | LigneCommande | 0,N | variante achetée |
| produire | Commande | 1,1 | Paiement | 0,N | paiements |
| émettre | Shopper | 1,1 | Avis | 0,N | avis |
| évaluer | Produit | 1,1 | Avis | 0,N | avis |
| ouvrir | Shopper | 1,1 | Conversation | 0,1 | utilisateur unique |
| contenir | Conversation | 1,1 | Message | 0,N | messages |

Les cardinalités Shopper-Utilisateur et Seller-Utilisateur sont conceptuelles : un utilisateur possède au plus un rôle actif représenté par les tables; les contraintes actuelles empêchent aussi la présence combinée via le processus d'inscription mais ne garantissent pas cette règle par base seule.

## 6.4 Entités associatives

- **StoreOwner** : propriétaire réel d'une boutique, avec `created_at`.
- **StoreCategory** : association Boutique/Catégorie, avec `created_at`.
- **StoreFollow** : association Shopper/Boutique, avec `created_at`.
- **ProductLike** : association Shopper/Produit, avec `created_at`.
- **BagItem** : ligne panier associative Shopper/VarianteProduit.
- **OrderItem** : ligne associative Commande/Produit/VarianteProduit.

## 6.5 Contraintes d'intégrité MCD

- Une adresse par défaut par Shopper au maximum.
- Une seule conversation par Shopper.
- Une variante unique dans le panier d'un Shopper.
- Un seul like par Shopper/Produit.
- Un seul suivi par Shopper/Boutique.
- Un seul avis par Shopper/Produit.
- Une commande contient au moins une ligne.
- Une ligne n'appartient qu'à une seule commande.
- Toutes les lignes d'une commande appartiennent à la même boutique.
- La variante doit exister et avoir assez de stock.
- Aucun paiement payé ne doit être créé directement via l'API actuelle.
- Les produits supprimés entraînent la suppression des variantes, lignes likes/follows pertinentes selon les cascades.

---

# 7. Spécifications MLD

## 7.1 Tables principales

| Table | PK | Description |
|---|---|---|
| users | id | comptes |
| shoppers | id | rôles acheteurs |
| sellers | id | rôles vendeurs |
| stores | Id_stores | boutiques |
| categories | Id_categories | catégories |
| products | id | produits |
| product_variants | id | variantes |
| addresses | id | adresses |
| bag_items | id | panier |
| conversations | id | conversations |
| messages | id | messages |
| orders | id | commandes |
| order_items | id | lignes |
| payments | id | paiements |
| reviews | Id_reviews | avis |

## 7.2 Tables pivots

| Table | Clés | Unicité |
|---|---|---|
| store_owners | Id_stores, user_id | couple unique |
| store_categories | Id_stores, Id_categories | couple unique |
| store_follows | user_id, Id_stores | couple unique |
| product_likes | user_id, product_id | couple unique |

## 7.3 Détails logiques

### users

| Colonne | Type | Nullabilité | Défaut/contrainte |
|---|---|---|---|
| id | BIGINT PK | Non nul | auto-incrément |
| name | VARCHAR | Non nul | — |
| email | VARCHAR | Unique | — |
| password | VARCHAR | Non nul | hash |
| phone | VARCHAR | Nullable | — |
| avatar_url | VARCHAR | Nullable | — |
| is_active | BOOLEAN | Non nul | true |
| remember_token | VARCHAR | Nullable | — |
| created_at/updated_at | TIMESTAMP | Nullable | Laravel |

### shoppers

| Colonne | Type | Nullabilité | Contrainte |
|---|---|---|---|
| id | BIGINT PK | Non nul | — |
| user_id | BIGINT FK | Unique | references users.id on delete cascade |

### sellers

| Colonne | Type | Nullabilité | Contrainte |
|---|---|---|---|
| id | BIGINT PK | Non nul | — |
| user_id | BIGINT FK | Unique | references users.id on delete cascade |

### stores

| Colonne | Type | Nullabilité | Contrainte |
|---|---|---|---|
| Id_stores | BIGINT PK | Non nul | — |
| seller_id | BIGINT FK | Nullable | references sellers.id on delete set null |
| name | VARCHAR | Non nul | — |
| slug | VARCHAR | Unique | — |
| city | VARCHAR | Non nul | — |
| description | TEXT | Nullable | — |
| logo_url/banner_url | TEXT | Nullable | — |
| theme_color | VARCHAR | Nullable | — |
| shipping_policy/return_policy | TEXT | Nullable | — |
| contact_email/contact_phone | VARCHAR | Nullable | — |
| free_shipping_threshold | DECIMAL(12,2) | Nullable | — |
| visit_count | INTEGER | Non nul | 0 |
| timestamps | TIMESTAMP | Nullable | — |

### categories

| Colonne | Type | Nullabilité | Contrainte |
|---|---|---|---|
| Id_categories | BIGINT PK | Non nul | — |
| name | VARCHAR | Non nul | — |
| slug | VARCHAR | Unique | — |
| category_type | VARCHAR(50) | Non nul | — |
| created_at | TIMESTAMP | Nullable | — |

### products

| Colonne | Type | Nullabilité | Contrainte |
|---|---|---|---|
| id | BIGINT PK | Non nul | — |
| Id_stores | BIGINT FK | Non nul | stores cascade |
| Id_categories | BIGINT FK | Nullable | categories set null |
| name | VARCHAR | Non nul | — |
| description | TEXT | Nullable | — |
| price/old_price | DECIMAL(12,2) | prix non nul | ancien nullable |
| stock | INTEGER | Non nul | 0 |
| image_url | LONGTEXT | Nullable | — |
| label/status | VARCHAR | label nullable | status default active |
| timestamps | TIMESTAMP | Nullable | — |

### product_variants

| Colonne | Type | Nullabilité | Défaut |
|---|---|---|---|
| id | BIGINT PK | Non nul | — |
| product_id | BIGINT FK | Non nul | cascade |
| option_name | VARCHAR | Non nul | color |
| option_value | VARCHAR | Non nul | — |
| stock | INTEGER | Non nul | 0 |
| timestamps | TIMESTAMP | — | — |

### addresses

| Colonne | Type | Nullabilité | Défaut |
|---|---|---|---|
| id | BIGINT PK | Non nul | — |
| user_id | BIGINT FK | Non nul | cascade |
| label/street/city | VARCHAR | Non nul | — |
| postal_code | VARCHAR | Nullable | — |
| country | VARCHAR | Non nul | Morocco |
| is_default | BOOLEAN | Non nul | false |
| timestamps | TIMESTAMP | — | — |

### bag_items

| Colonne | Type | Nullabilité | Contrainte |
|---|---|---|---|
| id | BIGINT PK | Non nul | — |
| user_id | BIGINT FK | Non nul | cascade |
| product_variant_id | BIGINT FK | Non nul | cascade |
| timestamps | TIMESTAMP | — | — |
| unicité | — | — | user_id + product_variant_id |

### conversations

| Colonne | Type | Nullabilité | Contrainte |
|---|---|---|---|
| id | BIGINT PK | Non nul | — |
| user_id | BIGINT FK | Unique | cascade |
| title | VARCHAR | Nullable | — |
| timestamps | TIMESTAMP | — | — |

### messages

| Colonne | Type | Nullabilité | Contrainte |
|---|---|---|---|
| id | BIGINT PK | Non nul | — |
| conversation_id | BIGINT FK | Non nul | cascade |
| role | VARCHAR | Non nul | — |
| content | TEXT | Non nul | — |
| timestamps | TIMESTAMP | — | — |

### orders

| Colonne | Type | Nullabilité | Défaut/contrainte |
|---|---|---|---|
| id | BIGINT PK | Non nul | — |
| user_id | BIGINT FK | Non nul | users cascade |
| store_id | BIGINT FK | Non nul | stores restrict delete |
| subtotal/total | DECIMAL(12,2) | Non nul | — |
| shipping_fee | DECIMAL(12,2) | Non nul | 0 |
| country | VARCHAR | Nullable | — |
| shipping_name/street/city/postal_code | VARCHAR | Nullable | snapshot |
| status | VARCHAR | Non nul | processing |
| tracking_number | VARCHAR | Nullable | — |
| timestamps | TIMESTAMP | — | — |

### order_items

| Colonne | Type | Nullabilité | Contraintes |
|---|---|---|---|
| id | BIGINT PK | Non nul | — |
| order_id | BIGINT FK | Non nul | cascade |
| product_id | BIGINT FK | Non nul | cascade |
| product_variant_id | BIGINT FK | Non nul | restrict |
| quantity | INTEGER | Non nul | 1 |
| unit_price | DECIMAL(12,2) | Non nul | — |
| total | DECIMAL(12,2) | Non nul | — |
| timestamps | TIMESTAMP | — | — |

### payments

| Colonne | Type | Nullabilité | Défaut |
|---|---|---|---|
| id | BIGINT PK | Non nul | — |
| order_id | BIGINT FK | Non nul | cascade |
| provider | VARCHAR | Non nul | — |
| provider_reference | VARCHAR | Nullable | — |
| amount | DECIMAL(12,2) | Non nul | — |
| currency | VARCHAR(10) | Non nul | MAD |
| status | VARCHAR | Non nul | pending |
| paid_at | TIMESTAMP | Nullable | — |
| timestamps | TIMESTAMP | — | — |

### reviews

| Colonne | Type | Nullabilité | Contraintes |
|---|---|---|---|
| Id_reviews | BIGINT PK | Non nul | — |
| rating | TINYINT | Non nul | non borné au niveau SQL ; API 1-5 |
| comment | TEXT | Nullable | — |
| Id_products | BIGINT FK | Non nul | cascade |
| Id_USER | BIGINT FK | Non nul | cascade |
| timestamps | TIMESTAMP | — | — |
| unicité | — | — | Id_USER + Id_products |

## 7.4 Relationalité finale

- `shoppers.user_id -> users.id`
- `sellers.user_id -> users.id`
- `stores.seller_id -> sellers.id`
- `store_owners.Id_stores -> stores.Id_stores`
- `store_owners.user_id -> users.id`
- `store_categories.Id_stores -> stores.Id_stores`
- `store_categories.Id_categories -> categories.Id_categories`
- `products.Id_stores -> stores.Id_stores`
- `products.Id_categories -> categories.Id_categories`
- `product_variants.product_id -> products.id`
- `addresses.user_id -> users.id`
- `bag_items.user_id -> users.id`
- `bag_items.product_variant_id -> product_variants.id`
- `store_follows.user_id -> users.id`
- `store_follows.Id_stores -> stores.Id_stores`
- `product_likes.user_id -> users.id`
- `product_likes.product_id -> products.id`
- `orders.user_id -> users.id`
- `orders.store_id -> stores.Id_stores`
- `order_items.order_id -> orders.id`
- `order_items.product_id -> products.id`
- `order_items.product_variant_id -> product_variants.id`
- `payments.order_id -> orders.id`
- `reviews.Id_PRODUCTS -> products.id`
- `reviews.Id_USER -> users.id`
- `conversations.user_id -> users.id`
- `messages.conversation_id -> conversations.id`

---

# 8. Spécifications MCTA

## 8.1 Processus P01 — Inscription

- Événement déclencheur : soumission `/signup`.
- Entrées : nom, email, mot de passe, rôle.
- Opérations : validation, contrôle unicité, hash automatique, création compte, création profil rôle, création jeton.
- Sorties : utilisateur, rôle, jeton.
- Exceptions : 422 données invalides, conflit email.
- Fin : redirection Shopper/Seller.

## 8.2 P02 — Authentification

- Déclencheur : soumission `/login`.
- Opérations : recherche utilisateur, contrôle mot de passe, détermination rôle, création jeton.
- Sortie : jeton et utilisateur.
- Exceptions : 401 invalid credentials.
- Fin : route protégée autorisée.

## 8.3 P03 — Synchronisation session

- Déclencheur : chargement frontend.
- Opérations : lecture localStorage, appel `/api/me`, mise à jour utilisateur ou effacement jeton.
- Sortie : utilisateur courant.
- Exceptions : 401, réseau indisponible.
- Fin : protection des routes.

## 8.4 P04 — Gestion du profil

- Déclencheur : PATCH `/api/me`.
- Opérations : validation, unicité email, mise à jour.
- Sortie : profil actualisé.

## 8.5 P05 — Création boutique

- Déclencheur : Seller soumet boutique.
- Opérations : contrôle Seller, validation, création, ajout propriétaire.
- Sorties : boutique.
- Exceptions : 403, 422.

## 8.6 P06 — Gestion produit

- Déclencheur : Seller soumet création/modification.
- Contrôle : possession boutique.
- Opérations : validation, ancien prix, catégorie, produit, variantes.
- Sortie : produit enrichi.
- Exceptions : 403, 404, 422.

## 8.7 P07 — Mise à jour stock

- Déclencheur : modification stock variante.
- Contrôle : propriété boutique.
- Opération : mise à jour stock.
- Exceptions : 404, 403, 422.

## 8.8 P08 — Gestion adresse

- Déclencheur : créer/modifier/supprimer adresse.
- Opérations : limite utilisateur, mise à jour défaut, remplacement défaut.
- Sorties : adresse ou confirmation.

## 8.9 P09 — Ajout panier

- Déclencheur : POST `/api/bag`.
- Opérations : contrôle variante, recherche doublon, création ou réponse existante.
- Sortie : ligne ou confirmation doublon.

## 8.10 P10 — Suppression panier

- Déclencheur : DELETE ligne ou panier.
- Opérations : limite utilisateur, suppression.
- Sortie : confirmation.

## 8.11 P11 — Like

- Déclencheur : POST/DELETE like.
- Opérations : contrôle produit, insertion/suppression, comptage.
- Sortie : état liked et nombre.

## 8.12 P12 — Suivi boutique

- Déclencheur : POST/DELETE follow.
- Opérations : contrôle boutique, insertion/suppression, comptage.
- Sortie : état following.

## 8.13 P13 — Checkout/Commande

- Déclencheur : POST `/api/orders`.
- Entrées : boutique, lignes variantes/quantités, adresse, frais.
- Opérations : validation, verrouillage variantes, contrôle boutique/stock, calcul prix/sous-total/total, création commande/lignes, décrément, vidage panier.
- Sortie : commande créée avec relations.
- Exceptions : 422 stock/croisement boutique, erreurs transactionnelles.
- Fin : stock décrémenté, commande persistée.

## 8.14 P14 — Paiement

- Déclencheur : POST paiement.
- Contrôle : propriétaire commande, montant égal total.
- Opération : création paiement pending.
- Sortie : paiement.
- Fin : aucun paiement paid automatisé.

## 8.15 P15 — Avis

- Déclencheur : POST avis.
- Contrôles : achat complet, paiement paid, produit acheté, unicité.
- Opérations : validation, création.
- Sorties : avis.

## 8.16 P16 — Conversation

- Déclencheur : open ou envoi message.
- Opérations : récupération/création conversation, création message, historique, AssistantService, création réponse.
- Sortie : messages/suggestions.

## 8.17 P17 — Fin conversation

- Déclencheur : DELETE finish.
- Opérations : suppression des messages.
- Sortie : confirmation.

## 8.18 P18 — Mise à jour statut commande

- Déclencheur : PATCH statut.
- Contrôles : Shopper propriétaire ou propriétaire boutique.
- Opérations : validation statut, mise à jour.
- Sortie : commande.

---

# 9. Spécifications MOT

## 9.1 Acteurs organisationnels

| Acteur | Responsabilités | Moyens |
|---|---|---|
| Visiteur | recherche publique | navigateur |
| Shopper | achat, avis, conversation | frontend React |
| Seller | boutique, produits, stock, commandes | portail Seller |
| Système Nexora | authentification, validations, intégrité | Laravel/Sanctum |
| Base de données | persistance et contraintes | SQLite/MySQL |
| Assistant IA | suggestions catalogue | Python/OpenRouter |
| Prestataire paiement | non implémenté | — |

## 9.2 Séquence organisationnelle type

| Phase | Acteur | Action | Automatisation |
|---|---|---|---|
| 1 | Visiteur | consulte catalogue | automatique |
| 2 | Visiteur | s'inscrit | mixte |
| 3 | Shopper | remplit panier | mixte |
| 4 | Shopper | choisit adresse/paiement | mixte |
| 5 | Système | valide stock et boutique | automatisée |
| 6 | Système | crée commande | automatisée |
| 7 | Système | décrémente stock | automatisée |
| 8 | Système | crée paiement pending | automatisée |
| 9 | Seller | prépare/expédie commande | manuelle |
| 10 | Seller | met à jour le statut | mixte |
| 11 | Shopper | confirme réception hors API | non implémenté |
| 12 | Système | commande peut devenir completed | via Seller/Shopper |
| 13 | Shopper | laisse avis | mixte |

## 9.3 Validations humaines

Validations implémentées ou susceptibles d'être humaines :

- connexion du vendeur ;
- publication du produit ;
- mise à jour du stock ;
- changement du statut commande ;
- choix adresse ;
- choix paiement ;
- fin conversation ;
- création avis.

Validations absentes :

- validation de paiement externe ;
- confirmation de livraison par le livreur ;
- modération des avis ;
- modération des boutiques ou produits ;
- administration globale.

---

# 10. CVO — Cycle de Vie des Objets

## 10.1 Compte utilisateur

| Etat | Déclencheur | Conditions | Etat suivant |
|---|---|---|---|
| Inexistant | aucun | — | En attente d'inscription |
| En attente d'inscription | soumission formulaire | validation réussie | Actif |
| Actif | création réussie | email unique | Actif |
| Déconnecté | logout | jeton valide | Actif hors session |
| Session invalide | 401/jeton expiré | jeton invalide | Déconnecté |

Statuts DB possibles : `is_active=true/false`, mais aucune opération de désactivation est exposée actuellement.

## 10.2 Boutique

| Etat | Déclencheur | Conditions | Etat suivant |
|---|---|---|---|
| Inexistante | aucun | — | Brouillon création |
| Active | Seller crée | validation | Active |
| Modifiée | Seller propriétaire update | autorisation | Active |
| Supprimée | Seller propriétaire delete | autorisation | Final |

Interdits : boutique modifiée par non propriétaire, boutique supprimée avec contraintes d'intégrité selon cascade.

## 10.3 Produit

| Etat | Déclencheur | Conditions | Etat suivant |
|---|---|---|---|
| Inexistant | — | — | Brouillon |
| Actif | création ou statut active | validation | Actif |
| Brouillon | statut draft | Seller propriétaire | Brouillon |
| Rupture | stock zéro | stock mis à jour | Rupture |
| Supprimé | delete | propriétaire | Final |

Les états ne sont pas imposés comme machine d'état mais par valeurs `active/draft` et stock.

## 10.4 Variante

| Etat | Déclencheur | Conditions | Etat suivant |
|---|---|---|---|
| Inexistante | — | — | Créée |
| Créée | création couleur/option | produit existant | Stockable |
| Stockable | stock > 0 | stock suffisant | Stockable |
| Indisponible | stock = 0 | stock nul | Indisponible |
| Supprimée | variante supprimée | produit supprimé ou couleur remplacée | Final |

## 10.5 Ligne panier

| Etat | Déclencheur | Conditions | Etat suivant |
|---|---|---|---|
| Absente | — | — | Absente |
| Créée | premier ajout | variante existante | Présente |
| Déjà présente | ajout doublon | couple unique existe | Présente |
| Supprimée | retrait | propriétaire | Absente |
| Vidée | checkout ou clear | propriétaire | Absente |

La quantité n'a pas de cycle de vie côté base.

## 10.6 Commande

| Etat | Déclencheur | Responsable | Etat suivant |
|---|---|---|---|
| Créée/Processing | checkout | Shopper/Système | Processing |
| Expédiée | PATCH shipped | Seller ou Shopper | Shipped |
| Terminée | PATCH completed | Seller ou Shopper | Completed |
| Annulée | PATCH cancelled | Seller ou Shopper | Cancelled |

L'API autorise le passage de n'importe quel état vers n'importe quel état permis, aucune machine d'état stricte n'empêche par exemple cancelled -> completed. C'est une ambiguïté à confirmer.

## 10.7 Paiement

| Etat | Déclencheur | Conditions | Etat suivant |
|---|---|---|---|
| Pending | création paiement | montant égal total | Pending |
| Paid | fournisseur externe | non implémenté | Paid |
| Échec | fournisseur externe | non implémenté | Final/Echec |

Seul Pending est créé par l'API actuelle.

## 10.8 Adresse

| Etat | Déclencheur | Etat suivant |
|---|---|---|
| Non enregistrée | — | Inexistante |
| Secondaire | création | Secondaire |
| Par défaut | première création ou mise à jour | Défaut |
| Supprimée | delete | Final |

## 10.9 Avis

| Etat | Déclencheur | Etat suivant |
|---|---|---|
| Inexistant | — | Inexistant |
| Eligibilité vérifiée | achat completed + paiement paid | Éligible |
| Publié | POST valide | Publié |
| Modifié | PUT auteur | Publié |
| Supprimé | DELETE auteur | Final |

## 10.10 Conversation

| Etat | Déclencheur | Etat suivant |
|---|---|---|
| Inexistante | — | Inexistante |
| Ouverte | open ou premier message | Active |
| Active | messages | Active |
| Terminée | finish | Vide |

---

# 11. Relations API et flux de données

## 11.1 Authentification

| Action | Méthode | Route | Auth |
|---|---|---|---|
| Inscription | POST | `/api/register` | Non |
| Connexion | POST | `/api/login` | Non |
| Déconnexion | POST | `/api/logout` | Sanctum |
| Profil | GET | `/api/me` | Sanctum |
| Profil | PATCH | `/api/me` | Sanctum |

## 11.2 Boutique et produit

| Action | Méthode | Route | Auth |
|---|---|---|---|
| Liste boutiques | GET | `/api/stores` | Non |
| Boutique | GET | `/api/stores/{id}` | Non |
| Créer boutique | POST | `/api/stores` | Seller |
| Modifier | PUT | `/api/stores/{id}` | Propriétaire |
| Supprimer | DELETE | `/api/stores/{id}` | Propriétaire |
| Liste produits | GET | `/api/products` | Non |
| Produits boutique | GET | `/api/stores/{store}/products` | Non |
| Produit | GET | `/api/products/{product}` | Non |
| Créer | POST | `/api/stores/{store}/products` | Propriétaire |
| Modifier | PUT | `/api/stores/{store}/products/{product}` | Propriétaire |
| Supprimer | DELETE | `/api/stores/{store}/products/{product}` | Propriétaire |

## 11.3 Catégories et relations

| Action | Méthode | Route | Auth |
|---|---|---|---|
| Liste catégories | GET | `/api/categories` | Non |
| Catégorie | GET | `/api/categories/{id}` | Non |
| Créer | POST | `/api/categories` | Seller |
| Modifier | PUT | `/api/categories/{id}` | Seller |
| Supprimer | DELETE | `/api/categories/{id}` | Seller |
| Associer | POST | `/api/stores/{store}/categories/{category}` | Propriétaire |
| Dissocier | DELETE | `/api/stores/{store}/categories/{category}` | Propriétaire |

## 11.4 Likes, follows, panier

| Action | Méthode | Route | Auth |
|---|---|---|---|
| Liste likes | GET | `/api/likes` | Shopper |
| Toggle like | POST | `/api/likes/{product}/toggle` | Shopper |
| Ajouter like | POST | `/api/products/{product}/like` | Shopper |
| Retirer like | DELETE | `/api/products/{product}/like` | Shopper |
| Suivre | POST | `/api/stores/{store}/follow` | Shopper |
| Ne plus suivre | DELETE | `/api/stores/{store}/follow` | Shopper |
| Lire panier | GET | `/api/bag` | Shopper |
| Ajouter panier | POST | `/api/bag` | Shopper |
| Mise à jour ligne | PUT | `/api/bag/{id}` | Toujours 422 |
| Supprimer ligne | DELETE | `/api/bag/{id}` | Shopper |
| Vider panier | DELETE | `/api/bag` | Shopper |

## 11.5 Adresses, commandes, paiements

| Action | Méthode | Route | Auth |
|---|---|---|---|
| Adresses | GET/POST | `/api/addresses` | Sanctum |
| Adresse | PUT/DELETE | `/api/addresses/{id}` | Sanctum |
| Commandes | GET/POST | `/api/orders` | Sanctum |
| Commande | GET | `/api/orders/{order}` | Propriétaire |
| Statut | PATCH | `/api/orders/{order}/status` | Shopper/StoreOwner |
| Paiements | GET/POST | `/api/orders/{order}/payments` | Propriétaire commande |

## 11.6 Avis et conversation

| Action | Méthode | Route | Auth |
|---|---|---|---|
| Avis produit | GET | `/api/products/{product}/reviews` | Non |
| Ajouter avis | POST | `/api/products/{product}/reviews` | Sanctum |
| Modifier avis | PUT | `/api/reviews/{review}` | Auteur |
| Supprimer avis | DELETE | `/api/reviews/{review}` | Auteur |
| Ouvrir conversation | POST | `/api/conversation/open` | Sanctum |
| Lire messages | GET | `/api/conversation/messages` | Sanctum |
| Envoyer | POST | `/api/conversation/messages` | Sanctum |
| Fin | DELETE | `/api/conversation/finish` | Sanctum |

## 11.7 Réponses d'erreur attendues

- 401 : utilisateur non authentifié ou jeton invalide.
- 403 : autorisation insuffisante.
- 404 : ressource introuvable ou hors périmètre utilisateur.
- 422 : données invalides, stock insuffisant, mauvais montant, doublon ou règle métier.
- 409 : avis déjà existant.

---

# 12. Implémentation, partiellement implémenté et absent

## 12.1 Implémenté sur le backend

- comptes, profils, login/logout ;
- rôles Shopper/Seller ;
- boutiques, catégories, produits, variantes ;
- propriétaires ;
- panier par variante ;
- likes/follows ;
- adresses ;
- commandes transactionnelles ;
- paiements pending ;
- avis avec conditions ;
- conversations/messages ;
- assistant Python.

## 12.2 Partiellement implémenté

- analytics vendeur ;
- clients vendeur ;
- statistiques vendeur ;
- produit/rating agrégé ;
- suivi des boutiques côté liste shopper ;
- gestion du statut commande ;
- paiement externe ;
- confirmation de livraison ;
- administration.

## 12.3 Présent uniquement dans le frontend ou les données JSON

- données JSON de boutiques, produits, utilisateurs, statistiques ;
- aperçus locaux ;
- contexte de démonstration ;
- boutons de reset ;
- quantité locale dans le panier ;
- favoris locaux ;
- notes locales de produits ;
- pages statistiques, clients et portail vendeur.

## 12.4 Contraire à la règle réelle

- Quantité de panier frontend vs aucune quantité backend.
- Prix/répartition affichés en USD avec `$` dans certains composants alors que Nexora utilise Mad/MAD.
- Statut seeder `delivered` vs API `completed/shipped/cancelled/processing`.
- Seller réel peut être lié à plusieurs propriétaires via `store_owners`, mais MCD exige aussi une relation conceptuelle Seller-Boutique 1,N selon le modèle `seller_id`.
- Aucun champ de quantité dans bag items.
- Paiement card/cod au frontend crée seulement un pending.
- Aucun endpoint de confirmation payé.
- Aucun endpoint de suivi des followers suivi par l'utilisateur.
- Le frontend maintient des données locales qui peuvent diverger du backend.

---

# 13. Incohérences, ambiguïtés et questions

## 13.1 Incohérences confirmées

1. `Shopper` et `Seller` sont deux profils spécialisés d'un `User`, mais les contraintes actuelles permettent techniquement plusieurs profils dans la base.
2. `SellerController.store` empêche la création d'un Seller pour un autre utilisateur, mais la route expose encore une création Seller publique aux authentifiés Sellers.
3. Le panier frontend représente des quantités ; le backend ne les stocke pas.
4. Le seeder se réfère à `delivered`, alors que l'API expose `completed`.
5. Le frontend peut afficher du contenu démonstration alors que les données réelles sont disponibles.
6. Les pages de statistiques/clients n'ont pas d'API complète.
7. Les paiements restent pending et aucun webhook ni fournisseur n'est implémenté.
8. Le statut de paiement paid ne peut pas être affecté par le frontend.
9. L'adresse de livraison utilisée au checkout peut être saisie dans un formulaire non enregistré ; le snapshot d'adresse n'est pas un lien vers Address.
10. Certains fichiers suivis par Git ne sont pas présents dans le dossier de travail actuel, notamment plusieurs contrôleurs, migrations, services et modèles. Cela empêche une exécution fiable si le dossier de travail est utilisé seul.

## 13.2 Questions nécessitant une décision humaine

1. Le modèle doit-il permettre qu'un seul utilisateur possède simultanément les rôles Shopper et Seller ?
2. Une commande doit-elle être livrée sur plusieurs adresses et plusieurs boutiques ?
3. Une boutique doit-elle avoir un Seller principal plus des propriétaires supplémentaires ?
4. Les quantités du panier doivent-elles être persistantes dans `bag_items` ?
5. La quantité locale doit-elle être supprimée ou synchronisée avec le MLD ?
6. Le statut livré doit-il être renommé `completed` partout, ou un nouveau statut `delivered` doit-il être ajouté ?
7. Une annulation doit-elle être autorisée après expédition ?
8. Une commande expédiée peut-elle revenir à processing ?
9. Un paiement peut-il avoir plusieurs tentatives pour une commande ?
10. Qui peut valider un paiement : shopper, seller, système ou fournisseur externe ?
11. Les avis doivent-ils être modérés ?
12. Les avis doivent-ils avoir une seule date ou plusieurs dates de modification ?
13. Une variante peut-elle représenter taille, couleur ou matériau, ou uniquement couleur ?
14. Les catégories sont-elles communes ou spécifiques à une boutique ?
15. Les statistiques vendeur doivent-elles être calculées en temps réel ou stockées ?
16. Existe-t-il une administration prévue mais absente du code ?

## 13.3 Questions relatives aux CVO

1. Existe-t-il un cycle `processing -> shipped -> completed`, ou chacun des statuts est-il indépendant ?
2. Peut-on annuler une commande processing uniquement ?
3. Peut-on expédier une commande completed ?
4. Peut-on annuler une commande paid ?
5. Un paiement pending peut-il devenir paid sans fournisseur ?
6. Une variante peut-elle être supprimée si elle reste dans des lignes historiques ?

---

# 14. Sources utilisées

## Backend

- `backend/routes/api.php`
- `backend/routes/web.php`
- `backend/app/Http/Controllers/Zahid/AuthController.php`
- `backend/app/Http/Controllers/Zahid/AccountController.php`
- `backend/app/Http/Controllers/Zahid/OrderController.php`
- `backend/app/Http/Controllers/Zahid/MessageController.php`
- `backend/app/Http/Controllers/Zahid/ConversationController.php`
- `backend/app/Http/Controllers/Manal/StoreController.php`
- `backend/app/Http/Controllers/Manal/CategoryController.php`
- `backend/app/Http/Controllers/Manal/ReviewController.php`
- `backend/app/Http/Controllers/Oussama/ProductController.php`
- `backend/app/Http/Controllers/Oussama/StoreOwnerController.php`
- `backend/app/Http/Controllers/Oussama/StoreCategoryController.php`
- `backend/app/Http/Controllers/Oussama/StoreFollowController.php`
- `backend/app/Http/Controllers/Oussama/ProductLikeController.php`
- `backend/app/Services/Zahid/AssistantService.php`
- `backend/app/Models/**/*.php`
- `backend/database/migrations/**/*.php`
- `backend/database/seeders/**/*.php`
- `backend/tests/Feature/BackendQaTest.php`

## Frontend

- `frontend/src/App.tsx`
- `frontend/src/pages/**/*.tsx`
- `frontend/src/components/**/*.tsx`
- `frontend/src/contexts/**/*.tsx`
- `frontend/src/services/**/*.ts`
- `frontend/src/types/**/*.ts`
- `frontend/src/data/**/*.ts`
- `frontend/src/data/**/*.json`
