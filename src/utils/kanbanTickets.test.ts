import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  assertKanbanColumnId,
  badgeClassForFeedbackType,
  badgeClassForKanbanColumn,
  badgeClassForKanbanNature,
  feedbackTypeLabel,
  filterDeliveredTickets,
  filterFeedbackColumn,
  filterTicketsTraitesBySearch,
  formatKanbanDate,
  formatTicketsTraitesCount,
  groupProductByKanban,
  groupRoadmapByKanban,
  isKanbanColumnId,
  KANBAN_ALL_COLUMNS,
  KANBAN_COLUMN_LABEL,
  KANBAN_PRODUCT_COLUMNS,
  KANBAN_ROADMAP_COLUMNS,
  kanbanTicketFromRecord,
  normalizeTicketSearch,
  parseGuideSteps,
  parseKanbanColumn,
  prenomFromAuteur,
  sortTicketsByDate,
  ticketTypeLabel,
} from "./kanbanTickets.ts";
import { buildKanbanColonnePatch, updateKanbanColonne } from "./updateKanbanColonne.ts";

/** Fabrique un ticket Grist minimal (Produit livré par défaut) pour les tests. */
function ticket(id: number, overrides: Record<string, unknown> = {}) {
  return kanbanTicketFromRecord({
    id,
    Nature: "Produit",
    Colonne_kanban: "livre",
    Statut_produit: "done",
    Titre: `Ticket ${id}`,
    ...overrides,
  });
}

describe("parseKanbanColumn / isKanbanColumnId", () => {
  it("normalise et valide l’enum", () => {
    assert.equal(parseKanbanColumn("backlog"), "backlog");
    assert.equal(parseKanbanColumn("en_cours"), "en_cours");
    assert.equal(parseKanbanColumn("livre"), "livre");
    assert.equal(isKanbanColumnId("feedback"), true);
    assert.equal(isKanbanColumnId("nope"), false);
    assert.throws(() => assertKanbanColumnId("nope"), /invalide/);
  });
});

describe("badgeClassForKanbanColumn / Nature", () => {
  it("mappe colonnes via statut DSFR + Feedback purple", () => {
    assert.equal(badgeClassForKanbanColumn("feedback"), "fr-badge--purple-glycine");
    assert.equal(badgeClassForKanbanColumn("en_cours"), "fr-badge--new");
    assert.equal(badgeClassForKanbanColumn("livre"), "fr-badge--success");
    assert.equal(badgeClassForKanbanColumn("backlog"), "");
    assert.equal(badgeClassForKanbanNature("Feedback"), "fr-badge--purple-glycine");
    assert.equal(badgeClassForKanbanNature("Produit"), "fr-badge--blue-cumulus");
  });
});

describe("parseGuideSteps", () => {
  it("découpe une ligne = une étape", () => {
    assert.deepEqual(parseGuideSteps("A\nB\n\nC"), ["A", "B", "C"]);
  });
});

describe("formatKanbanDate", () => {
  it("formate un timestamp Unix (secondes)", () => {
    const label = formatKanbanDate(1_700_000_000);
    assert.ok(label.length > 0);
  });

  it("vide si invalide", () => {
    assert.equal(formatKanbanDate(null), "");
    assert.equal(formatKanbanDate(""), "");
  });
});

describe("prenomFromAuteur", () => {
  it("prend le premier mot (Prénom Nom)", () => {
    assert.equal(prenomFromAuteur("Alice Mathieu"), "Alice");
  });

  it("prend le dernier mot si NOM en majuscules", () => {
    assert.equal(prenomFromAuteur("TOUMSY Olivier"), "Olivier");
  });

  it("gère un seul mot", () => {
    assert.equal(prenomFromAuteur("Alice"), "Alice");
  });
});

