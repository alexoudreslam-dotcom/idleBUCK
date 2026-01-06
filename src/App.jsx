import React from 'react';
import { useGameLoop } from './hooks/useGameLoop';
import { Header } from './components/Header';
import { ProgressionBar } from './components/ProgressionBar';
import { KitchenView } from './components/KitchenView';
import { TicketRail } from './components/TicketRail';
import { ControlPanel } from './components/ControlPanel';

import { DiningView } from './components/DiningView';
import { useGameStore } from './store/gameStore';
import { OnboardingPopup } from './components/OnboardingPopup';

function App() {
  useGameLoop();
  const hasSeenWelcome = useGameStore(state => state.hasSeenWelcome);
  const hasSeenShopUnlock = useGameStore(state => state.hasSeenShopUnlock);
  const progressionPhase = useGameStore(state => state.progressionPhase);
  const markOnboardingSeen = useGameStore(state => state.markOnboardingSeen);

  return (
    <div style={appContainer}>
      {/* Onboarding Popups */}
      {!hasSeenWelcome && (
        <OnboardingPopup
          title="BIENVENUE !"
          message="Salut ! Tu viens de mettre ton menu en ligne sur une plateforme de livraison. Tu as déjà des commandes."
          buttonText="C'EST PARTI !"
          onConfirm={() => markOnboardingSeen('hasSeenWelcome')}
        />
      )}

      {hasSeenWelcome && progressionPhase >= 1 && !hasSeenShopUnlock && (
        <OnboardingPopup
          title="BRAVO !"
          message="Avec tes livraisons, tu as assez d'argent pour acheter ton premier resto BUCK !"
          buttonText="ACHETER !"
          onConfirm={() => markOnboardingSeen('hasSeenShopUnlock')}
        />
      )}
      {progressionPhase > 0 && <Header />}

      {/* Swipeable Kitchen/Dining Container with Staff */}
      <div style={{ ...swipeContainer, overflow: progressionPhase === 0 ? 'hidden' : 'auto' }}>
        <div style={swipeWrapper}>
          {/* Kitchen with Staff */}
          <div style={snapPanel}>
            <KitchenView />
          </div>
          {/* Dining */}
          <div style={snapPanel}>
            <DiningView />
          </div>
        </div>
      </div>

      {/* Tickets always visible */}
      <TicketRail />

      <ControlPanel />
    </div>
  );
}

const appContainer = {
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
  width: '100%',
  maxWidth: '480px',
  margin: '0 auto',
  backgroundColor: '#000',
  overflow: 'hidden',
};

const swipeContainer = {
  position: 'relative',
  width: '100%',
  aspectRatio: '1/1',
  overflow: 'auto',
  scrollSnapType: 'x mandatory',
  WebkitOverflowScrolling: 'touch',
  scrollbarWidth: 'none',
  msOverflowStyle: 'none',
};

const swipeWrapper = {
  display: 'flex',
  width: '200%',
  height: '100%',
};

const snapPanel = {
  flex: '0 0 50%',
  width: '50%',
  scrollSnapAlign: 'start',
  scrollSnapStop: 'always',
  position: 'relative',
};

const panelImage = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
};

export default App;
