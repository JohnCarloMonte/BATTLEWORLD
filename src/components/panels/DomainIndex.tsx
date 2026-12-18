
import React, { useMemo, useState } from "react";
import { battleworldDomains } from "../../data/domains";

interface DomainIndexProps {
  open: boolean;
  selectedId: number | null;
  onSelect: (id: number) => void;
  onClose: () => void;
}

export default function DomainIndex({
  open,
  selectedId,
  onSelect,
  onClose,
}: DomainIndexProps) {
  const [query, setQuery] = useState("");

  const filteredDomains = useMemo(() => {
    const search = query.trim().toLowerCase();

    return battleworldDomains.filter((domain) => {
      return (
        domain.name.toLowerCase().includes(search) ||
        domain.origin.toLowerCase().includes(search) ||
        domain.ruler.toLowerCase().includes(search) ||
        String(domain.id).includes(search)
      );
    });
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="domain-index-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="domain-index-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="domain-index-title"
      >
        <header className="domain-index-header">
          <div>
            <span className="domain-index-kicker">
              BATTLEWORLD DATABASE / 001
            </span>

            <h2 id="domain-index-title">
              DOMAIN INDEX
            </h2>

            <p>
              Explore all 41 numbered territories.
            </p>
          </div>

          <button
            className="domain-close-btn"
            onClick={onClose}
            aria-label="Close domain index"
          >
            ×
          </button>
        </header>

        <div className="domain-search-wrap">
          <span>⌕</span>

          <input
            type="search"
            placeholder="Search domains, rulers, or comic origins..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <span className="domain-count">
            {filteredDomains.length} / 41
          </span>
        </div>

        <div className="domain-grid">
          {filteredDomains.map((domain) => (
            <button
              key={domain.id}
              className={`domain-card ${
                selectedId === domain.id ? "selected" : ""
              }`}
              onClick={() => onSelect(domain.id)}
            >
              <span className="domain-number">
                {String(domain.id).padStart(2, "0")}
              </span>

              <span className="domain-card-content">
                <strong>{domain.name}</strong>
                <small>{domain.origin}</small>
                <small className="domain-card-ruler">
                  {domain.ruler}
                </small>
              </span>

              <span className="domain-arrow">↗</span>
            </button>
          ))}
        </div>

        {filteredDomains.length === 0 && (
          <div className="domain-no-results">
            NO MATCHING TERRITORIES FOUND
          </div>
        )}

        <footer className="domain-index-footer">
          MARVEL SECRET WARS / 2015 · UNOFFICIAL FAN ENCYCLOPEDIA
        </footer>
      </section>
    </div>
  );
}