describe("colonnes feuille de route v6 (ordre et libellés)", () => {
  it("ordre DOM et visuel : À traiter · Feedback · En cours", () => {
    assert.deepEqual(
      KANBAN_ROADMAP_COLUMNS.map((c) => c.id),
      ["backlog", "feedback", "en_cours"],
    );
    assert.deepEqual(
      KANBAN_ROADMAP_COLUMNS.map((c) => c.label),
      ["À traiter", "Feedback", "En cours"],
    );
  });

  it("« Backlog » est renommé « À traiter » sans changer l’identifiant technique", () => {
    assert.equal(KANBAN_COLUMN_LABEL.backlog, "À traiter");
    assert.equal(KANBAN_COLUMN_LABEL.feedback, "Feedback");
    assert.equal(KANBAN_COLUMN_LABEL.en_cours, "En cours");
    assert.equal(KANBAN_COLUMN_LABEL.livre, "Livré");
    assert.equal(Object.values(KANBAN_COLUMN_LABEL).includes("Backlog"), false);
    assert.equal(isKanbanColumnId("backlog"), true);
    assert.equal(parseKanbanColumn("Backlog"), "backlog");
  });

  it("le tiroir Admin garde les 4 colonnes, Livré compris", () => {
    assert.deepEqual(
      KANBAN_ALL_COLUMNS.map((c) => c.id),
      ["feedback", "backlog", "en_cours", "livre"],
    );
    assert.equal(
      KANBAN_PRODUCT_COLUMNS.some((c) => c.id === "livre" && c.label === "Livré"),
      true,
    );
  });
});

describe("kanbanTicketFromRecord / grouping", () => {
  it("mappe les champs Grist Produit", () => {
    const item = kanbanTicketFromRecord({
      id: 10,
      Nature: "Produit",
      Cle: "consulter-pa",
      Titre: "Consulter un PA",
      Resume: "Résumé",
      Theme: "Consulter",
      Colonne_kanban: "livre",
      Statut_produit: "done",
      Guide_lead: "Lead",
      Guide_intro: "Intro",
      Guide_etapes: "Étape 1\nÉtape 2",
      Page_path: "/pa",
      Page_lien_libelle: "Ouvrir",
      Lien_github: "https://example.com/1",
      Ordre: 3,
    });
    assert.equal(item.cle, "consulter-pa");
    assert.equal(item.column, "livre");
    assert.equal(item.status, "done");
    assert.deepEqual(item.guideSteps, ["Étape 1", "Étape 2"]);
    assert.equal(item.lienGithub, "https://example.com/1");
  });

  it("valeurs vides : colonne backlog, statut later, auteur Anonyme, date vide", () => {
    const item = kanbanTicketFromRecord({
      id: 7,
      Nature: "",
      Colonne_kanban: "",
      Statut_produit: "",
      Titre: "",
      Auteur: "",
      Date: "",
    });
    assert.equal(item.nature, "Produit");
    assert.equal(item.column, "backlog");
    assert.equal(item.status, "later");
    assert.equal(item.auteur, "Anonyme");
    assert.equal(item.dateLabel, "");
    assert.equal(item.dateSort, 0);
    assert.equal(item.title, "Sans titre");
  });

  it("Feedback sans titre → « Retour »", () => {
    const item = kanbanTicketFromRecord({
      id: 8,
      Nature: "Feedback",
      Colonne_kanban: "feedback",
    });
    assert.equal(item.title, "Retour");
    assert.equal(item.column, "feedback");
  });

  it("ordonne À traiter → En cours → Livré et inverse Livré", () => {
    const a = kanbanTicketFromRecord({
      id: 1,
      Nature: "Produit",
      Cle: "a",
      Titre: "A",
      Colonne_kanban: "livre",
      Statut_produit: "done",
      Ordre: 1,
    });
    const b = kanbanTicketFromRecord({
      id: 2,
      Nature: "Produit",
      Cle: "b",
      Titre: "B",
      Colonne_kanban: "livre",
      Statut_produit: "done",
      Ordre: 2,
    });
    const c = kanbanTicketFromRecord({
      id: 3,
      Nature: "Produit",
      Cle: "c",
      Titre: "C",
      Colonne_kanban: "backlog",
      Statut_produit: "later",
      Ordre: 1,
    });
    const groups = groupProductByKanban([a, b, c]);
    assert.deepEqual(
      groups.map((g) => g.column.id),
      KANBAN_PRODUCT_COLUMNS.map((col) => col.id),
    );
    const livre = groups.find((g) => g.column.id === "livre");
    assert.ok(livre);
    assert.deepEqual(
      livre.items.map((i) => i.cle),
      ["b", "a"],
    );
  });

  it("filtre la colonne Feedback", () => {
    const fb = kanbanTicketFromRecord({
      id: 1,
      Nature: "Feedback",
      Colonne_kanban: "feedback",
      Type: "Anomalie",
      Message: "Hello",
    });
    const moved = kanbanTicketFromRecord({
      id: 2,
      Nature: "Feedback",
      Colonne_kanban: "livre",
      Type: "Anomalie",
      Message: "Done",
    });
    assert.equal(filterFeedbackColumn([fb, moved]).length, 1);
  });
});

