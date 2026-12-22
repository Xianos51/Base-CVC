import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { modules, cases, reviewedAt } from './content-data.mjs'
import { calculators } from './calculator-data.mjs'
import { moduleGuides } from './learning-data.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const generatedAt = new Date().toISOString()
const packageInfo = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
const writeJson = async (relative, value) => {
  const target = path.join(root, relative)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, `${JSON.stringify(value, null, 2)}\n`)
}

const activities = [
  ['ETUDE', 'Analyser le CCTP ou le cahier des charges'], ['ETUDE', 'Élaborer une solution technique'], ['ETUDE', 'Évaluer l’impact environnemental'], ['ETUDE', 'Concevoir et définir l’installation'], ['ETUDE', 'Consulter les fournisseurs'], ['ETUDE', 'Comparer et sélectionner des matériels en fonction des caractéristiques technico-économiques et environnementales'], ['ETUDE', 'Établir un devis quantitatif et estimatif'], ['ETUDE', 'Effectuer un diagnostic de dysfonctionnement d’une installation ou d’un système existant en régime établi'], ['PREPARATION', 'Préparer une consultation'], ['PREPARATION', 'Établir les commandes'], ['PREPARATION', 'Préparer les documents nécessaires à la réalisation'], ['PREPARATION', 'Organiser la gestion des déchets'], ['EXECUTION', 'Définir et superviser les opérations de maintenance'], ['EXECUTION', 'Analyser le bilan financier d’une opération'], ['EXECUTION', 'Réaliser la mise en service d’une installation'], ['EXECUTION', 'Préparer la réception d’une installation'], ['EXECUTION', 'Gérer, vérifier les commandes'], ['EXECUTION', 'Participer au suivi et à la gestion du chantier'], ['EXECUTION', 'Appliquer un plan de prévention des risques'], ['RELATION CLIENT', 'Assurer la relation client et/ou utilisateur'], ['RELATION CLIENT', 'Élaborer, présenter et négocier la proposition commerciale'], ['COMMUNICATION', 'Assurer la relation avec sa hiérarchie'], ['COMMUNICATION', 'Participer à la représentation de l’entreprise'], ['COMMUNICATION', 'Participer à la promotion de l’entreprise'], ['COMMUNICATION', 'Encadrer, gérer une équipe']
]
const competencies = ['Analyser les besoins d’un client', 'Analyser un système', 'Concevoir des solutions technologiques', 'Décoder et élaborer des plans et des schémas', 'Appliquer les réglementations en vigueur', 'Mettre en œuvre des outils de pilotage', 'Réaliser des essais, des mesures', 'Vérifier, adapter les performances d’un système', 'Déterminer des prix ou des coûts aux différentes phases d’avancement d’un projet', 'Organiser et suivre le projet, animer une équipe', 'Établir et mettre à jour un planning', 'Recueillir et traiter l’information', 'Écouter, dialoguer argumenter', 'Élaborer et utiliser un support de communication', 'Négocier', 'Élaborer une offre commerciale']
const entries = []
const add = (official_id, official_label, parent_id, referential, option, source_id, locator, extra = {}) => entries.push({ id: official_id, official_id, official_label, parent_id, referential, option, source_id, locator, verification_status: 'verified', ...extra })
activities.forEach(([parent, label], index) => add(`T${index + 1}`, label, parent, 'BTS FED', 'Communes', 'fed-consolide', `Annexe I.a, liste des tâches professionnelles, PDF p. 12, T${index + 1}`))
competencies.forEach((label, index) => add(`C${index + 1}`, label, 'Annexe I.b', 'BTS FED', 'Communes', 'fed-consolide', `Annexe I.b, liste des compétences, PDF p. 29, C${index + 1}`))
const savoir = (id, label, parent = null, option = 'Communes', locator = '') => add(id, label, parent, 'BTS FED', option, 'fed-consolide', locator || `Annexe I.b, savoirs, ${id}`)
savoir('S1', 'Culture générale et expression', null, 'Communes', 'Annexe I.b, S1, PDF p. 42')
savoir('S2', 'Anglais', null, 'Communes', 'Annexe I.b, S2, PDF p. 42')
savoir('S3', 'Mathématiques', null, 'Communes', 'Annexe I.b, S3, PDF p. 42 à 44')
savoir('S4', 'Sciences physiques et chimiques', null, 'Communes', 'Annexe I.b, S4, PDF p. 44 à 58')
savoir('S5', 'Les règlementations', null, 'Communes', 'Annexe I.b, S5, PDF p. 58 à 61')
const s5 = ['réglementation thermique', 'réglementation acoustique', 'réglementation incendie', 'réglementation électrique', 'réglementations relatives à la conception et l’exploitation des équipements fluidiques et thermiques', 'éclairage', 'réglementation informatique et libertés', 'contrôle accès-intrusion-vidéo-protection', 'accessibilité-autonomie des personnes', 'certification, marquage et normalisation', 'réglementations relatives au travail']
s5.forEach((label, index) => savoir(`S5.${index + 1}`, label, 'S5', 'GCF, FCA, DBC', `Annexe I.b, S5.${index + 1}, PDF p. ${58 + Math.floor(index / 3)}`))
savoir('S6', 'Qualité, Santé, Sécurité Environnement', null, 'Communes', 'Annexe I.b, S6, PDF p. 61 à 63')
const s6 = ['Prévention des Risques Professionnels', 'Sécurité', 'Déchets', 'Environnement', 'Qualité', 'Impact environnemental']
s6.forEach((label, index) => savoir(`S6.${index + 1}`, label, 'S6', 'GCF, FCA, DBC', `Annexe I.b, S6.${index + 1}, PDF p. 61 à 63`))
savoir('S7', 'Communication et techniques commerciales', null, 'Communes', 'Annexe I.b, S7, PDF p. 63 à 66');
['Communication technique', 'Communication commerciale écrite', 'Communication commerciale orale', 'Techniques commerciales'].forEach((label, index) => savoir(`S7-${index + 1}`, label, 'S7', 'GCF, FCA, DBC', `Annexe I.b, S7-${index + 1}, PDF p. 63 à 66`))
savoir('S8', 'Études technologiques des systèmes', null, 'Communes', 'Annexe I.b, S8, PDF p. 66 à 78')
for (const part of ['A', 'B', 'C', 'D']) savoir(`S8.${part}`, { A: 'Connaissances fondamentales', B: 'Systèmes et technologies', C: 'Énergie électrique', D: 'Communication' }[part], 'S8', 'GCF, FCA, DBC', `Annexe I.b, S8.${part}`)
const s8a = { A1: ['Thermique', ['A1-1 Thermique des tubes', 'A1-2 Hygrothermie']], A2: ['Performance énergétique du bâtiment', ['A2-1 génie civil, structure et architecture : le vocabulaire', 'A2-2 simulation dynamique thermique', 'A2-3 bilan thermique (déperditions, apports de chaleur et d’humidité)', 'A2-4 DJU, besoin d’énergie utile (chauffage et climatisation)']], A3: ['Dynamique des fluides', []], A4: ['Traitement d’air', []], A5: ['Thermodynamique appliquée', []], A7: ['Acoustique appliquée', []], A8: ['Combustion appliquée', []] }
Object.entries(s8a).forEach(([id, [label, children]], index) => {
  savoir(`S8.A-${id}`, label, 'S8.A', 'GCF, FCA, DBC', `Annexe I.b, S8.A, PDF p. ${66 + Math.floor(index / 2)}`)
  children.forEach(child => {
    const [childId, ...rest] = child.split(' ')
    savoir(`S8.A-${childId}`, rest.join(' '), `S8.A-${id}`, 'GCF, FCA, DBC', `Annexe I.b, S8.A, ${childId}`)
  })
})
const s8b = { B1: ['Équipements de chauffage', ['B1-1 production', 'B1-2 émission']], B2: ['Ventilation et climatisation', ['B2-1 ventilation', 'B2-2 climatisation', 'B2-3 Désenfumage et sécurité incendie']], B3: ['Eau sanitaire', ['B3-1 alimentation en EFS', 'B3-2 production et distribution ECS', 'B3-3 traitement d’eau sanitaire', 'B3-4 eaux usées et eaux vannes']], B4: ['Distribution des fluides caloporteurs et frigoporteurs', ['B4-1 réseaux hydrauliques', 'B4-2 réseaux aérauliques']], B5: ['Technologie du froid', ['B5-1 Compresseurs volumétriques', 'B5-2 Compresseurs centrifuge', 'B5-3 Évaporateurs', 'B5-4 Détendeurs', 'B5-5 Systèmes de rejet de chaleur', 'B5-6 Composants annexes des circuits frigorifiques', 'B5-7 Organes frigorifiques de régulation', 'B5-8 Système de retour d’huile', 'B5-9 Les équipements de sécurité', 'B5-10 Les tuyauteries', 'B5-11 La récupération d’énergie sur les systèmes frigorifiques', 'B5-12 Les systèmes frigorifiques', 'B5-13 Le stockage de froid : glace, eutectique']], B6: ['Production d’électricité renouvelable', ['B6-1 photovoltaïque', 'B6-2 éolien', 'B6-3 cogénération et micro-cogénération', 'B6-4 Pile à combustible']], B7: ['Éclairage intérieur et extérieur', []], B8: ['Systèmes centralisés', ['B8-1 Architecture des systèmes centralisés', 'B8-2 Domaines d’applications']], B9: ['Comptage des énergies', []], B10: ['Stockage de l’énergie', []], B11: ['Régulation', []] }
Object.entries(s8b).forEach(([id, [label, children]]) => {
  savoir(`S8.B-${id}`, label, 'S8.B', 'GCF, FCA, DBC', `Annexe I.b, S8.B, ${id}`)
  children.forEach(child => {
    const match = child.match(/^(B\d+-\d+)\s*(.*)$/)
    if (match) savoir(`S8.B-${match[1]}`, match[2], `S8.B-${id}`, 'GCF, FCA, DBC', `Annexe I.b, S8.B, ${match[1]}`)
  })
})
savoir('S8.C-C1', 'Distribution et protection', 'S8.C', 'GCF, FCA, DBC', 'Annexe I.b, S8.C, C1')
savoir('S8.C-C1-1', 'Distribution BT', 'S8.C-C1', 'GCF, FCA, DBC', 'Annexe I.b, S8.C, C1-1')
savoir('S8.C-C1-2', 'Protection des personnes', 'S8.C-C1', 'GCF, FCA, DBC', 'Annexe I.b, S8.C, C1-2')
savoir('S8.C-C2', 'Conversion de l’énergie', 'S8.C', 'GCF, FCA, DBC', 'Annexe I.b, S8.C, C2')
savoir('S8.C-C2-1', 'Moteurs électriques', 'S8.C-C2', 'GCF, FCA, DBC', 'Annexe I.b, S8.C, C2-1')
savoir('S8.C-C2-2', 'Variation de vitesse', 'S8.C-C2', 'GCF, FCA, DBC', 'Annexe I.b, S8.C, C2-2')
savoir('S8.C-C3', 'Gestion de l’énergie électrique', 'S8.C', 'GCF, FCA, DBC', 'Annexe I.b, S8.C, C3')
savoir('S8.D-D1', 'Transmission de l’information', 'S8.D', 'GCF, FCA, DBC', 'Annexe I.b, S8.D, D1')
savoir('S8.D-D1-1', 'Médias de communication', 'S8.D-D1', 'GCF, FCA, DBC', 'Annexe I.b, S8.D, D1-1')
savoir('S8.D-D1-2', 'Standards de communication', 'S8.D-D1', 'GCF, FCA, DBC', 'Annexe I.b, S8.D, D1-2')
savoir('S8.D-D2', 'Réseaux de communication', 'S8.D', 'GCF, FCA, DBC', 'Annexe I.b, S8.D, D2')
savoir('S8.D-D2-1', 'Réseaux informatiques', 'S8.D-D2', 'GCF, FCA, DBC', 'Annexe I.b, S8.D, D2-1')
savoir('S8.D-D2-2', 'VDI (voix-données-images)', 'S8.D-D2', 'GCF, FCA, DBC', 'Annexe I.b, S8.D, D2-2')
savoir('S8.D-D2-3', 'Téléphonie (numérique, IP)', 'S8.D-D2', 'GCF, FCA, DBC', 'Annexe I.b, S8.D, D2-3')
savoir('S9', 'Gestion économique et technique d’une opération', null, 'Communes', 'Annexe I.b, S9, PDF p. 78 à 80')
const s9 = ['Les quantitatifs', 'Élaboration d’un prix de vente et facturation', 'Rentabilité projet', 'Financement projet', 'Connaissance des intervenants', 'Planification des travaux', 'Suivi d’avancement des travaux', 'Suivi de production et outils associés', 'Gestion optimisée des stocks']
s9.forEach((label, index) => savoir(`S9-${index + 1}`, label, 'S9', 'GCF, FCA, DBC', `Annexe I.b, S9-${index + 1}, PDF p. 78 à 80`))
savoir('S10', 'Procédés techniques d’installation et de mise en œuvre', null, 'Communes', 'Annexe I.b, S10, PDF p. 80 à 82')
const s10 = { 'S10.1': 'Métrologie', 'S10.2': 'Étude du fonctionnement du système existant', 'S10.3': 'Sécurités', 'S10.5': 'Mise en service', 'S10.6': 'Critères de bon fonctionnement et d’optimisation du système', 'S10.7': 'Maintenance' }
Object.entries(s10).forEach(([id, label]) => savoir(id, label, 'S10', 'GCF, FCA, DBC', `Annexe I.b, ${id}, PDF p. 80 à 82`))
const exams = [['E1', 'Culture générale et expression', null], ['E2', 'Anglais', null], ['E3', 'Mathématiques et Physique-Chimie', null], ['E3-U31', 'Sous-épreuve Mathématiques, unité U31', 'E3'], ['E3-U32', 'Sous-épreuve Physique-Chimie, unité U32', 'E3'], ['E4', 'Étude des systèmes', null], ['E4-U41', 'Sous-épreuve analyse et définition d’un système, unité U41', 'E4'], ['E4-U42', 'Sous-épreuve physique-chimie associées au système, unité U42', 'E4'], ['E5', 'Intervention sur les systèmes, unité U5', null], ['E6', 'Épreuve professionnelle de synthèse', null], ['E6-U61', 'Sous-épreuve conduite de projet, unité U61', 'E6'], ['E6-U62', 'Sous-épreuve rapport d’activités en milieu professionnel, unité U62', 'E6'], ['UF1', 'Épreuve facultative de langue vivante', null]]
exams.forEach(([id, label, parent]) => add(id, label, parent, 'BTS FED', 'Communes', 'fed-consolide', `Annexe II.c, tableau des épreuves, PDF p. 96, ${id}`))
const gcbBlocks = [
  ['RNCP43120BC01', 'Analyse et proposition de solutions techniques', ['Analyser les besoins du client', 'Analyser les données du projet', 'Analyser et proposer des solutions techniques', 'Élaborer une offre']],
  ['RNCP43120BC02', 'Étude et préparation de l’affaire', ['Déterminer les performances énergétiques du bâtiment', 'Concevoir une installation', 'Exploiter et enrichir une maquette numérique', 'Réaliser des plans et des schémas', 'Réaliser les documents de préparation', 'Prévenir les risques']],
  ['RNCP43120BC03', 'Suivi et encadrement de l’affaire', ['Suivre l’affaire', 'Encadrer l’affaire', 'Communiquer en situation professionnelle', 'Assurer la sécurité des personnes et des biens']],
  ['RNCP43120BC04', 'Mise en service et optimisation de l’installation', ['Mettre en service l’installation', 'Optimiser l’installation', 'Manipuler un fluide frigorigène']],
  ['RNCP43120BC05', 'Culture générale et expression', []], ['RNCP43120BC06', 'Anglais', []], ['RNCP43120BC07', 'Mathématiques', []], ['RNCP43120BC08', 'Physique-Chimie', []]
]
gcbBlocks.forEach(([id, label, children]) => {
  add(id, label, 'RNCP43120', 'BTS GCB', 'GCB', 'rncp43120', `Fiche RNCP43120, bloc ${id}`)
  children.forEach((child, index) => add(`${id}-C${index + 1}`, child, id, 'BTS GCB', 'GCB', 'rncp43120', `Fiche RNCP43120, bloc ${id}, liste de compétences`))
})
const rncpBlocks = [
  ['RNCP37292BC01', 'Représenter les équipements et les réseaux d’une installation de génie climatique', ['Réaliser les plans d’implantation des équipements et des réseaux d’une installation de génie climatique', 'Modéliser les équipements et les réseaux d’une installation de génie climatique']],
  ['RNCP37292BC02', 'Réaliser l’étude de plomberie, de chauffage, d’eau chaude sanitaire et de VMC', ['Réaliser l’étude des réseaux de distribution et d’évacuation sanitaires', 'Réaliser l’étude d’une installation de ventilation mécanique contrôlée', 'Réaliser les calculs de déperditions thermiques', 'Réaliser l’étude d’une installation de chauffage et de production d’eau chaude sanitaire']],
  ['RNCP37292BC03', 'Réaliser l’étude de climatisation et de traitement d’air', ['Réaliser l’étude d’une installation de ventilation d’un bâtiment tertiaire', 'Réaliser les calculs d’apports thermiques', 'Réaliser l’étude d’une installation de climatisation', 'Réaliser l’étude d’une installation d’une centrale de traitement d’air']]
]
rncpBlocks.forEach(([id, label, children]) => {
  add(id, label, 'RNCP37292', 'TP Technicien d’études CVC', 'CVC', 'rncp37292', `Fiche RNCP37292, bloc ${id}`)
  children.forEach((child, index) => add(`${id}-C${index + 1}`, child, id, 'TP Technicien d’études CVC', 'CVC', 'rncp37292', `Fiche RNCP37292, bloc ${id}, liste de compétences`))
})
for (const [id, label, parent, option, source, locator] of [
  ['RNCP43163BC01', 'Étude et conception d’une installation d’un bâtiment connecté', 'RNCP43163', 'PiBC', 'rncp43163', 'Fiche RNCP43163, bloc BC01'],
  ['RNCP43163BC02', 'Préparation, réalisation et mise en service d’une installation d’un bâtiment connecté', 'RNCP43163', 'PiBC', 'rncp43163', 'Fiche RNCP43163, compétences attestées'],
  ['RNCP43163BC03', 'Exploitation et maintenance d’une installation d’un bâtiment connecté', 'RNCP43163', 'PiBC', 'rncp43163', 'Fiche RNCP43163, compétences attestées'],
  ['RNCP43165BC01', 'Conception de systèmes frigorifiques durables', 'RNCP43165', 'FCTE', 'rncp43165', 'Fiche RNCP43165, bloc BC01'],
  ['RNCP43165BC02', 'Préparation et réalisation des systèmes frigorifiques', 'RNCP43165', 'FCTE', 'rncp43165', 'Fiche RNCP43165, compétences attestées'],
  ['RNCP43165BC03', 'Mise en service et maintenance des systèmes frigorifiques', 'RNCP43165', 'FCTE', 'rncp43165', 'Fiche RNCP43165, compétences attestées'],
  ['RNCP43165BC04', 'Analyse et optimisation des performances énergétiques d’un système frigorifique', 'RNCP43165', 'FCTE', 'rncp43165', 'Fiche RNCP43165, compétences attestées']
]) add(id, label, parent, 'BTS nouvelle génération', option, source, locator)
for (const [id, label, parent, option, source] of [
  ['RNCP43163BC04', 'Culture générale et expression', 'RNCP43163', 'PiBC', 'rncp43163'],
  ['RNCP43163BC05', 'Anglais', 'RNCP43163', 'PiBC', 'rncp43163'],
  ['RNCP43163BC06', 'Mathématiques', 'RNCP43163', 'PiBC', 'rncp43163'],
  ['RNCP43163BC07', 'Physique-Chimie', 'RNCP43163', 'PiBC', 'rncp43163'],
  ['RNCP43165BC05', 'Culture générale et expression', 'RNCP43165', 'FCTE', 'rncp43165'],
  ['RNCP43165BC06', 'Anglais', 'RNCP43165', 'FCTE', 'rncp43165'],
  ['RNCP43165BC07', 'Mathématiques', 'RNCP43165', 'FCTE', 'rncp43165'],
  ['RNCP43165BC08', 'Physique-Chimie', 'RNCP43165', 'FCTE', 'rncp43165']
]) add(id, label, parent, 'BTS nouvelle génération', option, source, `Fiche ${parent}, blocs d’enseignement général`)
modules.forEach(module => add(module.id, module.title, 'Modules métier EXE', 'Référentiel interne EXE', 'Exécution', 'internal-exe', `Registre fonctionnel interne, module ${module.id}`, { verification_status: 'internal' }))
calculators.forEach(calculator => add(calculator.id, calculator.title, calculator.module_id, 'Référentiel interne EXE', 'Exécution', 'internal-exe', `Registre fonctionnel interne, calculateur ${calculator.id}`, { verification_status: 'internal' }))

