import React from 'react';
import { useGameStore } from '../store/gameStore';
import { KITCHEN_LEVELS, DINING_LEVELS } from '../data/gameData';

export const ProgressionBar = () => {
    const { cash, kitchenLevel, diningLevel } = useGameStore();

    const getProgress = (currentLevel, levels) => {
        const nextLevel = levels.find(l => l.level === (currentLevel || 1) + 1);
        if (!nextLevel) return 100;

        const targetPrice = nextLevel.price;
        const pct = Math.min(100, (cash / targetPrice) * 100);
        return pct;
    };

    const kitchenPct = getProgress(kitchenLevel, KITCHEN_LEVELS);
    const diningPct = getProgress(diningLevel, DINING_LEVELS);

    const containerStyle = {
        padding: '5px 20px',
        backgroundColor: '#fff',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        borderBottom: '1px solid #eee'
    };

    const barRow = {
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
    };

    const label = {
        fontSize: '9px',
        fontWeight: '900',
        color: '#999',
        width: '50px'
    };

    const track = {
        flex: 1,
        height: '6px',
        backgroundColor: '#f0f0f0',
        borderRadius: '3px',
        overflow: 'hidden'
    };

    const fill = (pct, color) => ({
        width: `${pct}%`,
        height: '100%',
        backgroundColor: color,
        transition: 'width 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
    });

    return (
        <div style={containerStyle}>
            {kitchenPct < 100 && (
                <div style={barRow}>
                    <span style={label}>CUISINE</span>
                    <div style={track}>
                        <div style={fill(kitchenPct, '#ff6e0d')} />
                    </div>
                    <span style={{ fontSize: '9px', color: '#ff6e0d', fontWeight: '900' }}>{Math.floor(kitchenPct)}%</span>
                </div>
            )}
            {diningPct < 100 && (
                <div style={barRow}>
                    <span style={label}>SALLE</span>
                    <div style={track}>
                        <div style={fill(diningPct, '#4caf50')} />
                    </div>
                    <span style={{ fontSize: '9px', color: '#4caf50', fontWeight: '900' }}>{Math.floor(diningPct)}%</span>
                </div>
            )}
        </div>
    );
};
