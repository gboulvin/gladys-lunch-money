# Lunch Money

Suivez votre budget [Lunch Money](https://lunchmoney.app) dans Gladys : chiffres du mois, soldes des comptes, alertes et widget de tableau de bord. L'intégration lit seulement vos données, via l'API cloud de Lunch Money.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Lunch Money** et cliquez sur **Installer**.
3. Attendez que le conteneur démarre : l'intégration apparaît dans la liste.

## Configuration

Dans Lunch Money, ouvrez **Settings > Developers** et créez un jeton d'accès. Dans l'onglet **Configuration** de l'intégration, collez-le dans **Clé d'API**, enregistrez, puis cliquez sur **Tester la connexion**. L'intervalle de rafraîchissement (5 minutes minimum, 15 par défaut) règle la fréquence de lecture de Lunch Money.

## Appareils

Ouvrez l'onglet **Découverte** et ajoutez l'appareil **Lunch Money budget**. Il porte quatre valeurs en lecture seule : budgété, dépensé et restant pour le mois en cours (catégories budgétées uniquement, dans votre devise principale), et le solde net de vos comptes (les comptes de crédit et de prêt comptent en négatif). Une fois Lunch Money lu, les valeurs se mettent à jour à l'intervalle configuré.

## Scènes et tableaux de bord

**Déclencheurs** : _Budget dépassé_ (une catégorie dépasse son budget mensuel ; filtre de catégorie facultatif ; variables `category`, `budgeted`, `spent`) et _Nouvelles transactions à vérifier_ (variables `count`, `new_count`). Ils se déclenchent quand la situation change, jamais à chaque rafraîchissement.

**Action** : _Actualiser le budget_ lit Lunch Money tout de suite et renvoie `remaining`, `spent`, `over_budget_count` et `uncleared_count` aux actions suivantes de la scène.

**Widget** : _Aperçu du budget_ affiche le budget restant, le solde net, les catégories hors budget, les transactions à vérifier et un bouton _Actualiser_.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-lunch-money/issues). Ne publiez jamais votre clé d'API.
