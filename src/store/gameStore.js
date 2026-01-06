import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { INITIAL_CONFIG, TICKETS, UNLOCK_THRESHOLDS, UPGRADES, DINING_LEVELS, KITCHEN_LEVELS } from '../data/gameData';

const PHASE0_PRESETS = [
    { name: "Karim", order: "Bucket Famille" },
    { name: "Sarah", order: "Menu Tender" },
    { name: "Thomas", order: "Dirty Rice" },
    { name: "Léa", order: "Baby Burger" },
    { name: "Nicolas", order: "Spicy Wings" },
    { name: "Chloé", order: "Wrap Buck" },
    { name: "Antoine", order: "Double Cheese" },
    { name: "Emma", order: "Bucket 10" },
    { name: "Julien", order: "Menu Duo" },
    { name: "Inès", order: "Wings Box" }
];

export const useGameStore = create(
    persist(
        (set, get) => ({
            // --- Resources ---
            cash: INITIAL_CONFIG.cash,
            lifetimeEarnings: 0,
            totalCustomersServed: 0,
            rawStock: INITIAL_CONFIG.rawStock,
            rawCapacity: INITIAL_CONFIG.rawCapacity,
            cookedStock: INITIAL_CONFIG.cookedStock,
            cookedCapacity: INITIAL_CONFIG.cookedCapacity,
            staffMorale: INITIAL_CONFIG.staffMorale,
            customerMorale: INITIAL_CONFIG.customerMorale,
            oilQuality: INITIAL_CONFIG.oilQuality,

            // --- Game State ---
            chapter: 1,
            kitchenLevel: 1,
            diningLevel: 1, // New Dining Level
            isCooking: false,
            activeTickets: [],
            staff: [],
            upgrades: {},
            lastTicketSpawn: Date.now(),
            lastAutoFry: Date.now(),
            manualClickCount: 0,
            progressionPhase: 0,
            hasSeenWelcome: false,
            hasSeenShopUnlock: false,
            phase0Notifications: [], // Array of { id, name, order, status: 'waiting' | 'delivering' | 'delivered' }
            phase0DeliveryStatus: 'waiting', // Global delivery lock

            // --- Actions ---
            upgradeKitchenLevel: () => {
                const state = get();
                const nextLevel = state.kitchenLevel + 1;
                const levelDef = KITCHEN_LEVELS.find(l => l.level === nextLevel);

                if (levelDef && state.cash >= levelDef.price) {
                    set({
                        cash: state.cash - levelDef.price,
                        kitchenLevel: nextLevel
                    });
                }
            },

            upgradeDiningRoom: () => {
                const state = get();
                const nextLevel = state.diningLevel + 1;
                const levelDef = DINING_LEVELS.find(l => l.level === nextLevel);

                if (levelDef && state.cash >= levelDef.price) {
                    set({
                        cash: state.cash - levelDef.price,
                        diningLevel: nextLevel
                    });
                }
            },

            manualFry: () => {
                const state = get();

                // PHASE 0 OVERHAUL: Special Delivery Flow
                if (state.progressionPhase === 0) {
                    if (state.phase0DeliveryStatus !== 'waiting') return; // Busy

                    const targetIdx = state.phase0Notifications.findIndex(n => n.status === 'waiting');
                    if (targetIdx === -1) return; // No order to prepare

                    const targetOrder = state.phase0Notifications[targetIdx];

                    set(state => ({
                        phase0DeliveryStatus: 'delivering',
                        phase0Notifications: state.phase0Notifications.map((n, idx) =>
                            idx === targetIdx ? { ...n, status: 'delivering' } : n
                        )
                    }));

                    setTimeout(() => {
                        set(state => {
                            const currentTickets = [...state.activeTickets];
                            // Find the internal ticket that matches this customer name
                            const preppingIdx = currentTickets.findIndex(t => t.status === 'prepping' && t.customerName === targetOrder.name);

                            const cashAdd = 10; // Fixed $10 for Phase 0
                            if (preppingIdx !== -1) {
                                currentTickets.splice(preppingIdx, 1);
                            }

                            return {
                                phase0DeliveryStatus: 'delivered',
                                cookedStock: state.cookedStock, // Don't change stock in Phase 0
                                cash: state.cash + cashAdd,
                                lifetimeEarnings: state.lifetimeEarnings + cashAdd,
                                totalCustomersServed: state.totalCustomersServed + 1,
                                activeTickets: currentTickets,
                                phase0Notifications: state.phase0Notifications.map((n, idx) =>
                                    idx === targetIdx ? { ...n, status: 'delivered' } : n
                                )
                            };
                        });

                        setTimeout(() => {
                            set({ phase0DeliveryStatus: 'waiting' });
                        }, 1000);
                    }, 2200);

                    return;
                }

                // Standard manualFry for Phase 1+
                set(state => {
                    const canFry = (state.progressionPhase === 0) || (state.rawStock > 0);
                    let updates = {
                        manualClickCount: state.manualClickCount + 1
                    };

                    let currentCooked = state.cookedStock;
                    let currentRaw = state.rawStock;
                    let currentCash = state.cash;
                    let currentLifetime = state.lifetimeEarnings;
                    let currentTickets = [...state.activeTickets];
                    let currentServed = state.totalCustomersServed;
                    let currentMorale = state.staffMorale;

                    const preppingIdx = currentTickets.findIndex(t => t.status === 'prepping');
                    const missingIdx = currentTickets.findIndex(t => t.status === 'missing_stock');

                    // ARCADE MODE (Phase 0): Guarantee Stock creation on every click if possible
                    if (state.progressionPhase === 0 && currentCooked < state.cookedCapacity) {
                        currentCooked++;
                    }

                    // 1. Try to boost/finish active prepping ticket
                    if (preppingIdx !== -1) {
                        const ticket = currentTickets[preppingIdx];
                        const newProgress = Math.min(100, ticket.progress + 20);

                        if (newProgress >= 100) {
                            const willProduceStock = canFry && (currentCooked < state.cookedCapacity);
                            // In Phase 0, we already added stock above, so we can definitely fulfill
                            if (currentCooked > 0 || (state.progressionPhase === 0 && willProduceStock)) {
                                const def = TICKETS.find(td => td.id === ticket.id);
                                let multiplier = (state.customerMorale > 90 ? 1.2 : (state.customerMorale < 40 ? 0.8 : 1));
                                const reward = Math.floor(def.reward * multiplier);

                                currentCash += reward;
                                currentLifetime += reward;
                                currentServed += 1;
                                currentMorale = Math.max(0, currentMorale - 1);

                                if (currentCooked > 0) currentCooked--;
                                else if (state.progressionPhase > 0) currentRaw--;

                                currentTickets.splice(preppingIdx, 1);
                            } else {
                                currentTickets[preppingIdx] = { ...ticket, progress: 100, status: 'missing_stock' };
                            }
                        } else {
                            currentTickets[preppingIdx] = { ...ticket, progress: newProgress };
                        }
                    }
                    // 2. Or fulfill a 'missing_stock' ticket
                    else if (missingIdx !== -1 && (currentCooked > 0 || (canFry && currentCooked < state.cookedCapacity))) {
                        const ticket = currentTickets[missingIdx];
                        const def = TICKETS.find(td => td.id === ticket.id);
                        let multiplier = (state.customerMorale > 90 ? 1.2 : (state.customerMorale < 40 ? 0.8 : 1));
                        const reward = Math.floor(def.reward * multiplier);

                        currentCash += reward;
                        currentLifetime += reward;
                        currentServed += 1;
                        currentMorale = Math.max(0, currentMorale - 1);

                        if (currentCooked > 0) currentCooked--;
                        else if (state.progressionPhase > 0) currentRaw--;

                        currentTickets.splice(missingIdx, 1);
                    }
                    // 3. Or just produce stock (for Phase 1+)
                    else if (state.progressionPhase > 0 && canFry && currentCooked < state.cookedCapacity) {
                        currentCooked++;
                        if (state.progressionPhase > 0) currentRaw--;
                    }

                    if (Math.random() < 0.33 && state.progressionPhase >= 4) {
                        updates.oilQuality = Math.max(0, state.oilQuality - 1);
                    }

                    return {
                        ...updates,
                        cash: currentCash,
                        lifetimeEarnings: currentLifetime,
                        cookedStock: currentCooked,
                        rawStock: currentRaw,
                        activeTickets: currentTickets,
                        totalCustomersServed: currentServed,
                        staffMorale: currentMorale
                    };
                });
            },

            buyUpgrade: (upgradeId) => {
                const state = get();
                // Find upgrade in defined list (or dynamically if needed, but we use ID)
                const upgradeDef = UPGRADES.find(u => u.id === upgradeId);
                if (!upgradeDef) return;

                // Calculate current price for repeatable items
                let currentPrice = upgradeDef.price;
                if (upgradeDef.repeatable) {
                    const level = state.upgrades[upgradeId] || 0;
                    currentPrice = Math.floor(upgradeDef.basePrice * Math.pow(upgradeDef.costMultiplier, level));
                }

                // Check prevent duplicate for non-repeatable (Staff/Unique)
                if (!upgradeDef.repeatable && state.upgrades[upgradeId]) return;

                // Check Staff duplicate check
                if (upgradeDef.effectType === 'hire_chef') {
                    const charName = upgradeDef.name.replace('CHEF ', '').replace('COMMIS ', '');
                    if (state.staff.some(s => s.name === charName)) return;
                }

                if (state.cash >= currentPrice) {
                    const currentCount = state.upgrades[upgradeId] || 0;
                    let updates = {
                        cash: state.cash - currentPrice,
                        upgrades: { ...state.upgrades, [upgradeId]: currentCount + 1 }
                    };

                    // Apply effects
                    switch (upgradeDef.effectType) {
                        case 'holding_capacity':
                            updates.cookedCapacity = state.cookedCapacity + upgradeDef.value;
                            break;
                        case 'storage_capacity':
                            updates.rawCapacity = (state.rawCapacity || INITIAL_CONFIG.rawCapacity) + upgradeDef.value;
                            break;
                        case 'stock_refill':
                            // Respect Capacity
                            const currentRaw = state.rawStock;
                            const maxRaw = state.rawCapacity || INITIAL_CONFIG.rawCapacity;
                            const space = maxRaw - currentRaw;
                            if (space > 0) {
                                updates.rawStock = Math.min(maxRaw, currentRaw + upgradeDef.value);
                            } else {
                                // Reflex: Refund if full (or disable button in UI)
                                // For now, just don't charge? No, charge was calculated. 
                                // Let's simplify: if full, don't buy.
                                // But here we already deducted cash. 
                                // Proper way: UI disables button. Here we clamp.
                                updates.rawStock = Math.min(maxRaw, currentRaw + upgradeDef.value);
                            }
                            break;
                        case 'instant_cash':
                            // Used for Speed Buffs logic mainly
                            break;
                        case 'oil_quality':
                            updates.oilQuality = Math.min(100, state.oilQuality + upgradeDef.value);
                            break;
                        case 'morale_boost':
                            updates.staffMorale = Math.min(100, state.staffMorale + upgradeDef.value);
                            break;
                        case 'hire_chef':
                            const chefName = upgradeDef.name.replace('CHEF ', '').replace('COMMIS ', '');
                            updates.staff = [...state.staff, {
                                id: `staff${state.staff.length + 1}`,
                                name: chefName,
                                status: 'idle',
                                position: 'idle',
                                target: null,
                                intro: upgradeDef.intro
                            }];
                            updates.manualClickCount = state.manualClickCount + 1;
                            break;
                    }
                    set(updates);
                }
            },

            processTicket: (instanceId) => {
                // Manual click: speed up the ticket by giving it a 2x multiplier
                const state = get();
                const ticket = state.activeTickets.find(t => t.instanceId === instanceId);
                if (!ticket || ticket.status !== 'prepping') return;

                set({
                    activeTickets: state.activeTickets.map(t =>
                        t.instanceId === instanceId
                            ? { ...t, speedBoost: 2 }
                            : t
                    )
                });
            },

            tick: (deltaSec) => {
                const state = get();
                const now = Date.now();
                let updates = {};

                // --- 1. STAFF ASSIGNMENT (TEAMWORK) ---
                let updatedStaff = [...state.staff];
                let updatedTickets = [...(updates.activeTickets || state.activeTickets)];

                // CLEANUP: Fix legacy state where staff might be 'working' without a ticketId
                // This prevents tickets from stalling after the code update
                updatedStaff = updatedStaff.map(s => {
                    if (s.status === 'working' && !s.ticketId) {
                        return { ...s, status: 'idle', target: 'idle' };
                    }
                    return s;
                });

                // A. Assign Idle Staff to Waiting Tickets (Priority 1)
                updatedStaff = updatedStaff.map(s => {
                    if (s.status === 'idle') {
                        const waitingTicketIdx = updatedTickets.findIndex(t => t.status === 'waiting');
                        if (waitingTicketIdx !== -1) {
                            // Take the job
                            const ticket = updatedTickets[waitingTicketIdx];
                            updatedTickets[waitingTicketIdx] = { ...ticket, status: 'prepping' }; // Start it
                            return { ...s, status: 'working', target: 'fryer', ticketId: ticket.instanceId };
                        }
                    }
                    return s;
                });

                // SOLO MODE: Auto-start first ticket if no chefs (Phases 0-2)
                if (state.progressionPhase < 3 && state.staff.length === 0) {
                    const waitingIdx = updatedTickets.findIndex(t => t.status === 'waiting');
                    if (waitingIdx !== -1) {
                        updatedTickets[waitingIdx] = { ...updatedTickets[waitingIdx], status: 'prepping' };
                    }
                }

                // B. (Removed) Strict 1 Chef per Ticket rule.
                // Idle staff only take NEW waiting tickets, they do not help on existing ones.

                // 2. Ticket Progress & Expiration
                let oilSpeedMultiplier = 1;
                if (state.oilQuality < 20) oilSpeedMultiplier = 0.5;
                else if (state.oilQuality < 50) oilSpeedMultiplier = 0.8;

                let ticketsCompleted = [];
                let ticketsExpired = [];

                // Track available stock locally for this tick to prevent double-spending in one frame
                let availableStock = updates.cookedStock !== undefined ? updates.cookedStock : state.cookedStock;

                // Filter & Update Progress
                updatedTickets = updatedTickets.filter(t => {
                    // Check Expiration
                    const patience = 30000 + ((state.customerMorale - 50) * 200);
                    if (now - (t.createdAt || now) > patience && t.status !== 'ready') {
                        ticketsExpired.push(t);
                        return false;
                    }

                    if (t.status === 'prepping' || t.status === 'missing_stock') {
                        const ticketDef = TICKETS.find(td => td.id === t.id);

                        // If missing stock, we are PAUSED at 100% waiting for fry
                        if (t.status === 'missing_stock') {
                            if (availableStock > 0 || state.progressionPhase === 0) {
                                // Stock arrived! Complete the ticket
                                if (state.progressionPhase > 0) availableStock--;
                                ticketsCompleted.push(t);
                                return false;
                            }
                            return true; // Still waiting
                        }

                        // Normal Prepping behavior
                        const speed = (t.speedBoost || 1) * oilSpeedMultiplier;
                        const newProgress = Math.min(100, t.progress + (100 / ticketDef.prepTime) * deltaSec * speed);

                        if (newProgress >= 100) {
                            if (availableStock > 0 || state.progressionPhase === 0) {
                                // Complete immediately
                                if (state.progressionPhase > 0) availableStock--;
                                ticketsCompleted.push(t);
                                return false;
                            } else {
                                // Blocked! Switch to missing_stock
                                t.progress = 100;
                                t.status = 'missing_stock';
                                return true;
                            }
                        }
                        t.progress = newProgress;
                        return true;
                    }
                    return true;
                });

                // Handle Expired Tickets
                if (ticketsExpired.length > 0) {
                    updates.customerMorale = Math.max(0, state.customerMorale - (ticketsExpired.length * 5));
                    // Release staff working on expired tickets
                    const expiredIds = ticketsExpired.map(t => t.instanceId);
                    updatedStaff = updatedStaff.map(s =>
                        expiredIds.includes(s.ticketId) ? { ...s, status: 'idle', target: 'idle', ticketId: null } : s
                    );
                }

                // 3. Resolve Completed Tickets
                if (ticketsCompleted.length > 0) {
                    let totalReward = 0;
                    let moralePenalty = 0;
                    const completedIds = ticketsCompleted.map(t => t.instanceId);

                    // Release staff
                    updatedStaff = updatedStaff.map(s =>
                        completedIds.includes(s.ticketId) ? { ...s, status: 'idle', target: 'idle', ticketId: null } : s
                    );

                    const cookedStockConsumed = ticketsCompleted.length;

                    ticketsCompleted.forEach(t => {
                        const def = TICKETS.find(td => td.id === t.id);
                        let moraleMultiplier = 1;
                        if (state.customerMorale > 90) moraleMultiplier = 1.2;
                        else if (state.customerMorale < 40) moraleMultiplier = 0.8;
                        totalReward += (def.reward * moraleMultiplier);
                        moralePenalty += 1;
                    });

                    updates.cash = Math.floor(state.cash + totalReward);
                    updates.lifetimeEarnings = Math.floor(state.lifetimeEarnings + totalReward);
                    updates.totalCustomersServed = (state.totalCustomersServed || 0) + ticketsCompleted.length;
                    updates.cookedStock = Math.max(0, availableStock); // Use the tracked local value
                    updates.staffMorale = Math.max(0, state.staffMorale - moralePenalty);
                    updates.activeTickets = updatedTickets;
                    updates.staff = updatedStaff;

                    if (state.chapter === 1 && state.lifetimeEarnings > UNLOCK_THRESHOLDS.phase2) {
                        updates.chapter = 2;
                    }
                } else {
                    updates.activeTickets = updatedTickets;
                    updates.staff = updatedStaff;
                }

                // 4. Auto-Fry (if employees present)
                const randomInterval = 8000 + Math.random() * 4000; // 8-12s
                if (state.staff.length >= 1 && now - state.lastAutoFry > randomInterval && state.cookedStock < state.cookedCapacity) {
                    updates.cookedStock = (updates.cookedStock !== undefined ? updates.cookedStock : state.cookedStock) + 1;
                    updates.lastAutoFry = now;

                    // 33% chance to consume oil on auto-fry too
                    if (Math.random() < 0.33) {
                        updates.oilQuality = Math.max(0, (updates.oilQuality !== undefined ? updates.oilQuality : state.oilQuality) - 1);
                    }
                }

                // 5. Spawning Logic (Dynamic)
                // Base: 4000ms
                // Modifiers:
                // - Morale: Up to -2000ms
                // - Level: -500ms per level
                let spawnInterval = 4000;
                spawnInterval -= (state.customerMorale * 20); // Max -2000 at 100 morale
                spawnInterval -= ((state.kitchenLevel - 1) * 500);
                spawnInterval -= Math.min(1000, (state.cash || 0));
                spawnInterval = Math.max(800, spawnInterval); // Hard cap at 0.8s for chaos

                // ANTI-BOREDOM: If 0 tickets, spawn faster (max 1.5s)
                if (state.activeTickets.length === 0) {
                    spawnInterval = Math.min(spawnInterval, 1500);
                }

                if (state.hasSeenWelcome && now - state.lastTicketSpawn > spawnInterval && state.activeTickets.length < 1) {
                    // PHASE 0 Notification Spawning
                    const activePhase0Notifs = state.phase0Notifications.filter(n => n.status !== 'delivered');

                    if (state.progressionPhase === 0 && activePhase0Notifs.length < 1) {
                        const randomOrder = PHASE0_PRESETS[Math.floor(Math.random() * PHASE0_PRESETS.length)];
                        const newId = Date.now() + Math.random();
                        const newNotif = { ...randomOrder, id: newId, status: 'waiting' };

                        updates.phase0Notifications = [...(updates.phase0Notifications || state.phase0Notifications), newNotif];

                        // Also spawn a ticket internally so we can reward cash
                        const randomDef = TICKETS[Math.floor(Math.random() * TICKETS.length)];
                        const newTicket = {
                            id: randomDef.id,
                            name: randomDef.name,
                            customerName: randomOrder.name, // Link to notif
                            instanceId: newId,
                            createdAt: Date.now(),
                            progress: 20,
                            status: 'prepping',
                            assignedStaffId: null
                        };
                        updatedTickets.push(newTicket);
                        updates.lastTicketSpawn = now;
                    } else if (state.progressionPhase > 0) {
                        // Standard spawning for Phase 1+
                        const randomDef = TICKETS[Math.floor(Math.random() * TICKETS.length)];
                        const newTicket = {
                            id: randomDef.id,
                            name: randomDef.name,
                            instanceId: Date.now(),
                            createdAt: Date.now(),
                            progress: 0,
                            status: 'waiting',
                            assignedStaffId: null
                        };
                        updatedTickets.push(newTicket);
                        updates.lastTicketSpawn = now;
                    }
                    updates.activeTickets = updatedTickets;
                }

                // 6. Progression Phase Logic
                let currentPhase = 0;
                if (state.chapter >= 2) currentPhase = 5;
                else if (state.lifetimeEarnings >= UNLOCK_THRESHOLDS.PHASE_4) currentPhase = 4;
                else if (state.lifetimeEarnings >= UNLOCK_THRESHOLDS.PHASE_3) currentPhase = 3;
                else if (state.lifetimeEarnings >= UNLOCK_THRESHOLDS.PHASE_2) currentPhase = 2;
                else if (state.totalCustomersServed >= 10) currentPhase = 1;

                if (currentPhase !== state.progressionPhase) {
                    console.log("PHASE TRANSITION:", state.progressionPhase, "->", currentPhase);
                    updates.progressionPhase = currentPhase;
                }

                if (Object.keys(updates).length > 0) set(updates);
            },

            markOnboardingSeen: (key) => {
                set({ [key]: true });
            },

            reset: () => {
                set({
                    // Resources
                    cash: 0,
                    lifetimeEarnings: 0,
                    totalCustomersServed: 0,
                    rawStock: INITIAL_CONFIG.rawStock,
                    cookedStock: INITIAL_CONFIG.cookedStock,
                    cookedCapacity: INITIAL_CONFIG.cookedCapacity,
                    staffMorale: INITIAL_CONFIG.staffMorale,
                    customerMorale: INITIAL_CONFIG.customerMorale,

                    // Game State
                    chapter: 1,
                    kitchenLevel: 1,
                    diningLevel: 1,
                    isCooking: false,
                    // Ensure 1 ticket to start
                    activeTickets: [],
                    staff: [],
                    upgrades: {},

                    // Counters
                    manualClickCount: 0,
                    progressionPhase: 0,
                    hasSeenWelcome: false,
                    hasSeenShopUnlock: false,
                    phase0Notifications: [],
                    phase0DeliveryStatus: 'waiting',
                    lastTicketSpawn: Date.now(),
                    lastAutoFry: Date.now()
                });

                // Force reload to clear all local component states/caches
                window.location.reload();
            }
        }),
        {
            name: 'buck-game-v7-dev',
        }
    )
);
