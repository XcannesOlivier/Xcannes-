# Maintenance des catalogues XCANNES

Le namespace `common` réunit les textes de l’interface web publique, du wallet web et de sa démonstration. Le français sert de référence. L’anglais reste la langue chargée par défaut et la langue de repli. Les chaînes du wallet natif, de la PWA autonome et des API relèvent de leurs chantiers respectifs.

## Inventaire et revue

- `i18n:audit` produit un rapport JSON avec les emplacements des usages, la couverture brute par locale, les clés à examiner et le détail des contrôles. Utiliser `npm run --silent i18n:audit` pour obtenir uniquement le JSON.
- `i18n:check` compare les constats actuels au registre exact. Le mode `--strict` signale aussi les écarts connus et retourne 1 tant qu’ils existent. `--json` donne le diagnostic complet. `--locales-dir <dossier>` permet de contrôler une copie des 47 catalogues.
- `i18n:test` utilise des jeux de données temporaires avec les traductions et les appels attendus. Les cas négatifs couvrent notamment le JSON invalide, un doublon JSON, une forme arabe manquante, la perte d’une clé dynamique, une interpolation erronée et une valeur vide altérée.
- L’inventaire suit les imports depuis les pages Next.js, y compris les imports dynamiques littéraux. Il résout les appels littéraux, les constantes et les branches statiquement accessibles. Les références trouvées dans les scripts, tests ou composants hors parcours restent visibles comme indices. Un appel dynamique non résolu demande une entrée documentée dans `usage.json`. Pour les clés déterminées par des données externes ou de nouvelles branches d’un appel existant, la revue du code doit vérifier que le registre contient toutes les valeurs possibles.
- La détection linguistique signale des indices tels qu’une phrase identique au français ou à l’anglais, ou l’absence du script attendu pour certaines locales. Ces indices demandent une relecture. Les emprunts, les marques et les formulations proches entre langues peuvent les déclencher.

## Registre

- [usage.json](usage.json) documente les expressions dynamiques repérées lors de l’audit, les champs transmis à partir du JSON de l’accueil et les familles plurielles. Les titres d’explication invariants utilisent une seule forme pour les parcours à nombre d’étapes imposé. Les deux familles `home_send_explanation.count` et `home_convert_explanation.activity.count` sont conservées pour la maintenance des pluriels historiques.
- [exceptions.json](exceptions.json) liste les clés historiques conservées, les clés dont le retrait a été validé, les valeurs volontairement vides, les dossiers éditoriaux ouverts et les relectures ciblées. `regionalForms` permet de documenter une forme locale légitime par locale et clé. `omittedPluralForms` consigne les formes volontairement absentes des familles historiques. Les catégories applicables proviennent de `Intl.PluralRules`, comme dans i18next.
- [known-issues.json](known-issues.json) fixe l’état initial et regroupe les constats par code. Chaque ligne contient la locale, la clé ou le fichier et une empreinte du constat. Une interpolation différente, un nouveau texte dans un autre composant ou la perte d’une autre clé crée un constat distinct. Supprimer l’entrée précise quand l’écart est corrigé. Le contrôle standard demande de retirer les exceptions résolues pour éviter qu’une réapparition soit tolérée. Les variantes légitimes et les valeurs vides validées se déclarent dans `exceptions.json`, avec le motif dans la revue du changement. Les catégories JSON invalide, doublon, ambiguïté de structure et namespace inconnu exigent une correction.
- `archivedEditorialReview` recense les formulations archivées sur décision éditoriale. Les valeurs existantes restent dans les catalogues. Le plan de synchronisation ignore leurs absences et le contrôle signale tout nouvel usage actif.

L’état initial comporte 3 723 constats. Les 2 000 indices linguistiques sont des pistes de relecture. Les 831 absences actives correspondent aux formulations en attente. Les autres constats comportent 388 entrées de référence à compléter, 184 textes écrits en dur repérés par l’analyse, 106 clés propres à leur locale dont l’usage reste à vérifier, 94 marqueurs de glossaire, 72 décisions éditoriales en attente, 44 relectures ciblées, 3 écarts d’interpolation et 1 forme plurielle historique manquante. Une même entrée peut produire plusieurs constats.