describe("groupRoadmapByKanban", () => {
  it("renvoie les 3 colonnes v6 dans l’ordre et exclut Livré", () => {
    const items = [
      ticket(1, { Colonne_kanban: "backlog", Ordre: 2 }),
      ticket(2, { Colonne_kanban: "en_cours", Ordre: 1 }),
      ticket(3, { Nature: "Feedback", Colonne_kanban: "feedback" }),
      ticket(4, { Colonne_kanban: "livre" }),
      ticket(5, { Colonne_kanban: "backlog", Ordre: 1 }),
      ticket(6, { Nature: "Feedback", Colonne_kanban: "feedback" }),
    ];
    const groups = groupRoadmapByKanban(items);
    assert.deepEqual(
      groups.map((g) => g.column.id),
      ["backlog", "feedback", "en_cours"],
    );
    // À traiter : Ordre puis id.
    assert.deepEqual(groups[0]!.items.map((i) => i.id), [5, 1]);
    // Feedback : plus récent d’abord (id desc).
    assert.deepEqual(groups[1]!.items.map((i) => i.id), [6, 3]);
    assert.deepEqual(groups[2]!.items.map((i) => i.id), [2]);
    assert.equal(groups.some((g) => g.column.id === "livre"), false);
  });
});

describe("filterDeliveredTickets", () => {
  it("ne garde que la colonne Livré (Feedback et Produit)", () => {
    const items = [
      ticket(1, { Colonne_kanban: "livre" }),
      ticket(2, { Colonne_kanban: "backlog", Statut_produit: "later" }),
      ticket(3, { Nature: "Feedback", Colonne_kanban: "livre", Type: "Anomalie" }),
    ];
    assert.deepEqual(filterDeliveredTickets(items).map((i) => i.id), [1, 3]);
  });
});

describe("sortTicketsByDate", () => {
  const items = [
    ticket(1, { Date: 1_700_000_000 }),
    ticket(2, { Date: 1_750_000_000 }),
    ticket(3, { Date: "" }),
    ticket(4, { Date: 1_750_000_000 }),
  ];

  it("trie du plus récent au plus ancien par défaut (id desc à date égale)", () => {
    assert.deepEqual(sortTicketsByDate(items).map((i) => i.id), [4, 2, 1, 3]);
  });

  it("trie du plus ancien au plus récent en asc, date absente toujours en fin", () => {
    assert.deepEqual(sortTicketsByDate(items, "asc").map((i) => i.id), [1, 2, 4, 3]);
  });

  it("ne mute pas le tableau source", () => {
    const source = [
      ticket(2, { Date: 1_750_000_000 }),
      ticket(1, { Date: 1_700_000_000 }),
    ];
    const out = sortTicketsByDate(source);
    assert.notEqual(out, source);
    assert.deepEqual(source.map((i) => i.id), [2, 1]);
  });
});

