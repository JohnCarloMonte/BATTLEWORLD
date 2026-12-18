import React, { useEffect } from "react";
import type { BattleworldDomain } from "../../data/domains";

interface DomainModalProps {
  domain: BattleworldDomain | null;
  open: boolean;
  onClose: () => void;
}

export default function DomainModal({ domain, open, onClose }: DomainModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !domain) return null;

  const inhabitants = Array.isArray(domain.inhabitants) ? domain.inhabitants : [];
  const subdomains = Array.isArray(domain.subdomains) ? domain.subdomains : [];

  return (
    <div
      className="domain-modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="domain-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="domain-modal-title"
      >
        <header className="domain-modal-header">
          <div>
            <span className="domain-modal-kicker">
              DOMAIN {String(domain.id).padStart(2, "0")} / BATTLEWORLD DATABASE
            </span>
            <h2 id="domain-modal-title">{domain.name}</h2>
            <p>ORIGIN: {domain.origin || "Not documented"}</p>
          </div>
          <button className="domain-close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        <div className="domain-modal-body">
          <div className="domain-modal-column">
            <div className="domain-modal-block">
              <h4>WORLD OVERVIEW</h4>
              <p>{domain.overview || "Information not yet documented."}</p>
            </div>

            <div className="domain-modal-block">
              <h4>WHAT IS HAPPENING HERE?</h4>
              <p>{domain.events || "Story information is not yet available."}</p>
            </div>

            {domain.canonNote && (
              <div className="domain-modal-note">
                <strong>CANON NOTE</strong>
                <p>{domain.canonNote}</p>
              </div>
            )}
          </div>

          <div className="domain-modal-column">
            <div className="domain-modal-block">
              <h4>RULER / GOVERNMENT</h4>
              <p>{domain.ruler || "No confirmed ruler documented."}</p>
            </div>

            <div className="domain-modal-block">
              <h4>KNOWN INHABITANTS</h4>
              {inhabitants.length > 0 ? (
                <ul>
                  {inhabitants.map((person, i) => (
                    <li key={`${person}-${i}`}>{person}</li>
                  ))}
                </ul>
              ) : (
                <p>Inhabitants have not yet been documented.</p>
              )}
            </div>

            {subdomains.length > 0 && (
              <div className="domain-modal-block">
                <h4>SUBREGIONS / SPECIAL LOCATIONS</h4>
                <ul>
                  {subdomains.map((place, i) => (
                    <li key={`${place}-${i}`}>{place}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="domain-modal-source">
              <span>RELATED MARVEL STORYLINE</span>
              <strong>{domain.origin || "Not documented"}</strong>
            </div>
          </div>
        </div>

        <footer className="domain-modal-footer">
          MARVEL SECRET WARS / 2015 · UNOFFICIAL FAN ENCYCLOPEDIA
        </footer>
      </section>
    </div>
  );
}