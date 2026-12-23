import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  filterTicketsTraitesBySearch,
  groupRoadmapByKanban,
  kanbanTicketFromRecord,
} from "./kanbanTickets.ts";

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

describe("filterTicketsTraitesBySearch — message de repli", () => {
  it("trouve un Feedback dont Resume est vide mais Message est renseigné", () => {
    const fb = ticket(1, {
      Nature: "Feedback",
      Colonne_kanban: "livre",
      Titre: "Retour sans résumé",
      Resume: "",
      Message: "Le bouton d’export CRA ne répond plus",
    });
    assert.deepEqual(
      filterTicketsTraitesBySearch([fb], "export cra").map((i) => i.id),
      [1],
    );
  });

  it("trouve aussi via Resume quand les deux champs sont renseignés", () => {
    const fb = ticket(2, {
      Nature: "Feedback",
      Colonne_kanban: "livre",
      Resume: "Résumé court",
      Message: "Détail détaillé",
    });
    assert.deepEqual(filterTicketsTraitesBySearch([fb], "détail").map((i) => i.id), [2]);
    assert.deepEqual(filterTicketsTraitesBySearch([fb], "court").map((i) => i.id), [2]);
  });

  it("ne remonte pas un ticket quand le mot cherché n’est dans aucun champ", () => {
    const fb = ticket(3, {
      Nature: "Feedback",
      Colonne_kanban: "livre",
      Titre: "Alpha",
      Resume: "",
      Message: "Beta",
    });
    assert.deepEqual(filterTicketsTraitesBySearch([fb], "gamma"), []);
  });
});

describe("groupRoadmapByKanban — colonne Feedback verrouillée", () => {
  it("garde dans Feedback tout ticket dont Colonne_kanban = feedback, quelle que soit sa Nature", () => {
    const fb = ticket(10, {
      Nature: "Feedback",
      Colonne_kanban: "feedback",
      Type: "Anomalie",
    });
    const produit = ticket(11, { Nature: "Produit", Colonne_kanban: "feedback" });
    const groups = groupRoadmapByKanban([fb, produit]);
    const feedbackGroup = groups.find((g) => g.column.id === "feedback");
    assert.ok(feedbackGroup);
    assert.deepEqual(
      feedbackGroup.items.map((i) => i.id),
      [11, 10],
    );
  });

  it("n’affiche jamais un ticket Livré dans les 3 colonnes", () => {
    const livre = ticket(12, { Colonne_kanban: "livre" });
    const groups = groupRoadmapByKanban([livre]);
    assert.equal(
      groups.some((g) => g.items.some((i) => i.id === 12)),
      false,
    );
  });
});
