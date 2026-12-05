# Jeu de données AfricanVoices — licence et règles

## Licence

Les enregistrements et leurs métadonnées publiés sont sous licence
**Creative Commons Attribution 4.0 International (CC BY 4.0)** :
https://creativecommons.org/licenses/by/4.0/deed.fr

Attribution à citer : « Contributeurs et contributrices AfricanVoices ».

La licence est définie dans `src/lib/consent.ts` (`DATASET_LICENSE`). La changer
implique de modifier la page `/consentement` et d'incrémenter `CONSENT_VERSION` :
les contributions déjà recueillies restent sous la version acceptée.

## Consentement

- Texte public : page `/consentement` (source : `src/app/consentement/page.tsx`).
- Chaque contributeur garde `consentVersion` (version du texte) et `consentedAt`.
- Le formulaire et l'API refusent toute contribution sans consentement.

## Mineurs

Contribution réservée aux **18 ans et plus** : la tranche « Moins de 18 ans »
n'est plus proposée et l'API la refuse (422). Il n'y a pas de parcours
d'autorisation parentale.

## Exports (équipe uniquement)

| Lien | Contenu | Usage |
|------|---------|-------|
| `/api/export` | tout, avec pseudonymes et noms de fichiers | interne, ne pas publier |
| `/api/export?public=1` | enregistrements `USABLE`, consentis, d'adultes ; sans pseudonyme ni nom de fichier | version publiable |

## Demandes de retrait

Le contributeur donne la **référence** affichée après l'envoi (identifiant de
l'enregistrement). L'équipe supprime l'enregistrement et son fichier audio, puis
l'exclut des versions suivantes du jeu de données. L'adresse affichée sur
`/consentement` se règle avec la variable `CONTACT_EMAIL`.

## Avant de publier une version

- n'utiliser que l'export `?public=1` ;
- écouter un échantillon pour repérer des noms, numéros ou adresses prononcés ;
- joindre ce fichier et la licence à la publication.

> Ce texte n'est pas un avis juridique. Faites-le relire au regard des lois
> sur les données personnelles des pays où vous collectez.