## Synchronisation

Lancer `npm run --silent i18n:sync -- --locale es` pour obtenir le plan. Les entrées exposent le chemin JSON, le texte français, l’activité de la clé et le statut éditorial. Le champ `newGap` indique une absence nouvelle au regard du registre. Le plan distingue les textes à traduire, les références françaises à compléter et les textes qui demandent une validation. En cas de pluriel propre à une locale, la forme française `_other` fournit le texte de référence lorsque la catégorie locale est absente du français.

Après relecture humaine, préparer un fichier JSON avec un tableau `translations`. Pour chaque entrée, reprendre les champs `locale`, `key` et `source` du plan et fournir le texte cible sous `value`. Appliquer avec `npm run i18n:sync -- --apply <fichier.json>`. L’application vérifie le texte source, les variables, les balises et les retours à la ligne avant toute écriture. Une clé déjà présente avec une valeur différente bloque le lot. Réexécuter le même lot déjà appliqué est sans effet. Retirer ensuite du registre les écarts résolus et relancer le contrôle. Les valeurs vides et les formulations en attente se traitent en revue éditoriale.

Exemple de fichier pour une clé fictive.

```json
{
  "translations": [
    {
      "locale": "en",
      "key": "example.greeting",
      "source": "Bonjour, {{name}}",
      "value": "Hello, {{name}}"
    }
  ]
}
```

### Arabe régional

La source des 18 variantes régionales est [ar-regional.json](../../public/locales/ar-regional.json). Les chemins `public/locales/ar-XX/common.json` sont des liens symboliques relatifs. L’outil d’audit vérifie la présence de la source et la cible de chaque lien. Les applications continuent à demander leur locale régionale au chemin historique. Le catalogue `ar/common.json` reste indépendant.

Lancer `npm run --silent i18n:sync -- --locale ar-regional` pour préparer une traduction commune. La demande d’une locale liée, par exemple `--locale ar-LB`, affiche le même plan avec les locales concernées dans `appliesTo`. Dans un lot relu, utiliser `"locale": "ar-regional"` pour écrire la source commune en une seule opération. Éditer la source commune directement pour une correction manuelle.

Pour une exception régionale relue, copier la source dans un fichier régulier temporaire placé dans le répertoire de la locale, puis renommer ce fichier par-dessus le lien `common.json`. Déclarer la locale et le motif dans `regionalVariants.ar.standalone` de [exceptions.json](exceptions.json). Cette locale a ensuite son propre plan de synchronisation. Les corrections communes futures doivent être reportées dans les catalogues régionaux indépendants lorsque leur contexte le permet.

Le checkout doit préserver les liens symboliques. Pour préparer un export de fichiers statiques vers un support sans liens, copier les fichiers en résolvant les liens dans le répertoire d’export. Le contrôle accepte aussi les anciens instantanés de catalogues complets via `--locales-dir`.

Pour revenir aux catalogues indépendants, sauvegarder la source commune et remplacer chaque lien par une copie régulière via un fichier temporaire. Garder les variantes déjà indépendantes. Rétablir les outils i18n de la révision précédant la mutualisation, puis retirer le fichier partagé après vérification qu’aucun lien ne le cible. Contrôler les empreintes des catalogues et relancer `npm run i18n:check`.

### Luxembourgeois, romanche et wu

| Locale | Absences actives au début de la reprise | Absences actives actuelles | Absences historiques archivées |
| --- | ---: | ---: | ---: |
| Luxembourgeois (`lb`) | 683 | 0 | 19 |
| Romanche (`rm-CH`) | 677 | 0 | 19 |
| Wu (`wuu`) | 681 | 0 | 19 |

Chaque catalogue contient désormais toutes les entrées actives requises par l’audit. Les formulations de frais, de réserves, de signatures et de suivi de paiement du dernier lot restent à faire relire par une personne maîtrisant la locale et le vocabulaire financier. Les catalogues suivent le Rumantsch Grischun et l’usage shanghaïen retenus précédemment.