describe("normalizeTicketSearch / filterTicketsTraitesBySearch", () => {
  it("normalise casse et accents", () => {
    assert.equal(normalizeTicketSearch("  Idée ÉCONOMIE "), "  idee economie ");
  });

  it("filtre sur titre, résumé, type (libellé), thème et auteur", () => {
    const items = [
      ticket(1, {
        Nature: "Feedback",
        Titre: "Idée d’économie",
        Resume: "Suivi des coûts",
        Theme: "Budget",
        Auteur: "Léa Martin",
        Type: "Suggestion",
      }),
      ticket(2, {
        Nature: "Feedback",
        Titre: "Export CRA",
        Resume: "CSV",
        Theme: "CRA",
        Auteur: "TOUMSY Olivier",
        Type: "Anomalie",
      }),
    ];
    assert.deepEqual(filterTicketsTraitesBySearch(items, "economie").map((i) => i.id), [1]);
    assert.deepEqual(filterTicketsTraitesBySearch(items, "IDÉE").map((i) => i.id), [1]);
    // Type Grist « Suggestion » → libellé « Idée ».
    assert.deepEqual(filterTicketsTraitesBySearch(items, "idee").map((i) => i.id), [1]);
    // Type Grist « Anomalie » → libellé « Bug ».
    assert.deepEqual(filterTicketsTraitesBySearch(items, "bug").map((i) => i.id), [2]);
    assert.deepEqual(filterTicketsTraitesBySearch(items, "olivier").map((i) => i.id), [2]);
    assert.deepEqual(filterTicketsTraitesBySearch(items, "budget").map((i) => i.id), [1]);
    assert.deepEqual(filterTicketsTraitesBySearch(items, "csv").map((i) => i.id), [2]);
  });

  it("recherche vide → tous les tickets (copie)", () => {
    const items = [ticket(1), ticket(2)];
    const out = filterTicketsTraitesBySearch(items, "   ");
    assert.deepEqual(out.map((i) => i.id), [1, 2]);
    assert.notEqual(out, items);
  });

  it("aucune correspondance → tableau vide", () => {
    assert.deepEqual(
      filterTicketsTraitesBySearch([ticket(1, { Titre: "Alpha" })], "zzz"),
      [],
    );
  });
});

describe("formatTicketsTraitesCount", () => {
  it("accorde le compteur selon la recherche et le singulier", () => {
    assert.equal(formatTicketsTraitesCount(12, 12), "12 tickets affichés");
    assert.equal(formatTicketsTraitesCount(3, 12), "3 tickets affichés sur 12");
    assert.equal(formatTicketsTraitesCount(1, 1), "1 ticket affiché");
    assert.equal(formatTicketsTraitesCount(0, 0), "0 ticket affiché");
    assert.equal(formatTicketsTraitesCount(0, 12), "0 ticket affiché");
  });
});

describe("libellés de type Feedback", () => {
  it("mappe Anomalie / Suggestion / Question vers Bug / Idée / Question", () => {
    assert.equal(feedbackTypeLabel("Anomalie"), "Bug");
    assert.equal(feedbackTypeLabel(" suggestion "), "Idée");
    assert.equal(feedbackTypeLabel("Question"), "Question");
    assert.equal(feedbackTypeLabel("Autre"), "Autre");
    assert.equal(feedbackTypeLabel(""), "");
  });

  it("ticketTypeLabel n’applique le mapping qu’aux Feedback", () => {
    assert.equal(ticketTypeLabel({ nature: "Feedback", type: "Anomalie" }), "Bug");
    assert.equal(ticketTypeLabel({ nature: "Produit", type: "Anomalie" }), "Anomalie");
    assert.equal(ticketTypeLabel({ nature: "Produit", type: "" }), "");
  });

  it("badge type Feedback : purple-glycine si valeur, aucune classe si vide", () => {
    assert.equal(badgeClassForFeedbackType("Suggestion"), "fr-badge--purple-glycine");
    assert.equal(badgeClassForFeedbackType("   "), "");
  });
});

describe("buildKanbanColonnePatch", () => {
  it("sync Statut_produit et Statut feedback", () => {
    assert.deepEqual(buildKanbanColonnePatch("livre", "Feedback"), {
      Colonne_kanban: "livre",
      Statut_produit: "done",
      Statut: "Fait",
    });
  });

  it("refuse une colonne hors enum", () => {
    assert.throws(
      () => buildKanbanColonnePatch("nope" as "backlog", "Produit"),
      /invalide/,
    );
  });
});

describe("updateKanbanColonne garde Admin", () => {
  it("refuse sans isAdmin", async () => {
    await assert.rejects(
      () =>
        updateKanbanColonne(1, "backlog", "Produit", { isAdmin: false }),
      /réservé aux Admin/i,
    );
  });
});