const activityModules = { T1: 'M01', T2: 'M02', T3: 'M19', T4: 'M22', T5: 'M16', T6: 'M16', T7: 'M16', T8: 'M18', T9: 'M16', T10: 'M16', T11: 'M01', T12: 'M19', T13: 'M18', T14: 'M16', T15: 'M18', T16: 'M17', T17: 'M16', T18: 'M20', T19: 'M17', T20: 'M20', T21: 'M20', T22: 'M20', T23: 'M20', T24: 'M20', T25: 'M20' }
const competencyModules = { C1: 'M01', C2: 'M02', C3: 'M22', C4: 'M15', C5: 'M19', C6: 'M18', C7: 'M18', C8: 'M18', C9: 'M16', C10: 'M20', C11: 'M20', C12: 'M01', C13: 'M20', C14: 'M20', C15: 'M20', C16: 'M16' }
const directModules = new Map()
modules.forEach(module => module.official.forEach(id => {
  if (!directModules.has(id)) directModules.set(id, module.id)
}))
const moduleFor = id => {
  if (directModules.has(id)) return directModules.get(id)
  if (activityModules[id]) return activityModules[id]
  if (competencyModules[id]) return competencyModules[id]
  if (id === 'S1') return 'M20'
  if (id === 'S2') return 'M21'
  if (id === 'S3' || id === 'S4') return 'M00'
  if (id.startsWith('S5') || id.startsWith('S6')) return 'M19'
  if (id.startsWith('S7')) return id === 'S7-1' ? 'M15' : 'M20'
  if (id.startsWith('S8.A-A1') || id.startsWith('S8.A-A2')) return 'M02'
  if (id.startsWith('S8.A-A3')) return 'M03'
  if (id.startsWith('S8.A-A4')) return 'M06'
  if (id.startsWith('S8.A-A5')) return 'M08'
  if (id.startsWith('S8.A-A7')) return 'M13'
  if (id.startsWith('S8.A-A8')) return 'M04'
  if (id.startsWith('S8.B-B1')) return 'M04'
  if (id.startsWith('S8.B-B2')) return 'M07'
  if (id.startsWith('S8.B-B3')) return 'M09'
  if (id.startsWith('S8.B-B4')) return 'M03'
  if (id.startsWith('S8.B-B5')) return 'M08'
  if (id.startsWith('S8.B-B6') || id.startsWith('S8.B-B9') || id.startsWith('S8.B-B10')) return 'M10'
  if (id.startsWith('S8.B-B7')) return 'M12'
  if (id.startsWith('S8.B-B8') || id.startsWith('S8.B-B11')) return 'M11'
  if (id.startsWith('S8.C')) return 'M12'
  if (id.startsWith('S8.D')) return 'M11'
  if (id.startsWith('S9')) return Number(id.slice(3)) >= 6 ? 'M20' : 'M16'
  if (id.startsWith('S10')) return 'M18'
  if (id.startsWith('E')) return 'M00'
  if (id.startsWith('RNCP43120BC01')) return 'M01'
  if (id.startsWith('RNCP43120BC02')) return 'M15'
  if (id.startsWith('RNCP43120BC03')) return 'M20'
  if (id.startsWith('RNCP43120BC04')) return 'M18'
  if (id.startsWith('RNCP43120BC05')) return 'M20'
  if (id.startsWith('RNCP43120BC06')) return 'M21'
  if (id.startsWith('RNCP43120BC0')) return 'M00'
  if (id.startsWith('RNCP37292BC01')) return 'M15'
  if (id.startsWith('RNCP37292BC02')) return 'M09'
  if (id.startsWith('RNCP37292BC03')) return 'M06'
  if (id.startsWith('RNCP43163')) return 'M11'
  if (id.startsWith('RNCP43165')) return 'M08'
  return 'M22'
}
const outside = new Set(['S5.8', 'S8.B-B6-2', 'S8.B-B6-4', 'S8.B-B7', 'S8.D-D2-3'])
const repere = new Set(['S1', 'S5.6', 'S5.7', 'S6.4', 'S6.5', 'S6.6', 'S7-2', 'S7-4', 'S9-4', 'E1', 'E2', 'E3', 'E3-U31', 'E3-U32', 'E4', 'E4-U41', 'E4-U42', 'E5', 'E6', 'E6-U61', 'E6-U62', 'UF1', 'RNCP43120BC05', 'RNCP43120BC06', 'RNCP43120BC07', 'RNCP43120BC08'])
const questionIds = moduleId => Array.from({ length: modules.find(item => item.id === moduleId).status === 'approfondi' ? 12 : 5 }, (_, index) => `${moduleId}-Q${String(index + 1).padStart(2, '0')}`)
const manifest = entries.map(entry => {
  const moduleId = moduleFor(entry.id)
  const module = modules.find(item => item.id === moduleId)
  const internalModule = module.id === entry.id
  const internalCalculator = entry.id.startsWith('CALC-')
  const calculator = calculators.find(item => item.id === entry.id)
  let content_status = module.status
  if (entry.referential !== 'Référentiel interne EXE' && !['approfondi'].includes(module.status)) content_status = 'essentiel'
  if (repere.has(entry.id) || entry.id.startsWith('E') || entry.id === 'S1') content_status = 'repere'
  if (outside.has(entry.id)) content_status = 'hors_perimetre'
  if (internalModule || internalCalculator) content_status = module.status
  const exercises = internalCalculator ? calculator.exercise_ids : questionIds(moduleId).slice(0, content_status === 'approfondi' ? 12 : content_status === 'essentiel' ? 5 : 3)
  return {
    official_id: entry.id,
    source_id: entry.source_id,
    official_label: entry.official_label,
    title_fr: internalCalculator ? calculator.title : internalModule ? module.title : entry.official_label,
    parent_id: entry.parent_id,
    domain: module.domain,
    options: [entry.option],
    priority: content_status === 'approfondi' ? 'P1' : content_status === 'essentiel' ? 'P2' : 'P3',
    priority_rationale: content_status === 'hors_perimetre' ? 'Sujet éloigné du poste de chargé d’études CVC EXE, contexte conservé pour la couverture officielle.' : content_status === 'approfondi' ? 'Cœur du métier EXE et des situations de calcul, visa, essais et suivi.' : content_status === 'essentiel' ? 'Connaissance utile à l’analyse et aux interfaces du poste.' : 'Repère de contexte ou sujet à activer selon le projet.',
    lesson_ids: content_status === 'hors_perimetre' ? [] : [moduleId],
    exercise_ids: content_status === 'hors_perimetre' ? [] : exercises,
    calculator_ids: internalCalculator ? [entry.id] : content_status === 'hors_perimetre' ? [] : module.calculators,
    case_ids: content_status === 'hors_perimetre' ? [] : internalCalculator ? calculator.case_ids : module.cases,
    source_ids: [entry.source_id, 'internal-method'],
    reviewed_at: reviewedAt,
    content_status,
    prerequisites: module.prerequisites,
    mastery_level: content_status === 'approfondi' ? 'appliqué' : content_status === 'essentiel' ? 'acquis' : 'non évalué',
    tags: [entry.referential, module.domain, entry.option],
    context_note: content_status === 'hors_perimetre' ? `${entry.official_label} est conservé comme repère officiel. Il n’est pas développé en parcours métier dans cette version.` : undefined,
    entry_conditions: content_status === 'hors_perimetre' ? 'Ajouter un parcours si le dossier du projet, une interface contractuelle ou une évolution du poste rend ce sujet nécessaire.' : undefined
  }
})

