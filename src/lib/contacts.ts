// Données mockées de 50 contacts.
// 20 acquéreurs, 20 propriétaires, 10 rapprochements.

export type ContactType = 'acquereur' | 'proprietaire' | 'rapprochement'

export interface Contact {
  id: string
  type: ContactType
  prenom: string
  nom: string
  email: string
  telephone: string
  ville: string
  codePostal: string
  dateAjout: string // YYYY-MM-DD
  // Acquéreur
  budgetMin?: number
  budgetMax?: number
  surfaceMin?: number
  typeBienRecherche?: 'Maison' | 'Appartement' | 'Terrain' | 'Local commercial'
  // Propriétaire
  adresseBien?: string
  surfaceBien?: number
  prixEstime?: number
  typeBien?: 'Maison' | 'Appartement' | 'Terrain' | 'Local commercial'
  // Rapprochement
  matchAvec?: string // nom du contact rapproché
  scoreMatch?: number // 0-100
}

export const CONTACTS: Contact[] = [
  // ============ 20 ACQUÉREURS ============
  { id: 'a01', type: 'acquereur', prenom: 'Lucas', nom: 'Martin', email: 'lucas.martin@email.fr', telephone: '06 12 34 56 78', ville: 'Arras', codePostal: '62000', dateAjout: '2026-05-12', budgetMin: 180000, budgetMax: 220000, surfaceMin: 80, typeBienRecherche: 'Maison' },
  { id: 'a02', type: 'acquereur', prenom: 'Camille', nom: 'Dubois', email: 'camille.dubois@email.fr', telephone: '06 23 45 67 89', ville: 'Hénin-Beaumont', codePostal: '62110', dateAjout: '2026-05-14', budgetMin: 140000, budgetMax: 170000, surfaceMin: 70, typeBienRecherche: 'Appartement' },
  { id: 'a03', type: 'acquereur', prenom: 'Théo', nom: 'Lefebvre', email: 'theo.lefebvre@email.fr', telephone: '06 34 56 78 90', ville: 'Lens', codePostal: '62300', dateAjout: '2026-05-15', budgetMin: 200000, budgetMax: 260000, surfaceMin: 100, typeBienRecherche: 'Maison' },
  { id: 'a04', type: 'acquereur', prenom: 'Sarah', nom: 'Garcia', email: 'sarah.garcia@email.fr', telephone: '06 45 67 89 01', ville: 'Lille', codePostal: '59000', dateAjout: '2026-05-16', budgetMin: 250000, budgetMax: 320000, surfaceMin: 90, typeBienRecherche: 'Appartement' },
  { id: 'a05', type: 'acquereur', prenom: 'Hugo', nom: 'Petit', email: 'hugo.petit@email.fr', telephone: '06 56 78 90 12', ville: 'Douai', codePostal: '59500', dateAjout: '2026-05-18', budgetMin: 160000, budgetMax: 200000, surfaceMin: 75, typeBienRecherche: 'Maison' },
  { id: 'a06', type: 'acquereur', prenom: 'Emma', nom: 'Roux', email: 'emma.roux@email.fr', telephone: '06 67 89 01 23', ville: 'Béthune', codePostal: '62400', dateAjout: '2026-05-19', budgetMin: 130000, budgetMax: 160000, surfaceMin: 65, typeBienRecherche: 'Appartement' },
  { id: 'a07', type: 'acquereur', prenom: 'Antoine', nom: 'Moreau', email: 'antoine.moreau@email.fr', telephone: '06 78 90 12 34', ville: 'Saint-Omer', codePostal: '62500', dateAjout: '2026-05-20', budgetMin: 220000, budgetMax: 280000, surfaceMin: 110, typeBienRecherche: 'Maison' },
  { id: 'a08', type: 'acquereur', prenom: 'Léa', nom: 'Simon', email: 'lea.simon@email.fr', telephone: '06 89 01 23 45', ville: 'Calais', codePostal: '62100', dateAjout: '2026-05-21', budgetMin: 150000, budgetMax: 190000, surfaceMin: 70, typeBienRecherche: 'Maison' },
  { id: 'a09', type: 'acquereur', prenom: 'Maxime', nom: 'Laurent', email: 'maxime.laurent@email.fr', telephone: '06 90 12 34 56', ville: 'Roubaix', codePostal: '59100', dateAjout: '2026-05-22', budgetMin: 180000, budgetMax: 230000, surfaceMin: 85, typeBienRecherche: 'Appartement' },
  { id: 'a10', type: 'acquereur', prenom: 'Chloé', nom: 'Bernard', email: 'chloe.bernard@email.fr', telephone: '06 11 22 33 44', ville: 'Tourcoing', codePostal: '59200', dateAjout: '2026-05-23', budgetMin: 170000, budgetMax: 210000, surfaceMin: 80, typeBienRecherche: 'Maison' },
  { id: 'a11', type: 'acquereur', prenom: 'Nathan', nom: 'Thomas', email: 'nathan.thomas@email.fr', telephone: '06 22 33 44 55', ville: 'Arras', codePostal: '62000', dateAjout: '2026-05-24', budgetMin: 240000, budgetMax: 300000, surfaceMin: 120, typeBienRecherche: 'Maison' },
  { id: 'a12', type: 'acquereur', prenom: 'Manon', nom: 'Robert', email: 'manon.robert@email.fr', telephone: '06 33 44 55 66', ville: 'Hénin-Beaumont', codePostal: '62110', dateAjout: '2026-05-25', budgetMin: 120000, budgetMax: 150000, surfaceMin: 60, typeBienRecherche: 'Appartement' },
  { id: 'a13', type: 'acquereur', prenom: 'Bastien', nom: 'Richard', email: 'bastien.richard@email.fr', telephone: '06 44 55 66 77', ville: 'Lens', codePostal: '62300', dateAjout: '2026-05-26', budgetMin: 195000, budgetMax: 245000, surfaceMin: 95, typeBienRecherche: 'Maison' },
  { id: 'a14', type: 'acquereur', prenom: 'Clara', nom: 'Durand', email: 'clara.durand@email.fr', telephone: '06 55 66 77 88', ville: 'Lille', codePostal: '59000', dateAjout: '2026-05-27', budgetMin: 280000, budgetMax: 350000, surfaceMin: 100, typeBienRecherche: 'Appartement' },
  { id: 'a15', type: 'acquereur', prenom: 'Romain', nom: 'Leroy', email: 'romain.leroy@email.fr', telephone: '06 66 77 88 99', ville: 'Valenciennes', codePostal: '59300', dateAjout: '2026-05-28', budgetMin: 165000, budgetMax: 205000, surfaceMin: 80, typeBienRecherche: 'Maison' },
  { id: 'a16', type: 'acquereur', prenom: 'Pauline', nom: 'Vincent', email: 'pauline.vincent@email.fr', telephone: '06 77 88 99 00', ville: 'Cambrai', codePostal: '59400', dateAjout: '2026-05-29', budgetMin: 145000, budgetMax: 180000, surfaceMin: 70, typeBienRecherche: 'Maison' },
  { id: 'a17', type: 'acquereur', prenom: 'Vincent', nom: 'Fournier', email: 'vincent.fournier@email.fr', telephone: '06 88 99 00 11', ville: 'Dunkerque', codePostal: '59140', dateAjout: '2026-05-30', budgetMin: 210000, budgetMax: 270000, surfaceMin: 90, typeBienRecherche: 'Maison' },
  { id: 'a18', type: 'acquereur', prenom: 'Audrey', nom: 'Mercier', email: 'audrey.mercier@email.fr', telephone: '06 99 00 11 22', ville: 'Saint-Nicolas-lez-Arras', codePostal: '62223', dateAjout: '2026-06-01', budgetMin: 170000, budgetMax: 215000, surfaceMin: 85, typeBienRecherche: 'Maison' },
  { id: 'a19', type: 'acquereur', prenom: 'Adrien', nom: 'Blanc', email: 'adrien.blanc@email.fr', telephone: '06 10 11 12 13', ville: 'Boulogne-sur-Mer', codePostal: '62200', dateAjout: '2026-06-02', budgetMin: 230000, budgetMax: 290000, surfaceMin: 110, typeBienRecherche: 'Maison' },
  { id: 'a20', type: 'acquereur', prenom: 'Marion', nom: 'Henry', email: 'marion.henry@email.fr', telephone: '06 20 21 22 23', ville: 'Le Touquet-Paris-Plage', codePostal: '62520', dateAjout: '2026-06-03', budgetMin: 400000, budgetMax: 550000, surfaceMin: 100, typeBienRecherche: 'Appartement' },

  // ============ 20 PROPRIÉTAIRES ============
  { id: 'p01', type: 'proprietaire', prenom: 'Sophie', nom: 'Lefèvre', email: 'sophie.lefevre@email.fr', telephone: '03 21 11 22 33', ville: 'Arras', codePostal: '62000', dateAjout: '2026-04-10', adresseBien: '14 rue des Lilas', surfaceBien: 110, prixEstime: 215000, typeBien: 'Maison' },
  { id: 'p02', type: 'proprietaire', prenom: 'Pierre', nom: 'Dupont', email: 'pierre.dupont@email.fr', telephone: '03 21 22 33 44', ville: 'Hénin-Beaumont', codePostal: '62110', dateAjout: '2026-04-12', adresseBien: '7 avenue de la République', surfaceBien: 72, prixEstime: 142000, typeBien: 'Appartement' },
  { id: 'p03', type: 'proprietaire', prenom: 'Isabelle', nom: 'Lambert', email: 'isabelle.lambert@email.fr', telephone: '03 21 33 44 55', ville: 'Lens', codePostal: '62300', dateAjout: '2026-04-14', adresseBien: '23 rue Émile Zola', surfaceBien: 95, prixEstime: 198000, typeBien: 'Maison' },
  { id: 'p04', type: 'proprietaire', prenom: 'Christophe', nom: 'Bonnet', email: 'christophe.bonnet@email.fr', telephone: '03 21 44 55 66', ville: 'Béthune', codePostal: '62400', dateAjout: '2026-04-15', adresseBien: '5 place du Marché', surfaceBien: 130, prixEstime: 255000, typeBien: 'Maison' },
  { id: 'p05', type: 'proprietaire', prenom: 'Nathalie', nom: 'Girard', email: 'nathalie.girard@email.fr', telephone: '03 21 55 66 77', ville: 'Douai', codePostal: '59500', dateAjout: '2026-04-16', adresseBien: '12 rue Victor Hugo', surfaceBien: 85, prixEstime: 175000, typeBien: 'Maison' },
  { id: 'p06', type: 'proprietaire', prenom: 'François', nom: 'Morel', email: 'francois.morel@email.fr', telephone: '03 21 66 77 88', ville: 'Saint-Omer', codePostal: '62500', dateAjout: '2026-04-18', adresseBien: '8 rue de la Gare', surfaceBien: 65, prixEstime: 128000, typeBien: 'Appartement' },
  { id: 'p07', type: 'proprietaire', prenom: 'Caroline', nom: 'Garnier', email: 'caroline.garnier@email.fr', telephone: '03 21 77 88 99', ville: 'Calais', codePostal: '62100', dateAjout: '2026-04-19', adresseBien: '17 boulevard Pasteur', surfaceBien: 105, prixEstime: 188000, typeBien: 'Maison' },
  { id: 'p08', type: 'proprietaire', prenom: 'Olivier', nom: 'Faure', email: 'olivier.faure@email.fr', telephone: '03 21 88 99 00', ville: 'Lille', codePostal: '59000', dateAjout: '2026-04-20', adresseBien: '32 rue Nationale', surfaceBien: 78, prixEstime: 295000, typeBien: 'Appartement' },
  { id: 'p09', type: 'proprietaire', prenom: 'Sandrine', nom: 'Rousseau', email: 'sandrine.rousseau@email.fr', telephone: '03 21 99 00 11', ville: 'Roubaix', codePostal: '59100', dateAjout: '2026-04-22', adresseBien: '4 rue Lafayette', surfaceBien: 92, prixEstime: 165000, typeBien: 'Maison' },
  { id: 'p10', type: 'proprietaire', prenom: 'Patrick', nom: 'Guérin', email: 'patrick.guerin@email.fr', telephone: '03 21 10 11 12', ville: 'Tourcoing', codePostal: '59200', dateAjout: '2026-04-24', adresseBien: '11 avenue Gambetta', surfaceBien: 88, prixEstime: 172000, typeBien: 'Maison' },
  { id: 'p11', type: 'proprietaire', prenom: 'Brigitte', nom: 'Muller', email: 'brigitte.muller@email.fr', telephone: '03 21 21 22 23', ville: 'Valenciennes', codePostal: '59300', dateAjout: '2026-04-25', adresseBien: '28 rue Jean Jaurès', surfaceBien: 115, prixEstime: 232000, typeBien: 'Maison' },
  { id: 'p12', type: 'proprietaire', prenom: 'Bernard', nom: 'Roussel', email: 'bernard.roussel@email.fr', telephone: '03 21 32 33 34', ville: 'Cambrai', codePostal: '59400', dateAjout: '2026-04-27', adresseBien: '6 rue du 11 Novembre', surfaceBien: 100, prixEstime: 168000, typeBien: 'Maison' },
  { id: 'p13', type: 'proprietaire', prenom: 'Christine', nom: 'Perrin', email: 'christine.perrin@email.fr', telephone: '03 21 43 44 45', ville: 'Maubeuge', codePostal: '59600', dateAjout: '2026-04-28', adresseBien: '19 rue Léo Lagrange', surfaceBien: 75, prixEstime: 138000, typeBien: 'Appartement' },
  { id: 'p14', type: 'proprietaire', prenom: 'Jean', nom: 'Morin', email: 'jean.morin@email.fr', telephone: '03 21 54 55 56', ville: 'Dunkerque', codePostal: '59140', dateAjout: '2026-04-29', adresseBien: '3 rue de l\'Église', surfaceBien: 125, prixEstime: 245000, typeBien: 'Maison' },
  { id: 'p15', type: 'proprietaire', prenom: 'Véronique', nom: 'Mathieu', email: 'veronique.mathieu@email.fr', telephone: '03 21 65 66 67', ville: 'Saint-Nicolas-lez-Arras', codePostal: '62223', dateAjout: '2026-05-02', adresseBien: '15 rue des Acacias', surfaceBien: 98, prixEstime: 195000, typeBien: 'Maison' },
  { id: 'p16', type: 'proprietaire', prenom: 'Philippe', nom: 'Clément', email: 'philippe.clement@email.fr', telephone: '03 21 76 77 78', ville: 'Boulogne-sur-Mer', codePostal: '62200', dateAjout: '2026-05-04', adresseBien: '22 avenue de Verdun', surfaceBien: 110, prixEstime: 248000, typeBien: 'Maison' },
  { id: 'p17', type: 'proprietaire', prenom: 'Sylvie', nom: 'Gauthier', email: 'sylvie.gauthier@email.fr', telephone: '03 21 87 88 89', ville: 'Berck', codePostal: '62600', dateAjout: '2026-05-05', adresseBien: '9 rue de la Plage', surfaceBien: 62, prixEstime: 158000, typeBien: 'Appartement' },
  { id: 'p18', type: 'proprietaire', prenom: 'Michel', nom: 'Dumont', email: 'michel.dumont@email.fr', telephone: '03 21 98 99 00', ville: 'Le Touquet-Paris-Plage', codePostal: '62520', dateAjout: '2026-05-06', adresseBien: '1 boulevard de la Mer', surfaceBien: 145, prixEstime: 490000, typeBien: 'Maison' },
  { id: 'p19', type: 'proprietaire', prenom: 'Claudine', nom: 'Lopez', email: 'claudine.lopez@email.fr', telephone: '03 21 19 20 21', ville: 'Abbeville', codePostal: '80100', dateAjout: '2026-05-08', adresseBien: '17 rue du Centre', surfaceBien: 88, prixEstime: 152000, typeBien: 'Maison' },
  { id: 'p20', type: 'proprietaire', prenom: 'Henri', nom: 'Fontaine', email: 'henri.fontaine@email.fr', telephone: '03 21 30 31 32', ville: 'Arras', codePostal: '62000', dateAjout: '2026-05-10', adresseBien: '34 rue Saint-Aubert', surfaceBien: 135, prixEstime: 268000, typeBien: 'Maison' },

  // ============ 10 RAPPROCHEMENTS ============
  { id: 'r01', type: 'rapprochement', prenom: 'Lucas', nom: 'Martin', email: 'lucas.martin@email.fr', telephone: '06 12 34 56 78', ville: 'Arras', codePostal: '62000', dateAjout: '2026-06-04', matchAvec: 'Sophie Lefèvre — 14 rue des Lilas, Arras', scoreMatch: 92 },
  { id: 'r02', type: 'rapprochement', prenom: 'Camille', nom: 'Dubois', email: 'camille.dubois@email.fr', telephone: '06 23 45 67 89', ville: 'Hénin-Beaumont', codePostal: '62110', dateAjout: '2026-06-04', matchAvec: 'Pierre Dupont — 7 avenue de la République, Hénin-Beaumont', scoreMatch: 88 },
  { id: 'r03', type: 'rapprochement', prenom: 'Théo', nom: 'Lefebvre', email: 'theo.lefebvre@email.fr', telephone: '06 34 56 78 90', ville: 'Lens', codePostal: '62300', dateAjout: '2026-06-05', matchAvec: 'Isabelle Lambert — 23 rue Émile Zola, Lens', scoreMatch: 85 },
  { id: 'r04', type: 'rapprochement', prenom: 'Hugo', nom: 'Petit', email: 'hugo.petit@email.fr', telephone: '06 56 78 90 12', ville: 'Douai', codePostal: '59500', dateAjout: '2026-06-05', matchAvec: 'Nathalie Girard — 12 rue Victor Hugo, Douai', scoreMatch: 78 },
  { id: 'r05', type: 'rapprochement', prenom: 'Antoine', nom: 'Moreau', email: 'antoine.moreau@email.fr', telephone: '06 78 90 12 34', ville: 'Saint-Omer', codePostal: '62500', dateAjout: '2026-06-06', matchAvec: 'François Morel — 8 rue de la Gare, Saint-Omer', scoreMatch: 71 },
  { id: 'r06', type: 'rapprochement', prenom: 'Léa', nom: 'Simon', email: 'lea.simon@email.fr', telephone: '06 89 01 23 45', ville: 'Calais', codePostal: '62100', dateAjout: '2026-06-07', matchAvec: 'Caroline Garnier — 17 boulevard Pasteur, Calais', scoreMatch: 90 },
  { id: 'r07', type: 'rapprochement', prenom: 'Audrey', nom: 'Mercier', email: 'audrey.mercier@email.fr', telephone: '06 99 00 11 22', ville: 'Saint-Nicolas-lez-Arras', codePostal: '62223', dateAjout: '2026-06-08', matchAvec: 'Véronique Mathieu — 15 rue des Acacias, Saint-Nicolas-lez-Arras', scoreMatch: 95 },
  { id: 'r08', type: 'rapprochement', prenom: 'Adrien', nom: 'Blanc', email: 'adrien.blanc@email.fr', telephone: '06 10 11 12 13', ville: 'Boulogne-sur-Mer', codePostal: '62200', dateAjout: '2026-06-09', matchAvec: 'Philippe Clément — 22 avenue de Verdun, Boulogne-sur-Mer', scoreMatch: 82 },
  { id: 'r09', type: 'rapprochement', prenom: 'Marion', nom: 'Henry', email: 'marion.henry@email.fr', telephone: '06 20 21 22 23', ville: 'Le Touquet-Paris-Plage', codePostal: '62520', dateAjout: '2026-06-10', matchAvec: 'Michel Dumont — 1 boulevard de la Mer, Le Touquet-Paris-Plage', scoreMatch: 87 },
  { id: 'r10', type: 'rapprochement', prenom: 'Nathan', nom: 'Thomas', email: 'nathan.thomas@email.fr', telephone: '06 22 33 44 55', ville: 'Arras', codePostal: '62000', dateAjout: '2026-06-11', matchAvec: 'Henri Fontaine — 34 rue Saint-Aubert, Arras', scoreMatch: 74 },
]

export const CONTACT_TYPE_LABELS: Record<ContactType, string> = {
  acquereur: 'Acquéreur',
  proprietaire: 'Propriétaire',
  rapprochement: 'Rapprochement',
}
