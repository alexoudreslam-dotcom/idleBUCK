import React from 'react';
import { useGameStore } from '../store/gameStore';
import { UNLOCK_THRESHOLDS } from '../data/gameData';

export const ProgressionGoal = () => {
    const { progressionPhase, lifetimeEarnings, totalCustomersServed } = useGameStore();

    if (progressionPhase >= 4) return null;

    let nextGoal = 100;
    let goalText = "";

    switch (progressionPhase) {
        case 0:
            nextGoal = 10;
            goalText = "LIVRER 10 COMMANDES POUR DÉBLOQUER LE SHOP";
            break;
        case 1:
            nextGoal = UNLOCK_THRESHOLDS.PHASE_2;
            goalText = "PREND UN PEU DE STOCK ET EMBAUCHE TON PREMIER CHEF";
            break;
        case 2:
            nextGoal = UNLOCK_THRESHOLDS.PHASE_3;
            goalText = "GAGNER $1000 POUR EMBAUCHER";
            break;
        case 3:
            nextGoal = UNLOCK_THRESHOLDS.PHASE_4;
            goalText = "GAGNER $3000 POUR LE MANAGEMENT";
            break;
    }

    const currentVal = progressionPhase === 0 ? totalCustomersServed : lifetimeEarnings;
    const progress = Math.min(100, (currentVal / nextGoal) * 100);

    return (
        <div style={containerStyle}>
            <div style={headerStyle}>
                <span style={labelStyle}>OBJECTIF</span>
                <span style={valueStyle}>
                    {progressionPhase === 0 ? `${totalCustomersServed} / ${nextGoal}` : `$${lifetimeEarnings} / $${nextGoal}`}
                </span>
            </div>
            <div style={trackStyle}>
                <div style={{ ...fillStyle, width: `${progress}%` }} />
            </div>
            <div style={textStyle}>{goalText}</div>
        </div>
    );
};

const containerStyle = {
    padding: '12px',
    backgroundColor: '#fff8f2',
    border: '2px dashed #ff6e0d',
    borderRadius: '12px',
    margin: '10px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
};

const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline'
};

const labelStyle = {
    fontSize: '9px',
    fontWeight: '900',
    color: '#ff6e0d'
};

const valueStyle = {
    fontSize: '12px',
    fontWeight: '900',
    color: '#333'
};

const trackStyle = {
    height: '6px',
    backgroundColor: '#eee',
    borderRadius: '3px',
    overflow: 'hidden'
};

const fillStyle = {
    height: '100%',
    backgroundColor: '#ff6e0d',
    transition: 'width 0.3s ease'
};

const textStyle = {
    fontSize: '10px',
    fontWeight: '900',
    color: '#666',
    textAlign: 'center',
    textTransform: 'uppercase'
};