const diagnosticOverrides = {
  'M00-Q01': {
    prompt: 'Un besoin de 2,5 kW doit être saisi en watts. Quelle conversion est exacte ?',
    options: ['25 W', '250 W', '2 500 W', '25 000 W'],
    correctIndex: 2,
    explanation: '1 kW vaut 1 000 W, donc 2,5 kW vaut 2 500 W.'
  },
  'M02-Q01': {
    prompt: 'Une pièce est à 20 °C. Si la température extérieure passe de 0 °C à -5 °C, quel écart entre l’intérieur et l’extérieur faut-il utiliser ?',
    options: ['5 K', '15 K', '20 K', '25 K'],
    correctIndex: 3,
    explanation: 'L’écart passe de 20 − 0 = 20 K à 20 − (−5) = 25 K. Une différence de température en degrés Celsius a la même valeur numérique en kelvins.'
  },
  'M03-Q01': {
    prompt: 'Un débit de 0,02 m³/s traverse une section de 0,01 m². Avec v = Q / A, quelle est la vitesse ?',
    options: ['2 m/s', '0,002 m/s', '0,2 m/s', '20 m/s'],
    correctIndex: 0,
    explanation: 'v = 0,02 / 0,01 = 2 m/s. Les m³/s divisés par des m² donnent des m/s.'
  },
  'M06-Q01': {
    prompt: 'Une énergie massique vaut 50 kJ/kg. Que représente le « par kg » ?',
    options: ['Par kilomètre parcouru', 'Par kilogramme de matière considérée', 'Par kelvin d’écart', 'Par kilojoule fourni'],
    correctIndex: 1,
    explanation: 'Le dénominateur kg indique la masse de référence. Dans un calcul d’air humide, il faut ensuite préciser s’il s’agit d’air sec ou d’air humide.'
  },
  'M00-Q02': {
    prompt: 'Quelle valeur de x satisfait l’équation 4x + 8 = 24 ?',
    options: ['x = 2', 'x = 4', 'x = 6', 'x = 8'],
    correctIndex: 1,
    explanation: '4x = 24 − 8 = 16, donc x = 16 / 4 = 4.'
  },
  'M00-Q03': {
    prompt: 'Un disque a un diamètre de 0,10 m. Quelle est son aire ?',
    options: ['0,005 m²', '0,007854 m²', '0,031416 m²', '0,100 m²'],
    correctIndex: 1,
    explanation: 'A = πD²/4 = π × 0,10² / 4 ≈ 0,007854 m². La formule utilise le diamètre, pas le rayon.'
  },
  'M00-Q04': {
    prompt: 'Une énergie vaut E(t) = 5t² kWh. Que vaut sa dérivée dE/dt à t = 2 h ?',
    options: ['5 kWh/h', '10 kWh/h', '20 kWh/h', '40 kWh/h'],
    correctIndex: 2,
    explanation: 'La dérivée de 5t² est 10t. À t = 2 h, dE/dt = 10 × 2 = 20 kWh/h.'
  },
  'M00-Q05': {
    prompt: 'Trois relevés valent 12, 15 et 18. Quelles sont leur moyenne et l’incertitude composée u = √(1,5² + 1² + 0,5²) ?',
    options: ['Moyenne 15 ; u ≈ 1,87', 'Moyenne 45 ; u ≈ 3', 'Moyenne 15 ; u ≈ 3', 'Moyenne 12 ; u ≈ 1,87'],
    correctIndex: 0,
    explanation: 'La moyenne vaut 45 / 3 = 15. L’incertitude composée vaut √(2,25 + 1 + 0,25) = √3,5 ≈ 1,87.'
  },
  'M02-Q02': {
    prompt: 'Une résistance thermique passe de 2 à 3 m²·K/W. Par quel facteur est-elle multipliée ?',
    options: ['0,5', '2', '3', '1,5'],
    correctIndex: 3,
    explanation: 'Le facteur vaut 3 / 2 = 1,5. La résistance a augmenté de 50 %.'
  },
  'M03-Q02': {
    prompt: 'Comment convertir un débit de 36 m³/h en m³/s ?',
    options: ['0,01 m³/s', '0,1 m³/s', '1 m³/s', '36 m³/s'],
    correctIndex: 0,
    explanation: 'Une heure contient 3 600 secondes, donc 36 / 3 600 = 0,01 m³/s.'
  },
  'M06-Q02': {
    prompt: 'Deux masses de 2 kg et 3 kg sont mélangées. Quelle masse totale utiliser pour rapporter une énergie totale à une énergie massique en kJ/kg ?',
    options: ['1 kg', '2 kg', '5 kg', '3 kg'],
    correctIndex: 2,
    explanation: 'La masse totale est 2 + 3 = 5 kg. L’énergie massique du mélange est son énergie totale divisée par cette masse de référence.'
  },
  'M16-Q08': {
    prompt: 'Un budget de 8 000 € augmente de 5 %. Quel est le nouveau budget ?',
    options: ['8 050 €', '8 400 €', '8 500 €', '40 000 €'],
    correctIndex: 1,
    explanation: 'L’augmentation vaut 8 000 × 0,05 = 400 €, donc le nouveau budget est 8 400 €.'
  },
  'M18-Q08': {
    prompt: 'Trois relevés donnent 12, 15 et 18 avec la même unité. Quelle est leur moyenne arithmétique ?',
    options: ['12', '45', '15', '18'],
    correctIndex: 2,
    explanation: 'La somme vaut 45 et le nombre de relevés vaut 3, donc la moyenne est 45 / 3 = 15.'
  },
  'M01-Q08': {
    prompt: 'Une donnée indispensable manque dans le CCTP. Quelle est la première décision traçable ?',
    options: ['Inventer une valeur prudente', 'Utiliser la valeur d’un autre chantier', 'Choisir l’équipement le plus cher', 'Demander une clarification et consigner la réponse'],
    correctIndex: 3,
    explanation: 'Une donnée contractuelle manquante doit faire l’objet d’une demande de clarification. En attendant la réponse, toute hypothèse provisoire doit être identifiée et validée.'
  },
  'M22-Q08': {
    prompt: 'Un calcul donne une puissance en kW alors que le CCTP l’exprime en W. Que faire avant de comparer les valeurs ?',
    options: ['Convertir dans la même unité et vérifier le domaine de validité', 'Comparer directement les nombres', 'Arrondir le résultat avant de convertir', 'Modifier le CCTP pour correspondre au calcul'],
    correctIndex: 0,
    explanation: 'Il faut convertir dans une unité commune, conserver une précision adaptée et vérifier que les deux valeurs décrivent le même domaine et la même grandeur.'
  }
}
const normalizeText = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ')
const calculatorForTopic = (module, topic, index) => {
  const available = module.calculators.map(id => calculators.find(item => item.id === id)).filter(Boolean)
  const words = normalizeText(topic).split(' ').filter(word => word.length > 3 && !['avec', 'dans', 'pour', 'utile', 'utiles', 'calcul', 'technique'].includes(word))
  const ranked = available.map((calculator, position) => {
    const haystack = normalizeText(`${calculator.title} ${calculator.objective} ${calculator.method} ${calculator.formula} ${calculator.validity}`)
    const score = words.filter(word => haystack.includes(word)).length
    return { calculator, score, position }
  }).sort((a, b) => b.score - a.score || a.position - b.position)
  return ranked[0]?.score > 0 ? ranked[0].calculator : available[index % available.length] ?? calculators[0]
}
const formatLocalNumber = value => `${Number(value.toFixed(6))}`.replace('.', ',')
const formatInputs = calculator => calculator.fields.slice(0, 3).map(field => `${field.label} = ${formatLocalNumber(field.default)} ${field.unit}`).join(' ; ')
const optionSet = (correct, distractors, rotation) => {
  const options = [...new Set(distractors.filter(value => value && value !== correct))].slice(0, 3)
  if (options.length !== 3) throw new Error(`Alternatives insuffisantes pour : ${correct}`)
  options.splice(rotation, 0, correct)
  return options
}
const makeQuestion = (module, topic, index) => {
  const id = `${module.id}-Q${String(index + 1).padStart(2, '0')}`
  const custom = diagnosticOverrides[id]
  const calculator = calculatorForTopic(module, topic, index)
  const calculatorIndex = calculators.indexOf(calculator)
  const others = Array.from({ length: 8 }, (_, offset) => calculators[(calculatorIndex + offset + 1) % calculators.length])
  const rotation = index % 4
  let prompt = custom?.prompt ?? ''
  let options = custom ? [...custom.options] : []
  let correctIndex = custom?.correctIndex ?? rotation
  let explanation = custom?.explanation ?? ''
  if (!custom) {
    const kind = index % 3
    if (kind === 0) {
      const correct = calculator.objective
      prompt = `Dans le thème « ${topic} », que cherchez-vous à déterminer avec ${calculator.id} ?`
      options = optionSet(correct, others.map(item => item.objective), rotation)
      explanation = `${calculator.objective} Méthode : ${calculator.method}`
    } else if (kind === 1) {
      const correct = calculator.validity
      prompt = `Avant d’utiliser ${calculator.id} pour « ${topic} », quel domaine de validité faut-il vérifier ?`
      options = optionSet(correct, others.map(item => item.validity), rotation)
      explanation = `${calculator.validity} Limites : ${calculator.limitations.join(' ')}`
    } else {
      const expected = Object.entries(calculator.tests.nominal.expected ?? {})
      if (expected.length > 0) {
        const [key, value] = expected[index % expected.length]
        const output = calculator.outputs.find(item => item.key === key) ?? calculator.outputs[0]
        const correct = `${formatLocalNumber(value)} ${output.unit}`.trim()
        const alternatives = [...new Set([value * 0.5, value * 2, value + 1, value - 1, value + 2, value - 2, value + 10, value - 10].filter(item => Number.isFinite(item) && item !== value))].map(item => `${formatLocalNumber(item)} ${output.unit}`.trim())
        prompt = `Avec les valeurs nominales de ${calculator.id} (${formatInputs(calculator)} ; autres valeurs par défaut), quelle est la valeur de « ${output.label} » ?`
        options = optionSet(correct, alternatives, rotation)
        explanation = `Le vecteur nominal donne ${correct}. Relation utilisée : ${calculator.formula}`
      } else {
        const correct = calculator.formula
        prompt = `Quelle relation utilise ${calculator.id} pour « ${topic} » ?`
        options = optionSet(correct, others.map(item => item.formula), rotation)
        explanation = `${calculator.formula}. ${calculator.method}`
      }
    }
  }
  return {
    id,
    module_id: module.id,
    official_ids: module.official,
    calculator_ids: module.calculators,
    case_ids: module.cases,
    domain: module.domain,
    difficulty: index < 3 ? 'découverte' : index < 8 ? 'application' : 'synthèse',
    prompt,
    options,
    correct_index: correctIndex,
    hints: custom ? ['Reprendre la définition et les unités.', 'Refaire le calcul étape par étape avant de choisir.'] : [`Relire l’objectif et la méthode de ${calculator.id}.`, calculator.limitations[0] ?? 'Vérifier les unités et les hypothèses.'],
    explanation,
    common_errors: custom ? ['Vérifier les unités et refaire le calcul avant de conclure.'] : calculator.limitations,
    source_ids: custom ? ['internal-method', 'fed-consolide'] : calculator.source_ids,
    reviewed_at: reviewedAt
  }
}
const allQuestions = []
const lessons = []
for (const module of modules) {
  const count = module.status === 'approfondi' ? 12 : 5
  const questions = Array.from({ length: count }, (_, index) => makeQuestion(module, module.topics[index % module.topics.length], index))
  allQuestions.push(...questions)
  await writeJson(`content/questions/${module.id}.json`, questions)
  const guide = moduleGuides[module.id]
  const sections = module.topics.map((topic, index) => {
    const custom = guide?.sections?.[index]
    const calculator = calculatorForTopic(module, topic, index)
    const expected = Object.entries(calculator.tests.nominal.expected ?? {}).slice(0, 2).map(([key, value]) => {
      const output = calculator.outputs.find(item => item.key === key) ?? calculator.outputs[0]
      return `${output.label} = ${formatLocalNumber(value)} ${output.unit}`.trim()
    }).join(' ; ')
    const example = custom?.example ?? {
      statement: `Exemple avec ${calculator.id} : ${formatInputs(calculator)}. Les autres valeurs sont celles par défaut de l’outil.`,
      solution: expected ? `${calculator.method} Résultats du vecteur nominal : ${expected}.` : `${calculator.method} Saisissez ces valeurs dans ${calculator.id}, puis vérifiez le résultat avec : ${calculator.formula}`
    }
    return {
      id: `${module.id}-S${index + 1}`,
      title: topic,
      summary: custom?.summary ?? `${calculator.objective} Dans cette séquence, vous apprenez à préparer les données, appliquer ${calculator.id} et interpréter le résultat.`,
      key_points: custom?.keyPoints ?? [calculator.method, `Domaine de validité : ${calculator.validity}`, ...calculator.limitations.slice(0, 2)],
      formula: custom?.formula ?? calculator.formula,
      decision: custom?.decision ?? `Comparez le résultat aux exigences du dossier et vérifiez : ${calculator.limitations[0] ?? 'les unités et les hypothèses.'}`,
      limits: custom?.limits ?? calculator.limitations,
      example,
      source_ids: custom ? ['fed-consolide', 'internal-method'] : calculator.source_ids
    }
  })
  const lesson = {
    id: module.id,
    module_id: module.id,
    title_fr: module.title,
    status: module.status,
    domain: module.domain,
    duration_minutes: module.status === 'approfondi' ? 60 : 35,
    introduction: guide.introduction,
    objectives: guide.objectives,
    official_ids: module.official,
    prerequisite_ids: module.prerequisites,
    calculator_ids: module.calculators,
    case_ids: module.cases,
    sections,
    examples: sections.slice(0, 2).map((section, index) => ({
      id: `${module.id}-EX${index + 1}`,
      title: `Exemple guidé : ${section.title}`,
      statement: section.example.statement,
      solution: section.example.solution,
      expected_deliverable: section.decision
    })),
    exercise_ids: questionIds(module.id),
    reviewed_at: reviewedAt,
    version: packageInfo.version
  }
  lessons.push(lesson)
  await writeJson(`content/modules/${module.id}.json`, lesson)
}

