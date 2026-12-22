import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@codegouvfr/react-dsfr/Badge";
import { KanbanCard } from "../components/welcome/KanbanCard";
import { TicketDrawer } from "../components/welcome/TicketDrawer";
import { useKanbanList } from "../hooks/useKanbanList";
import { subscribeKanbanReload } from "../utils/feedbackOpen";
import type { KanbanTicket } from "../utils/kanbanTickets";

/**
 * Feuille de route (spec v6) — page d'accueil directe du widget.
 * 3 colonnes dans l'ordre DOM et visuel : À traiter · Feedback · En cours.
 * « Livré » vit sur la page dédiée /tickets-traites. Ouverte à tous (hors `Page_*`).
 */
export function FeuilleDeRoutePage() {
  const { roadmapGroups, status, reload } = useKanbanList();
  const [ticket, setTicket] = useState<KanbanTicket | null>(null);

  useEffect(() => subscribeKanbanReload(reload), [reload]);

  const loading = status === "loading";
  const hasError = status === "error";

  return (
    <div className="welcome-page">
      <div className="welcome-page__panel welcome-page__panel--wide">
        <section
          className="welcome-roadmap"
          aria-labelledby="feuille-de-route-title"
          id="feuille-de-route"
        >
          <div className="page-tete">
            <div>
              <h1 id="feuille-de-route-title" className="fr-h3 fr-mb-1v">
                Feuille de route
              </h1>
              <p className="fr-text--sm fr-hint-text fr-mb-0">
                Les demandes reçues et ce sur quoi l’équipe travaille. Ouvrez une carte
                pour lire la conversation.
              </p>
            </div>
            <Link className="fr-btn" to="/tickets-traites">
              Voir les tickets traités
            </Link>
          </div>

          <div id="message">
            {hasError ? (
              <>
                <div
                  className="fr-alert fr-alert--error fr-alert--sm fr-mb-2w"
                  role="alert"
                >
                  <p>
                    Impossible de charger les tickets. Vérifiez votre connexion, puis
                    réessayez.
                  </p>
                </div>
                <button
                  type="button"
                  className="fr-btn fr-btn--secondary"
                  onClick={reload}
                >
                  Réessayer
                </button>
              </>
            ) : null}
          </div>

          {!hasError ? (
            <>
              {/* Une seule région live pour les 3 colonnes (évite une annonce triple). */}
              {loading ? (
                <p className="fr-sr-only" role="status">
                  Chargement de la feuille de route…
                </p>
              ) : null}
              <div id="colonnes" className="fr-grid-row fr-grid-row--gutters">
                {roadmapGroups.map((group) => {
                  const countLabel = `${group.column.label} : ${
                    loading ? "chargement" : group.items.length
                  }`;
                  return (
                    <section
                      key={group.column.id}
                      className="fr-col-12 fr-col-md-4"
                      aria-labelledby={`col-${group.column.id}`}
                    >
                      <div className="welcome-kanban__column-head">
                        <h2
                          id={`col-${group.column.id}`}
                          className="fr-h6 welcome-kanban__column-title"
                        >
                          {group.column.label}
                        </h2>
                        <Badge small as="span" aria-label={countLabel}>
                          {loading ? "…" : group.items.length}
                        </Badge>
                      </div>
                      {loading ? (
                        <p className="fr-text--sm fr-hint-text fr-mb-0">
                          Chargement…
                        </p>
                      ) : group.items.length > 0 ? (
                        <ul className="welcome-kanban__list fr-mb-0">
                          {group.items.map((item) => (
                            <KanbanCard key={item.id} item={item} onOpen={setTicket} />
                          ))}
                        </ul>
                      ) : (
                        <p className="fr-text--sm fr-hint-text fr-mb-0">
                          Aucun ticket dans cette colonne.
                        </p>
                      )}
                    </section>
                  );
                })}
              </div>
            </>
          ) : null}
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
