import React, { useState } from "react";
import "./App.css";

import BattleworldScene from "./components/globe/BattleworldScene";
import DomainIndex from "./components/panels/DomainIndex";
import DomainDetails from "./components/panels/DomainDetails";
import DomainModal from "./components/panels/DomainModal";
import ActivitiesModal from "./components/panels/ActivitiesModal";
import { useFindChallenge, FindChallengeBar } from "./components/panels/FindChallenge";
import { battleworldDomains } from "./data/domains";

function App() {
  const [selectedDomainId, setSelectedDomainId] = useState<number | null>(null);
  const [domainIndexOpen, setDomainIndexOpen] = useState(false);
  const [domainModalOpen, setDomainModalOpen] = useState(false);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const find = useFindChallenge();

  function startFind() {
    setActivitiesOpen(false);
    setDomainModalOpen(false);
    setSelectedDomainId(null);
    find.start();
  }

  const selectedDomain = battleworldDomains.find(
    (domain) => domain.id === selectedDomainId
  ) ?? null;

  function selectDomain(id: number) {
    // While Find the Domain is running, clicks are guesses, not selections.
    if (find.state) {
      const { result, index, order } = find.state;
      if (!result && index < order.length) {
        find.guess(id);
        setSelectedDomainId(order[index]); // reveal the correct domain in gold
      }
      return;
    }

    setSelectedDomainId(id);
    setDomainIndexOpen(false);
    setDomainModalOpen(true);
  }

  return (
    <main className="app-shell secret-wars-shell">
      <header className="topbar">
        <div className="brand">
         
          <div>
            <h1>BATTLEWORLD</h1>
           
          </div>
        </div>

        <nav className="navigation" aria-label="Main navigation">
          <button className="nav-active">The World</button>
          <button onClick={() => setDomainIndexOpen(true)}>Domain Registry</button>
          <button onClick={() => setActivitiesOpen(true)}>Activities</button>

        </nav>

    
      </header>

      <section className="workspace">
        <aside className="side-panel imperial-left-panel">
    


          <h2>The World<br />Under Doom</h2>
          <p className="muted">
            One world forged from the remains of the Multiverse. Every domain has its place.
          </p>

          <div className="stat-card">
            <span>RECOGNIZED DOMAINS</span>
            <strong>41</strong>
            <small>Territories under imperial rule</small>
          </div>



          <button className="browse-domains-btn" onClick={() => setDomainIndexOpen(true)}>
            OPEN THE DOMAIN REGISTRY ↗
          </button>

          <div className="panel-footer">

THIS IS UNOFICIAL FAN CONTENT. NOT AFFILIATED WITH MARVEL OR ANY COPYRIGHT HOLDERS.
          </div>
        </aside>

        <section className="planet-stage">
          <div className="stage-top">
            <span>THE PATCHWORK PLANET</span>
          
          </div>

          {find.state && (
            <FindChallengeBar
              state={find.state}
              onHint={find.toggleHint}
              onNext={() => {
                setSelectedDomainId(null);
                find.next();
              }}
              onRestart={() => {
                setSelectedDomainId(null);
                find.start();
              }}
              onStop={() => {
                setSelectedDomainId(null);
                find.stop();
              }}
            />
          )}

          <div className="planet-placeholder">
            <BattleworldScene
              selectedDomainId={selectedDomainId}
              onDomainSelect={selectDomain}
              hideLabels={find.hideLabels}
            />
            <div className="planet-label">
              <span className="status-dot" />
              DRAG TO SURVEY · SELECT A DOMAIN TO INSPECT
            </div>
          </div>

          <div className="stage-bottom">
            <div>
              <span className="muted">IMPERIAL MAP</span>
              <strong>41 DOMAINS</strong>
            </div>
            <div>
              <span className="muted">CURRENT DOSSIER</span>
              <strong>{selectedDomain ? selectedDomain.name.toUpperCase() : "NONE SELECTED"}</strong>
            </div>
            <div>
              <span className="muted">PLANETARY ENGINE</span>
              <strong>OPERATIONAL</strong>
            </div>
          </div>
        </section>

        <aside className="details-panel imperial-right-panel">
        
          <DomainDetails
            domain={selectedDomain}
            onClose={() => {
              setSelectedDomainId(null);
              setDomainModalOpen(false);
            }}
          />
        </aside>
      </section>

      <DomainIndex
        open={domainIndexOpen}
        selectedId={selectedDomainId}
        onSelect={selectDomain}
        onClose={() => setDomainIndexOpen(false)}
      />

      <ActivitiesModal
        open={activitiesOpen}
        onClose={() => setActivitiesOpen(false)}
        onStartFind={startFind}
      />

      <DomainModal
        domain={selectedDomain}
        open={domainModalOpen}
        onClose={() => setDomainModalOpen(false)}
      />

      <footer className="bottom-bar">
        <span>MARVEL SECRET WARS / 2015</span>
        <span>THE WORLD IS DOOM'S</span>
        <span>UNOFFICIAL FAN PROJECT</span>
      </footer>
    </main>
  );
}

export default App;