const deliverables = ['Analyser le CCTP et lister les pièces manquantes.', 'Établir la matrice des limites de prestation.', 'Déclarer les hypothèses et leurs origines.', 'Calculer les besoins thermiques pièce par pièce.', 'Vérifier les débits et les vitesses.', 'Calculer les pertes de charge du chemin critique.', 'Comparer deux solutions techniques.', 'Sélectionner les équipements sur données fabricant fictives.', 'Produire le schéma de principe.', 'Coordonner les réservations.', 'Vérifier les accès de maintenance.', 'Établir le quantitatif.', 'Chiffrer la DPGF pédagogique.', 'Comparer une variante chiffrée.', 'Rédiger la note de calcul.', 'Préparer la fiche de visa.', 'Définir les essais et les critères de mesure.', 'Analyser les incertitudes.', 'Rédiger le rapport d’essais.', 'Constituer le DOE et les réserves à lever.']
for (const item of cases) {
  const questions = deliverables.map((deliverable, index) => {
    const rotation = index % 4
    const alternatives = [1, 2, 3].map(offset => deliverables[(index + offset) % deliverables.length])
    const options = [...new Set(alternatives.filter(value => value !== deliverable))].slice(0, 3)
    options.splice(rotation, 0, deliverable)
    return {
      id: `${item.id}-Q${String(index + 1).padStart(2, '0')}`,
      module_id: 'M22',
      case_id: item.id,
      official_ids: ['T1', 'T4', 'T7', 'T15', 'T16', 'C3', 'C7', 'C8'],
      calculator_ids: item.calculators,
      case_ids: [item.id],
      domain: item.domain,
      difficulty: index < 6 ? 'découverte' : index < 14 ? 'application' : 'synthèse',
      prompt: `${item.title}, étape ${index + 1} : ${deliverable} Quel livrable attendez-vous ?`,
      options,
      correct_index: rotation,
      hints: ['Relire le contexte et les contraintes du dossier.', 'Identifier la preuve attendue à ce stade.'],
      explanation: `${deliverable} La correction attendue doit utiliser uniquement les données synthétiques du dossier et signaler les validations restantes.`,
      common_errors: ['Confondre ce livrable avec une étape voisine.', 'Présenter une hypothèse comme une exigence.', 'Ne pas tracer les écarts et les validations.'],
      source_ids: ['internal-method'],
      reviewed_at: reviewedAt
    }
  })
  allQuestions.push(...questions)
  await writeJson(`content/questions/${item.id}.json`, questions)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420" role="img" aria-labelledby="title desc"><title id="title">${item.title}</title><desc id="desc">Schéma pédagogique original, données fictives</desc><rect width="800" height="420" fill="#f8fafc"/><style>text{font-family:Arial,sans-serif;fill:#0f172a}.box{fill:#dbeafe;stroke:#1d4ed8;stroke-width:2}.line{stroke:#0f766e;stroke-width:5;fill:none}</style><text x="30" y="40" font-size="22" font-weight="bold">${item.title}</text><text x="30" y="65" font-size="14">Schéma de principe pédagogique, données fictives</text><rect class="box" x="50" y="120" width="180" height="90" rx="8"/><text x="75" y="158" font-size="16">Production</text><text x="75" y="182" font-size="13">équipement fictif</text><rect class="box" x="310" y="120" width="180" height="90" rx="8"/><text x="335" y="158" font-size="16">Distribution</text><text x="335" y="182" font-size="13">réseaux équilibrables</text><rect class="box" x="570" y="120" width="180" height="90" rx="8"/><text x="595" y="158" font-size="16">Locaux</text><text x="595" y="182" font-size="13">besoins à vérifier</text><path class="line" d="M230 165 H310 M490 165 H570"/><path class="line" d="M400 210 V300 H150 V210 M400 300 H650 V210"/><text x="30" y="380" font-size="14">À coordonner : réservations, accès, mesures, régulation et essais.</text></svg>`
  await mkdir(path.join(root, 'public/schematics'), { recursive: true })
  await writeFile(path.join(root, `public/schematics/${item.id}.svg`), svg)
  const caseContent = {
    ...item,
    module_id: 'M22',
    official_ids: ['T1', 'T4', 'T7', 'T15', 'T16', 'C3', 'C7', 'C8', 'RNCP37292BC02', 'RNCP37292BC03'],
    data_status: 'educational_default',
    confidentiality: 'Dossier original synthétique. Ne pas y ajouter de données confidentielles de projet.',
    schematic_url: `schematics/${item.id}.svg`,
    rooms: item.rooms.map(([name, area, heating, cooling, airflow]) => ({ name, area_m2: area, heating_w: heating, cooling_w: cooling, airflow_m3h: airflow, origin: 'educational_default' })),
    equipment: item.equipment.map(([name, characteristic, origin]) => ({ name, characteristic, origin })),
    question_ids: questions.map(question => question.id),
    deliverables,
    correction: questions.map(question => ({ question_id: question.id, expected: question.options[question.correct_index], explanation: question.explanation, acceptable_variants: ['Une méthode équivalente est acceptable si les hypothèses, les unités, les sources et les limites sont explicitées.'] })),
    self_assessment: ['Documents et interfaces analysés', 'Hypothèses et origines tracées', 'Calculs et unités vérifiés', 'Choix techniques justifiés', 'Essais et incertitudes documentés', 'DOE et réserves finalisés'],
    exports: {
      calculation_note: { title: `Note de calcul ${item.id}`, rooms: item.rooms, hypotheses: ['Valeurs pédagogiques synthétiques', 'Validation professionnelle requise'] },
      reservations: [{ id: 'RES-01', discipline: 'CVC', status: 'à coordonner', origin: 'educational_default' }],
      dpgf: [{ id: 'DPGF-01', designation: 'Prestation pédagogique', quantity: 1, unit: 'forfait', unit_price: 1000, origin: 'educational_default' }],
      test_report: [{ id: 'ESSAI-01', parameter: 'Débit', target: 'selon note de calcul', measured: 'à renseigner', uncertainty: 'à renseigner' }]
    },
    reviewed_at: reviewedAt,
    version: packageInfo.version
  }
  await writeJson(`content/cases/${item.id}.json`, caseContent)
}

