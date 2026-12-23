/**
 * Tickets kanban unifiés (table Grist `Kanban`) — Feedback + Produit.
 */

export type KanbanNature = "Feedback" | "Produit";

export type KanbanColumnId = "feedback" | "backlog" | "en_cours" | "livre";

export type KanbanStatutProduit = "done" | "current" | "next" | "later";

export type KanbanColumn = {
  id: KanbanColumnId;
  label: string;
};

/** Colonnes produit (hors Feedback). « Livré » reste disponible pour le tiroir Admin. */
export const KANBAN_PRODUCT_COLUMNS: KanbanColumn[] = [
  { id: "backlog", label: "À traiter" },
  { id: "en_cours", label: "En cours" },
  { id: "livre", label: "Livré" },
];

export const KANBAN_ALL_COLUMNS: KanbanColumn[] = [
  { id: "feedback", label: "Feedback" },
  ...KANBAN_PRODUCT_COLUMNS,
];

/**
 * Colonnes affichées sur la feuille de route (spec v6) :
 * À traiter · Feedback · En cours — dans cet ordre visuel ET dans le DOM.
 * « Livré » vit sur la page dédiée « Tickets traités ».
 */
export const KANBAN_ROADMAP_COLUMNS: KanbanColumn[] = [
  { id: "backlog", label: "À traiter" },
  { id: "feedback", label: "Feedback" },
  { id: "en_cours", label: "En cours" },
];

export const KANBAN_STATUS_LABEL: Record<KanbanStatutProduit, string> = {
  done: "Fait",
  current: "En cours",
  next: "À venir",
  later: "Plus tard",
};

export const KANBAN_STATUS_BADGE_CLASS: Record<KanbanStatutProduit, string> = {
  done: "fr-badge--success",
  current: "fr-badge--new",
  next: "fr-badge--info",
  later: "",
};

export const KANBAN_COLUMN_LABEL: Record<KanbanColumnId, string> = {
  feedback: "Feedback",
  backlog: "À traiter",
  en_cours: "En cours",
  livre: "Livré",
};

/**
 * Classe badge DSFR pour une colonne kanban.
 * Réutilise `KANBAN_STATUS_BADGE_CLASS` via `statutProduitForColumn` ;
 * Feedback = `purple-glycine`.
 */
export function badgeClassForKanbanColumn(column: KanbanColumnId): string {
  if (column === "feedback") {
    return "fr-badge--purple-glycine";
  }
  return KANBAN_STATUS_BADGE_CLASS[statutProduitForColumn(column)];
}

/** Nature ticket — accents déjà utilisés dans `TicketDrawer`. */
export function badgeClassForKanbanNature(nature: KanbanNature): string {
  return nature === "Feedback" ? "fr-badge--purple-glycine" : "fr-badge--blue-cumulus";
}

export type KanbanTicket = {
  id: number;
  nature: KanbanNature;
  column: KanbanColumnId;
  title: string;
  resume: string;
  theme: string;
  status: KanbanStatutProduit;
  guideLead: string;
  guideIntro: string;
  guideSteps: string[];
  pagePath: string;
  pageLinkLabel: string;
  lienGithub: string;
  cle: string;
  ordre: number;
  /** Feedback */
  dateLabel: string;
  /** Epoch ms (tri / dates relatives) — 0 si absente. */
  dateSort: number;
  auteur: string;
  /** E-mail auteur Feedback (filtre « mes retours »). */
  email: string;
  /** Valeur Grist brute (vide si absente) — libellé via `ticketTypeLabel`. */
  type: string;
  page: string;
  message: string;
  niveauGene: string;
  statutFeedback: string;
  /** Réponse métier Grist (signal « Nouvelle réponse » si non vide). */
  reponse: string;
};

export type KanbanProductGroup = {
  column: KanbanColumn;
  items: KanbanTicket[];
};

