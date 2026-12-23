import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@codegouvfr/react-dsfr/Badge";
import { SearchBar } from "@codegouvfr/react-dsfr/SearchBar";
import { TableShell } from "../components/FinanceRecap";
import { TicketDrawer } from "../components/welcome/TicketDrawer";
import { useKanbanList } from "../hooks/useKanbanList";
import { subscribeKanbanReload } from "../utils/feedbackOpen";
import {
  badgeClassForKanbanNature,
  filterTicketsTraitesBySearch,
  formatTicketsTraitesCount,
  sortTicketsByDate,
  ticketTypeLabel,
  type KanbanTicket,
  type TicketsTraitesSort,
} from "../utils/kanbanTickets";

const SKELETON_ROWS = [0, 1, 2];
const SKELETON_COLS = [0, 1, 2, 3, 4, 5];

/**
 * Page « Tickets traités » (spec v6) — tickets de la colonne Livré,
 * recherche insensible casse/accents, tri Date (seule colonne triable),
 * tableau desktop + liste empilée mobile, détail via `TicketDrawer` existant.
 * Ouverte à tous (aucun `Page_*`).
 */
export function TicketsTraitesPage() {
  const { deliveredTickets, status, reload } = useKanbanList();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<TicketsTraitesSort>("desc");
  const [ticket, setTicket] = useState<KanbanTicket | null>(null);

  useEffect(() => subscribeKanbanReload(reload), [reload]);

  const loading = status === "loading";
  const hasError = status === "error";
  const total = deliveredTickets.length;

  const rows = useMemo(
    () => sortTicketsByDate(filterTicketsTraitesBySearch(deliveredTickets, query), sort),
    [deliveredTickets, query, sort],
  );
  const empty = !loading && !hasError && rows.length === 0;

  return (
    <div className="welcome-page">
      <div className="welcome-page__panel welcome-page__panel--wide">
        <section className="tickets-traites" aria-labelledby="tickets-traites-title">
          <div className="page-tete">
            <div>
              <h1 id="tickets-traites-title" className="fr-h3 fr-mb-1v">
                Tickets traités
              </h1>
              <p className="fr-text--sm fr-hint-text fr-mb-0">
                Les demandes déjà traitées. Recherchez un ticket ou ouvrez une ligne pour
                relire sa fiche.
              </p>
            </div>
            <Link
              className="fr-btn fr-btn--secondary fr-btn--icon-left fr-icon-arrow-left-s-line"
              to="/feuille-de-route"
            >
              Retour à la feuille de route
            </Link>
          </div>

          {hasError ? (
            <div id="message">
              <div
                className="fr-alert fr-alert--error fr-alert--sm fr-mb-2w"
                role="alert"
              >
                <p>
                  Impossible de charger les tickets traités. Vérifiez votre connexion,
                  puis réessayez.
                </p>
              </div>
              <button
                type="button"
                className="fr-btn fr-btn--secondary"
                onClick={reload}
              >
                Réessayer
              </button>
            </div>
          ) : (
            <>
              <SearchBar
                label="Rechercher un ticket traité"
                allowEmptySearch
                onButtonClick={(text) => setQuery(text)}
                renderInput={({ className, id, placeholder, type }) => (
                  <input
                    className={className}
                    id={id}
                    name={id}
                    type={type}
                    placeholder={placeholder}
                    value={query}
                    autoComplete="off"
                    onChange={(e) => setQuery(e.currentTarget.value)}
                  />
                )}
              />

              <p
                className="fr-text--sm fr-hint-text tickets-traites__count"
                role="status"
                aria-live="polite"
              >
                {loading ? "…" : formatTicketsTraitesCount(rows.length, total)}
              </p>

              {loading ? (
                <p className="fr-text--sm fr-hint-text fr-mb-1w" role="status">
                  Chargement…
                </p>
              ) : null}

              {empty ? (
                <p className="fr-text--sm fr-mb-0">
                  Aucun ticket traité ne correspond à cette recherche. Modifiez les termes
                  recherchés ou revenez à la feuille de route.
                </p>
              ) : (
                <>
                  <TableShell className="tickets-traites__table">
                    <table>
                      <caption className="fr-sr-only">
                        {sort === "desc"
                          ? "Tickets traités, du plus récent au plus ancien"
                          : "Tickets traités, du plus ancien au plus récent"}
                      </caption>
                      <thead>
                        <tr>
                          <th scope="col">Titre</th>
                          <th scope="col">Nature</th>
                          <th scope="col">Type</th>
                          <th scope="col">Auteur</th>
                          <th
                            scope="col"
                            aria-sort={
                              loading
                                ? undefined
                                : sort === "desc"
                                  ? "descending"
                                  : "ascending"
                            }
                          >
                            {loading ? (
                              "Date"
                            ) : (
                              <button
                                type="button"
                                className="tickets-traites__sort"
                                onClick={() =>
                                  setSort((prev) => (prev === "desc" ? "asc" : "desc"))
                                }
                              >
                                Date{" "}
                                <span
                                  className={
                                    sort === "desc"
                                      ? "fr-icon-arrow-down-s-line"
                                      : "fr-icon-arrow-up-s-line"
                                  }
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                          </th>
                          <th scope="col">Ouvrir</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading
                          ? SKELETON_ROWS.map((row) => (
                              <tr key={row}>
                                {SKELETON_COLS.map((col) => (
                                  <td key={col}>
                                    <span
                                      className="tickets-traites__skeleton"
                                      aria-hidden="true"
                                    />
                                  </td>
                                ))}
                              </tr>
                            ))
                          : rows.map((item) => (
                              <tr key={item.id}>
                                <td>{item.title}</td>
                                <td>
                                  <Badge
                                    small
                                    as="span"
                                    className={badgeClassForKanbanNature(item.nature)}
                                  >
                                    {item.nature}
                                  </Badge>
                                </td>
                                <td>{ticketTypeLabel(item) || "—"}</td>
                                <td>{item.auteur}</td>
                                <td>{item.dateLabel || "—"}</td>
                                <td>
                                  <button
                                    type="button"
                                    className="fr-btn fr-btn--secondary fr-btn--sm tickets-traites__open"
                                    aria-label={`Ouvrir le ticket ${item.title}`}
                                    onClick={() => setTicket(item)}
                                  >
                                    Ouvrir
                                  </button>
                                </td>
                              </tr>
                            ))}
                      </tbody>
                    </table>
                  </TableShell>

                  <ul className="tickets-traites__cards" aria-label="Tickets traités">
                    {loading
                      ? SKELETON_ROWS.map((row) => (
                          <li key={row} className="tickets-traites__card" aria-hidden="true">
                            <span className="tickets-traites__skeleton" />
                          </li>
                        ))
                      : rows.map((item) => (
                          <li key={item.id} className="tickets-traites__card">
                            <p className="welcome-roadmap__title fr-mb-1w">{item.title}</p>
                            <p className="fr-text--xs fr-mb-1w fr-hint-text">
                              {[item.nature, ticketTypeLabel(item)].filter(Boolean).join(" · ")}
                            </p>
                            <p className="fr-text--xs fr-mb-1w fr-hint-text">
                              {[item.auteur, item.dateLabel].filter(Boolean).join(" · ")}
                            </p>
                            <button
                              type="button"
                              className="fr-btn fr-btn--secondary fr-btn--sm"
                              aria-label={`Ouvrir le ticket ${item.title}`}
                              onClick={() => setTicket(item)}
                            >
                              Ouvrir
                            </button>
                          </li>
                        ))}
                  </ul>
                </>
              )}
            </>
          )}
        </section>
      </div>

      <TicketDrawer
        ticket={ticket}
        onClose={() => setTicket(null)}
        onColumnChanged={() => {
          reload();
        }}
        onBodyChanged={(ticketId, body) => {
          setTicket((prev) =>
            prev && prev.id === ticketId
              ? { ...prev, resume: body.resume, message: body.message }
              : prev,
          );
          reload();
        }}
      />
    </div>
  );
}