const flashcards = []
for (const lesson of lessons) {
  for (const section of lesson.sections.slice(0, 6)) {
    flashcards.push({
      id: `CARD-${lesson.id}-${section.id.split('-S')[1]}`,
      module_id: lesson.id,
      front: `${section.title} : quelle méthode et quel contrôle retenir ?`,
      back: `${section.summary} Méthode : ${section.formula} Exemple : ${section.example.solution}`,
      tags: [lesson.domain, section.title],
      reviewed_at: reviewedAt
    })
  }
}
const psychrometry = lessons.find(lesson => lesson.id === 'M06')
for (let index = 0; index < 12; index += 1) {
  const section = psychrometry.sections[index % psychrometry.sections.length]
  const kind = ['Définition', 'Méthode', 'Exemple'][index % 3]
  flashcards.push({
    id: `CARD-M06-EXTRA-${index + 1}`,
    module_id: 'M06',
    front: `${kind} · ${section.title} : quel point retenir ?`,
    back: kind === 'Définition' ? section.summary : kind === 'Méthode' ? section.formula : section.example.solution,
    tags: ['Psychrométrie', section.title],
    reviewed_at: reviewedAt
  })
}

const inventory = {
  metadata: { version: '1.0.0', generated_at: generatedAt, reviewed_at: reviewedAt, sources: ['fed-initial', 'fed-consolide', 'rncp38361', 'rncp37292', 'rncp43120', 'rncp43163', 'rncp43165', 'onisep-gcb', 'internal-exe'], notes: ['A6 et S10.4 ne sont pas créés car absents du référentiel consulté.', 'A8 et S10.7 sont présents dans le PDF consolidé et sont donc inclus.', 'Les correspondances RNCP38361 vers RNCP43120, RNCP43163 et RNCP43165 sont lues sur la fiche officielle RNCP38361.', 'Calendrier FED : statut non confirmé tant que le conflit 2028/2029 n’est pas résolu par le texte consolidé pertinent.'] },
  entries,
  schedules: [{ source_id: 'fed-consolide', locator: 'Annexe III.a, PDF p. 119', initial_school: [{ label: 'Culture générale et expression', weekly_hours: 2, annual_hours: 60 }, { label: 'Anglais', weekly_hours: 3, annual_hours: 90 }, { label: 'Mathématiques', weekly_hours: 3, annual_hours: 90 }, { label: 'Physique-Chimie', weekly_hours: 4, annual_hours: 120 }, { label: 'Enseignements techniques et professionnels', weekly_hours: 16, annual_hours: 480 }, { label: 'Communication technique et commerciale', weekly_hours: 4, annual_hours: 120 }, { label: 'Accompagnement personnalisé', weekly_hours: 1, annual_hours: 30 }, { label: 'Total', weekly_hours: 33, annual_hours: 990 }], years: [1, 2], stage_weeks: '6 à 8 semaines pour la voie scolaire, sous réserve des aménagements prévus par le texte' }],
  correspondences: [{ source_id: 'fed-consolide', locator: 'Arrêté du 27 octobre 2023, article 1, PDF p. 1', change: 'Pour les dispenses d’unités, U42 Sciences physiques appliquées est remplacé par U32 Physique-chimie. Ne pas réécrire rétroactivement tous les intitulés U42 du tableau des épreuves.' }, { source_id: 'rncp38361', locator: 'Fiche RNCP38361, rubrique Certification remplacée par', change: 'RNCP38361 est remplacée par RNCP43120, RNCP43163 et RNCP43165. La correspondance des options est documentée dans chaque fiche.' }],
  calendar_status: 'non confirmé'
}

