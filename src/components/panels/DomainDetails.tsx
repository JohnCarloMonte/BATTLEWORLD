
import React from "react";
import type { BattleworldDomain } from "../../data/domains";

interface DomainDetailsProps {
  domain: BattleworldDomain | null;
  onClose: () => void;
}

export default function DomainDetails({
  domain,
  onClose,
}: DomainDetailsProps) {
  if (!domain) {
    return (
      <div className="empty-state">
        <div className="empty-icon">⌖</div>
        <h3>No Domain Selected</h3>
        <p>
          Select one of Battleworld's territories
          to explore its history, inhabitants,
          rulers and events.
        </p>
        <div className="detail-hint">
          AWAITING DOMAIN SELECTION
        </div>
      </div>
    );
  }

  // Safely handle incomplete domain records.
  const inhabitants = Array.isArray(domain.inhabitants)
    ? domain.inhabitants
    : [];

  const subdomains = Array.isArray(domain.subdomains)
    ? domain.subdomains
    : [];

  return (
    <div className="domain-details">
      <div className="domain-detail-top">
        <span className="domain-detail-kicker">
          DOMAIN INTELLIGENCE / #{domain.id}
        </span>

        <button
          className="domain-detail-close"
          onClick={onClose}
          aria-label="Clear selected domain"
        >
          ×
        </button>
      </div>

      <div className="domain-detail-scroll">
        <div className="domain-id-stamp">
          DOMAIN {String(domain.id).padStart(2, "0")}
        </div>

        <h2 className="domain-detail-title">
          {domain.name}
        </h2>

        <p className="domain-detail-origin">
          ORIGIN: {domain.origin || "Not documented"}
        </p>

        <div className="domain-detail-section">
          <h4>WORLD OVERVIEW</h4>
          <p>
            {domain.overview || "Information not yet documented."}
          </p>
        </div>

        <div className="domain-detail-section">
          <h4>RULER / GOVERNMENT</h4>
          <p>
            {domain.ruler || "No confirmed ruler documented."}
          </p>
        </div>

        <div className="domain-detail-section">
          <h4>KNOWN INHABITANTS</h4>

          {inhabitants.length > 0 ? (
            <ul>
              {inhabitants.map((person, index) => (
                <li key={`${person}-${index}`}>
                  {person}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              Inhabitants have not yet been documented.
            </p>
          )}
        </div>

        <div className="domain-detail-section">
          <h4>WHAT IS HAPPENING HERE?</h4>
          <p>
            {domain.events || "Story information is not yet available."}
          </p>
        </div>

        {subdomains.length > 0 && (
          <div className="domain-detail-section">
            <h4>SUBREGIONS / SPECIAL LOCATIONS</h4>
            <ul>
              {subdomains.map((place, index) => (
                <li key={`${place}-${index}`}>
                  {place}
                </li>
              ))}
            </ul>
          </div>
        )}

        {domain.canonNote && (
          <div className="domain-detail-note">
            <strong>CANON NOTE</strong>
            <p>{domain.canonNote}</p>
          </div>
        )}

        <div className="domain-detail-source">
          <span>RELATED MARVEL STORYLINE</span>
          <strong>
            {domain.origin || "Not documented"}
          </strong>
        </div>
      </div>

      <div className="domain-detail-footer">
        BATTLEWORLD DATABASE · DOMAIN {domain.id}
      </div>
    </div>
  );
}
