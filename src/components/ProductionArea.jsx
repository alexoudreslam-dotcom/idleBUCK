import { useGameStore } from '../store/gameStore';

export function ProductionArea() {
    const { clickFry, chicken, buyChicken, filterOil, restTeam } = useGameStore();

    return (
        <section className="production-area">

            <div className="fryer-container">
                <button
                    className="fry-button"
                    onClick={clickFry}
                    disabled={chicken < 1}
                >
                    <span className="emoji">🍗</span>
                    <span className="label">FRY!</span>
                </button>
            </div>

            <div className="controls-grid">
                <button className="control-btn" onClick={buyChicken}>
                    <span>📦</span> Buy Stock ($50)
                </button>
                <button className="control-btn" onClick={filterOil}>
                    <span>🧽</span> Filter Oil
                </button>
                <button className="control-btn" onClick={restTeam}>
                    <span>☕</span> Break
                </button>
            </div>

        </section>
    );
}