await writeJson('content/official-inventory.json', inventory)
await writeJson('content/manifest.json', manifest)
await writeJson('content/calculators.json', calculators)
await writeJson('content/questions/index.json', allQuestions.map(question => ({ id: question.id, module_id: question.module_id, case_id: question.case_id ?? null, file: `${question.case_id ?? question.module_id}.json` })))
await writeJson('content/flashcards.json', flashcards)
await writeJson('content/meta.json', { content_version: packageInfo.version, app_version: packageInfo.version, generated_at: generatedAt, reviewed_at: reviewedAt, next_review_at: '2027-06-22', official_inventory_version: '1.0.0', calculator_registry_version: '1.0.0', coverage_report: 'docs/COVERAGE.md', calculation_validation: 'docs/CALCULATION_VALIDATION.md', no_telemetry: true, storage_version: 1 })
await writeJson('content/regulatory-values.json', [
  { id: 'RV-RE2020-001', value: 'Extension de la RE2020 à plusieurs bâtiments tertiaires et industriels à compter du 1er mai 2026', origin: 'normative', source_id: 're2020', locator: 'Page RE2020, rubrique entrée en vigueur, mise à jour du 18 septembre 2026', effective_date: '2026-05-01', scope: 'Construction neuve, périmètres listés sur la page officielle', reviewed_at: reviewedAt },
  { id: 'RV-EET-001', value: 'Objectifs affichés de réduction de consommation d’énergie finale : -40 % en 2030, -50 % en 2040, -60 % en 2050 par rapport à 2010', origin: 'normative', source_id: 'eet', locator: 'Page Éco Énergie Tertiaire, rubrique Objectifs, mise à jour du 9 septembre 2025', effective_date: '2030-01-01', scope: 'Bâtiments tertiaires concernés par le dispositif', reviewed_at: reviewedAt },
  { id: 'RV-RNCP38361-001', value: 'Date d’échéance de l’enregistrement RNCP38361 : 31 décembre 2028', origin: 'normative', source_id: 'rncp38361', locator: 'Fiche RNCP38361, rubrique L’essentiel', effective_date: '2028-12-31', scope: 'Enregistrement de la certification, distinct de la dernière session d’examen', reviewed_at: reviewedAt }
])

console.log(JSON.stringify({ officialEntries: entries.length, manifestEntries: manifest.length, modules: modules.length, calculators: calculators.length, questions: allQuestions.length, cases: cases.length, flashcards: flashcards.length }, null, 2))