Dans l’environnement Node de vérification, `Intl.PluralRules("wuu")` résout les règles vers `en-US`. Le plan conserve les formes sélectionnées par i18next dans cet environnement. Comparer les catégories côté navigateur lors des tests de la future migration.

Conserver les formulations archivées dans le registre. Vérifier au navigateur les libellés longs, les variables et les pluriels sur les parcours fictifs.

## Étude du chargement

L’accueil et le contact embarquent le français ou la locale demandée ainsi que l’anglais via leurs imports de catalogues. Le wallet, le succès et l’avertissement utilisent `getPageTranslations` avec le namespace `common`. Les pages concernées incluent les ressources dans `__NEXT_DATA__`. Même une page courte peut ainsi expédier deux catalogues complets.

La colonne mesurée reprend les données Next.js de la phase 4. L’estimation rejoue le même document avec une sélection statique des clés atteignables par page, des lectures directes et des formes plurielles. Elle conserve les autres données de page. Les tailles sont en octets. Le gzip concerne le bloc des traductions. Ces chiffres illustrent le potentiel avant prise en compte des clés de sécurité, de l’incertitude dynamique et du coût des requêtes supplémentaires.

| Route | Données Next.js mesurées | Données estimées | Bloc i18n gzip actuel → estimé |
| --- | ---: | ---: | ---: |
| `/` | 144 729 | 65 466 | 39 701 → 15 767 |
| `/fr` | 297 753 | 130 216 | 82 694 → 32 528 |
| `/ar-AE` | 313 585 | 138 461 | 86 072 → 34 442 |
| `/fr/contact` | 290 820 | 5 102 | 82 694 → 1 423 |
| `/fr/disclaimer` | 291 295 | 10 003 | 82 764 → 2 899 |
| `/fr/wallet` | 291 291 | 102 658 | 82 764 → 29 540 |

Les 18 variantes arabes régionales ont un contenu identique entre elles. Le catalogue arabe générique diffère sur deux entrées. Mutualiser les variantes régionales ferait économiser environ 3,02 Mo de fichiers bruts ou 0,80 Mo gzip sur un ensemble des fichiers, soit 17 copies du catalogue régional. Le gain par visite serait surtout lié à la réutilisation du cache entre variantes. Le choix régional, les formats, le sens RTL et les éventuelles surcharges distinctes doivent rester attachés à la locale demandée.

### Migration soumise à validation

1. Relever pour chaque route les clés utilisées, les lectures JSON et les chemins indirects. Mesurer `__NEXT_DATA__`, le volume transféré, le nombre de requêtes, le délai d’affichage et les erreurs sur un échantillon de locales LTR et RTL.
2. Piloter sur le contact. Garder un namespace partagé pour la navigation et les composants transverses. Déplacer les textes propres à la page dans un namespace de route. Charger côté serveur les deux langues nécessaires et transmettre exactement ces ressources au navigateur pour le premier rendu.
3. Étendre aux autres pages publiques. Séparer les textes de la démonstration et leurs parcours conditionnels. Mesurer les gains avant chaque extension. Garder les familles de pluriels et leurs interpolations dans le même namespace.
4. Étudier ensuite le wallet. Charger au premier rendu le socle du tableau de bord et les libellés utiles aux états de sécurité et d’erreur immédiats. Charger à la demande les traductions de l’envoi, de la conversion et des relevés à l’ouverture ou au préchargement des modules. Tester les transitions rapides, langues changées pendant un chargement, échecs de réseau, caches et parcours rares avec les données de test.
5. Mutualiser les catalogues arabes identiques avec un contenu commun identifiable par empreinte et des surcharges régionales explicites. Préserver l’anglais pour chaque namespace chargé et vérifier la résolution actuelle de `lngs`, des clés manquantes et des valeurs volontairement vides. Rejouer les parcours d’hydratation, les pluriels arabes et le parcours RTL avant validation.
