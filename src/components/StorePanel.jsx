import { useGameStore } from '../store/gameStore';
import { UPGRADES } from '../data/gameData';

export function StorePanel({ orangeTheme }) {
    const cash = useGameStore(state => state.cash);
    const upgrades = useGameStore(state => state.upgrades) || {};
    const cooldowns = useGameStore(state => state.cooldowns) || {};
    const buyUpgrade = useGameStore(state => state.buyUpgrade);
    const lifetimeEarnings = useGameStore(state => state.lifetimeEarnings);
    const progressionPhase = useGameStore(state => state.progressionPhase);

    // Prepare Unified List
    const allItems = UPGRADES.map(item => {
        const level = upgrades[item.id] || 0;
        const threshold = item.unlockThreshold || 1;
        const isLocked = lifetimeEarnings < threshold;
        const progress = isLocked ? (lifetimeEarnings / threshold) * 100 : 100;

        // Handle repeatable items (stock) vs upgrades
        const cost = item.repeatable
            ? item.price
            : Math.floor(item.price * Math.pow(item.costMultiplier || 1.5, level));
        const canAfford = cash >= cost;

        return {
            ...item,
            type: 'upgrade',
            currentCost: cost,
            canAfford,
            level,
            isDisabled: !canAfford || isLocked,
            isLocked,
            progress,
            onBuy: () => !isLocked && canAfford && buyUpgrade(item.id),
            statusText: isLocked ? 'WAIT' : (canAfford ? (item.repeatable ? 'BUY' : 'LVL UP') : `L.${level}`)
        };
    })
        .filter(item => {
            // In Phase 1, only show small stock and first chef
            if (progressionPhase === 1) {
                return item.id === 'buy_stock_small' || item.id === 'chef_jamil';
            }
            return true;
        })
        .sort((a, b) => a.currentCost - b.currentCost);

    return (
        <div className={`store-panel ${orangeTheme ? 'orange-theme' : ''}`}>
            <div className="store-list">
                {allItems.map((item, idx) => {
                    const isAffordable = item.canAfford && !item.isLocked;
                    return (
                        <button
                            key={`${item.type}-${item.id}`}
                            className={`store-card ${item.isDisabled ? 'disabled' : ''} ${item.isLocked ? 'locked' : ''} ${isAffordable ? 'affordable' : ''}`}
                            onClick={item.onBuy}
                            disabled={item.isDisabled}
                        >
                            <div className="card-icon">{item.icon}</div>

                            <div className="card-info">
                                <div className="card-header">
                                    <span className="card-title">{item.name || item.label}</span>
                                    {!item.isLocked && <span className="card-cost">${item.currentCost}</span>}
                                </div>

                                {item.isLocked ? (
                                    <div className="unlock-progress-container">
                                        <div className="unlock-progress-bar" style={{ width: `${item.progress}%` }} />
                                        <span className="unlock-progress-text">{Math.floor(item.progress)}%</span>
                                    </div>
                                ) : (
                                    <div className="card-status">{item.statusText}</div>
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>

            <style>{`
                .store-panel {
                    flex: 1;
                    overflow: hidden;
                    padding: 2px;
                }
                .store-list {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 4px;
                }
                .store-card {
                    display: flex;
                    align-items: center;
                    background: rgba(0,0,0,0.2);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 6px;
                    padding: 4px 8px;
                    gap: 6px;
                    text-align: left;
                    transition: all 0.1s ease;
                    cursor: pointer;
                    position: relative;
                    min-height: 32px;
                }
                
                .orange-theme .store-card {
                    background: rgba(255,255,255,0.1);
                    border-color: rgba(255,255,255,0.2);
                }
                .orange-theme .card-title { color: #fff; }
                .orange-theme .card-cost { color: #fff; font-weight: 900; }
                .orange-theme .store-card.locked { opacity: 0.5; border-style: dashed; }

                .store-card:active:not(:disabled) { transform: scale(0.96); }
                .store-card.affordable {
                    background: rgba(255,255,255,0.3);
                    border-color: #fff;
                    box-shadow: 0 0 10px rgba(255,255,255,0.2);
                }

                .card-icon { font-size: 14px; width: 16px; text-align: center; }
                .card-info { flex: 1; overflow: hidden; }
                .card-header { display: flex; justify-content: space-between; align-items: center; }
                .card-title {
                    font-weight: 800; font-size: 8px;
                    text-transform: uppercase; letter-spacing: 0.2px;
                    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
                }
                .card-cost { font-weight: 900; font-size: 8px; }
                .card-status { font-size: 7px; color: #fff; font-weight: bold; text-transform: uppercase; opacity: 0.7; }

                .unlock-progress-container {
                    width: 100%; height: 3px; background: rgba(0,0,0,0.2);
                    border-radius: 2px; margin-top: 2px; overflow: hidden; position: relative;
                }
                .unlock-progress-bar {
                    height: 100%; background: #fff; transition: width 0.3s ease;
                }
                .unlock-progress-text {
                    position: absolute; right: 0; top: -7px; font-size: 6px;
                    color: #fff; font-weight: 900;
                }
            `}</style>
        </div>
    );
}

export default StorePanel;