function asString(value: unknown): string {
  if (typeof value === "string") {
    return value.trim();
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  return "";
}

function asNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

export function parseKanbanNature(value: unknown): KanbanNature {
  const s = asString(value);
  return s === "Feedback" ? "Feedback" : "Produit";
}

export function isKanbanColumnId(value: unknown): value is KanbanColumnId {
  return (
    value === "feedback" ||
    value === "backlog" ||
    value === "en_cours" ||
    value === "livre"
  );
}

export function parseKanbanColumn(value: unknown): KanbanColumnId {
  const s = asString(value).toLowerCase();
  if (s === "feedback") return "feedback";
  if (s === "en_cours" || s === "en-cours") return "en_cours";
  if (s === "livre" || s === "livré") return "livre";
  return "backlog";
}

/** Refuse toute valeur hors enum (écriture Admin). */
export function assertKanbanColumnId(value: unknown): asserts value is KanbanColumnId {
  if (!isKanbanColumnId(value)) {
    throw new Error("Colonne kanban invalide");
  }
}

export function parseKanbanStatutProduit(value: unknown): KanbanStatutProduit {
  const s = asString(value).toLowerCase();
  if (s === "done" || s === "fait") return "done";
  if (s === "current" || s === "en cours" || s === "en_cours") return "current";
  if (s === "next" || s === "à venir" || s === "a venir") return "next";
  return "later";
}

export function parseGuideSteps(value: unknown): string[] {
  const raw = asString(value);
  if (!raw) return [];
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Timestamp ms pour tri (Grist DATETIME = secondes Unix ou ISO). */
export function kanbanDateSortKey(value: unknown): number {
  if (value == null || value === "") {
    return 0;
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return value > 1e12 ? value : value * 1000;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const asNum = Number(value);
    if (Number.isFinite(asNum) && value.trim() !== "") {
      return asNum > 1e12 ? asNum : asNum * 1000;
    }
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

/** Grist DATETIME : secondes Unix ou ISO. */
export function formatKanbanDate(value: unknown): string {
  const ms = kanbanDateSortKey(value);
  if (ms <= 0) return "";
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function kanbanTicketFromRecord(
  record: Record<string, unknown> & { id: number },
): KanbanTicket {
  const nature = parseKanbanNature(record.Nature);
  const type = asString(record.Type);
  const titre = asString(record.Titre);
  return {
    id: record.id,
    nature,
    column: parseKanbanColumn(record.Colonne_kanban),
    title: titre || type || (nature === "Feedback" ? "Retour" : "Sans titre"),
    resume: asString(record.Resume),
    theme: asString(record.Theme),
    status: parseKanbanStatutProduit(record.Statut_produit),
    guideLead: asString(record.Guide_lead),
    guideIntro: asString(record.Guide_intro),
    guideSteps: parseGuideSteps(record.Guide_etapes),
    pagePath: asString(record.Page_path),
    pageLinkLabel: asString(record.Page_lien_libelle),
    lienGithub: asString(record.Lien_github),
    cle: asString(record.Cle),
    ordre: asNumber(record.Ordre),
    dateLabel: formatKanbanDate(record.Date),
    dateSort: kanbanDateSortKey(record.Date),
    auteur: asString(record.Auteur) || "Anonyme",
    email: asString(record.Email),
    type,
    page: asString(record.Page),
    message: asString(record.Message),
    niveauGene: asString(record.Niveau_gene),
    statutFeedback: asString(record.Statut),
    reponse: asString(record.Reponse),
  };
}

/** Ancien filtre de la colonne Feedback (v5) — gardé pour les exports/tests ; la feuille de route passe par `groupRoadmapByKanban`. */
export function filterFeedbackColumn(items: readonly KanbanTicket[]): KanbanTicket[] {
  return items
    .filter((t) => t.nature === "Feedback" && t.column === "feedback")
    .sort((a, b) => b.id - a.id);
}

export function groupProductByKanban(items: readonly KanbanTicket[]): KanbanProductGroup[] {
  return KANBAN_PRODUCT_COLUMNS.map((column) => {
    const columnItems = items
      .filter((item) => item.column === column.id)
      .sort((a, b) => {
        if (a.ordre !== b.ordre) return a.ordre - b.ordre;
        return a.id - b.id;
      });
    return {
      column,
      items: column.id === "livre" ? [...columnItems].reverse() : columnItems,
    };
  });
}

/**
 * Regroupe les tickets pour la feuille de route (3 colonnes v6).
 * Feedback : plus récent d'abord (id desc) ; autres : `Ordre` puis id.
 * Un ticket dont `Colonne_kanban` vaut `feedback` reste dans la colonne Feedback
 * quelle que soit sa `Nature` (verrouillé par test) : pas de perte silencieuse si un Produit y est déplacé.
 */
export function groupRoadmapByKanban(items: readonly KanbanTicket[]): KanbanProductGroup[] {
  return KANBAN_ROADMAP_COLUMNS.map((column) => {
    const columnItems = items.filter((item) => item.column === column.id);
    if (column.id === "feedback") {
      return { column, items: columnItems.sort((a, b) => b.id - a.id) };
    }
    return {
      column,
      items: columnItems.sort((a, b) => {
        if (a.ordre !== b.ordre) return a.ordre - b.ordre;
        return a.id - b.id;
      }),
    };
  });
}

/** Tickets de la colonne « Livré » (page Tickets traités). */
export function filterDeliveredTickets(items: readonly KanbanTicket[]): KanbanTicket[] {
  return items.filter((item) => item.column === "livre");
}

export type TicketsTraitesSort = "desc" | "asc";

/** Tri par date (plus récent d'abord par défaut) ; date absente en fin. */
export function sortTicketsByDate(
  items: readonly KanbanTicket[],
  direction: TicketsTraitesSort = "desc",
): KanbanTicket[] {
  const sign = direction === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    // Date absente (dateSort = 0) toujours en fin, dans les deux sens de tri.
    const aMissing = a.dateSort <= 0;
    const bMissing = b.dateSort <= 0;
    if (aMissing !== bMissing) return aMissing ? 1 : -1;
    if (a.dateSort !== b.dateSort) {
      return sign * (a.dateSort - b.dateSort);
    }
    return sign * (a.id - b.id);
  });
}

/** Minuscules + sans accents (recherche « idée » trouve « Idée »). */
export function normalizeTicketSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Recherche Tickets traités : titre, résumé ou message de repli, type, thème, auteur. */
export function filterTicketsTraitesBySearch(
  items: readonly KanbanTicket[],
  query: string,
): KanbanTicket[] {
  const q = normalizeTicketSearch(query.trim());
  if (!q) return [...items];
  return items.filter((item) =>
    [
      item.title,
      item.resume,
      item.message,
      item.type,
      feedbackTypeLabel(item.type),
      item.theme,
      item.auteur,
    ].some((field) => normalizeTicketSearch(field).includes(q)),
  );
}

/** Libellé compteur : « 12 tickets affichés », « 3 tickets affichés sur 12 ». */
export function formatTicketsTraitesCount(shown: number, total: number): string {
  if (total <= 0 || shown <= 0) return "0 ticket affiché";
  const plural = (n: number) => `${n} ticket${n === 1 ? "" : "s"} affiché${n === 1 ? "" : "s"}`;
  if (shown < total) return `${plural(shown)} sur ${total}`;
  return plural(total);
}

/** Sync badge produit quand un Admin change de colonne. */
export function statutProduitForColumn(column: KanbanColumnId): KanbanStatutProduit {
  if (column === "livre") return "done";
  if (column === "en_cours") return "current";
  if (column === "feedback") return "current";
  return "later";
}

/**
 * Libellé lisible d'un type Feedback Grist (Anomalie / Suggestion / Question)
 * pour les badges et le tableau : Bug / Idée / Question (spec v6).
 */
export function feedbackTypeLabel(type: string): string {
  const t = type.trim().toLowerCase();
  if (t === "anomalie") return "Bug";
  if (t === "suggestion") return "Idée";
  if (t === "question") return "Question";
  return type.trim();
}

/** Type affiché d'un ticket : libellé Feedback mappé, sinon valeur brute. */
export function ticketTypeLabel(ticket: Pick<KanbanTicket, "nature" | "type">): string {
  if (!ticket.type) return "";
  return ticket.nature === "Feedback" ? feedbackTypeLabel(ticket.type) : ticket.type;
}

/** Badge type Feedback : Idée / Bug / Question en purple-glycine (valeur vide → aucun). */
export function badgeClassForFeedbackType(type: string): string {
  return type.trim() ? "fr-badge--purple-glycine" : "";
}

/**
 * Affiche uniquement le prénom.
 * - « Alice Mathieu » → Alice
 * - « TOUMSY Olivier » (NOM Prénom) → Olivier
 */
export function prenomFromAuteur(auteur: string): string {
  const parts = auteur.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Anonyme";
  if (parts.length === 1) return parts[0]!;
  const first = parts[0]!;
  const looksLikeNomFirst =
    first === first.toLocaleUpperCase("fr-FR") && /[A-Za-zÀ-ÿ]/.test(first);
  if (looksLikeNomFirst) return parts[parts.length - 1]!;
  return first;
}
