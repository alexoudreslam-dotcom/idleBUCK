export const INITIAL_CONFIG = {
    cash: 0,
    rawStock: 10,
    rawCapacity: 50, // New Limit for Ingredients
    cookedStock: 2,
    cookedCapacity: 10, // Limit for Holding
    staffMorale: 50,
    customerMorale: 100,
    oilQuality: 100,
    baseCookRate: 0.5,
    baseTicketSpawnRate: 6000, // Faster start (6s instead of 8s)
    maxTickets: 12,
};

export const KITCHEN_LEVELS = [
    { level: 1, price: 0, image: '/kitchen_tier_1.png', name: 'Scrappy' },
    { level: 2, price: 1500, image: '/kitchen_tier_2.jpg', name: 'Professionnel' },
    { level: 3, price: 4000, image: '/kitchen_tier_3.png', name: 'Industriel' },
];

export const DINING_LEVELS = [
    { level: 1, price: 0, image: '/dining_tier_1.jpeg', name: 'Cantine' },
    { level: 2, price: 750, image: '/dining_tier_2.jpeg', name: 'Nouveau Decor' },
    { level: 3, price: 2000, image: '/dining_tier_3.jpeg', name: 'Ambiance Cosy' },
    { level: 4, price: 3500, image: '/dining_tier_4.jpeg', name: 'Style Moderne' },
    { level: 5, price: 5000, image: '/dining_tier_5.jpeg', name: 'Luxe Absolu' },
];

export const STATIONS = {
    fryer: { x: 45, y: 35 },
    prep: { x: 65, y: 55 },
    serving: { x: 50, y: 80 },
    idle_zones: [
        { x: 20, y: 45 },
        { x: 80, y: 45 },
        { x: 50, y: 50 }
    ]
};

export const TICKETS = [
    { id: 'dirty_rice', name: 'DIRTY RICE', prepTime: 2, reward: 6, chickenCost: 0, icon: '🍚' },
    { id: 'coleslaw', name: 'COLESLAW', prepTime: 2, reward: 6, chickenCost: 0, icon: '🥗' },
    { id: 'baby_burger', name: 'BABY BURGER', prepTime: 3, reward: 10, chickenCost: 1, icon: '🍔' },
    { id: 'tender_set', name: 'TENDER SET', prepTime: 5, reward: 15, chickenCost: 3, icon: '🍗' },
    { id: 'dark_meat_set', name: 'DARK MEAT SET', prepTime: 6, reward: 18, chickenCost: 4, icon: '🍗' },
    { id: 'bucket', name: 'BUCKET', prepTime: 8, reward: 35, chickenCost: 8, icon: '🪣' },
];

export const UNLOCK_THRESHOLDS = {
    filter_oil: 500,       // Unlock better oil management
    coffee_break: 1500,    // Unlock staff break interactions
    hiring: 750,           // Unlock hiring menu (Gopal)
    phase2: 5000,          // Chapter 2 (Dark Kitchen expansion)
    level_complete: 25000, // End of Level 1
    // Progression Phases (Lifetime Earnings)
    PHASE_1: 100,
    PHASE_2: 300,
    PHASE_3: 1000,
    PHASE_4: 3000,
};


export const UPGRADES = [
    // 👨‍🍳 STAFF (The Core Progression)
    { id: 'chef_jamil', name: 'CHEF JAMIL', price: 0, icon: '👨‍🍳', effect: 'staff', value: 1, effectType: 'hire_chef', intro: "Salut ! C'est Jamil. On va faire du sale !" },
    { id: 'chef_gopal', name: 'CHEF GOPAL', price: 750, icon: '🧑‍🍳', effect: 'staff', value: 1, effectType: 'hire_chef', intro: "Namaste! Gopal is in the kitchen!" },
    { id: 'commis_nil', name: 'COMMIS NIL', price: 2500, icon: '👨‍🍳', effect: 'staff', value: 1, effectType: 'hire_chef', intro: "Yo ! Nil prêt à envoyer les commandes." },
    { id: 'commis_dash', name: 'COMMIS DASH', price: 6000, icon: '🧑‍🍳', effect: 'staff', value: 1, effectType: 'hire_chef', intro: "Dash rapide comme l'éclair !" },

    // ⚡ PROD & VITESSE (Speed & Capacity)
    // Tier 1 ($75 - $500) - MORE ACCESSIBLE
    { id: 'sharp_knives', name: 'Couteaux Japonais', price: 75, icon: '🔪', effect: 'speed', value: 5, effectType: 'instant_cash' },
    { id: 'better_fryer', name: 'Thermostat Précis', price: 250, icon: '🌡️', effect: 'quality', value: 10, effectType: 'oil_quality' },
    { id: 'mise_en_place', name: 'Mise en Place', price: 400, icon: '🥣', effect: 'capacity', value: 5, effectType: 'holding_capacity' },

    // Tier 2 ($1000 - $5000)
    { id: 'double_fryer', name: 'Double Bac Friture', price: 1200, icon: '🍟', effect: 'speed', value: 15, effectType: 'instant_cash' },
    { id: 'ticket_screen', name: 'Écran KDS', price: 1800, icon: '🖥️', effect: 'speed', value: 20, effectType: 'instant_cash' },
    { id: 'bulk_fridge', name: 'Chambre Froide', price: 2200, icon: '❄️', effect: 'capacity', value: 20, effectType: 'holding_capacity' },
    { id: 'oil_filtration', name: 'Filtrage Auto', price: 3500, icon: '💧', effect: 'quality', value: 25, effectType: 'oil_quality' },

    // Tier 3 ($5000+)
    { id: 'conveyor_belt', name: 'Tapis Roulant', price: 6500, icon: '🏗️', effect: 'speed', value: 40, effectType: 'instant_cash' },
    { id: 'robot_arm', name: 'Bras Robotisé', price: 12000, icon: '🤖', effect: 'speed', value: 60, effectType: 'instant_cash' },
    { id: 'quantum_fryer', name: 'Friteuse Quantique', price: 25000, icon: '⚛️', effect: 'quality', value: 100, effectType: 'oil_quality' },

    // 💖 MORAL & MANAGING (Efficiency & Multipliers)
    // Tier 1
    { id: 'music_speaker', name: 'Enceinte Bluetooth', price: 120, icon: '🎵', effect: 'morale', value: 5, effectType: 'morale_boost' },
    { id: 'coffee_machine', name: 'Machine à Café', price: 450, icon: '☕', effect: 'morale', value: 10, effectType: 'morale_boost' },

    // Tier 2
    { id: 'comfortable_shoes', name: 'Chaussures Sécu Confort', price: 150, icon: '👟', effect: 'morale', value: 100, effectType: 'morale_boost' },
    { id: 'team_building', name: 'Soirée Team Building', price: 4000, icon: '🎉', effect: 'morale', value: 25, effectType: 'morale_boost' },

    // Tier 3
    { id: 'ac_system', name: 'Climatisation Industrielle', price: 9000, icon: '❄️', effect: 'morale', value: 40, effectType: 'morale_boost' },
    { id: 'profit_sharing', name: 'Partage des Profits', price: 20000, icon: '💰', effect: 'morale', value: 100, effectType: 'morale_boost' },

    // 📦 ACTIONS (Repeatable / Utilities)
    { id: 'buy_stock_small', name: 'Carton Poulet (20)', price: 15, basePrice: 15, costMultiplier: 1, repeatable: true, icon: '📦', effect: 'stock', value: 20, effectType: 'stock_refill' },
    { id: 'buy_stock_large', name: 'Palette Poulet (100)', price: 70, basePrice: 70, costMultiplier: 1, repeatable: true, icon: '📦', effect: 'stock', value: 100, effectType: 'stock_refill' },
    { id: 'marketing_boost', name: 'Campagne Insta', price: 500, icon: '📱', effect: 'marketing', value: 10, effectType: 'morale_boost' },
];

export const STAFF_PROFILES = [
    { id: 'jamil', name: 'Jamil', emoji: '👨‍🍳', speed: 1.0 },
    { id: 'gopal', name: 'Gopal', emoji: '🧑‍🍳', speed: 1.2 },
];

export const DIALOGUE_POOL = [
    "C'est chaud ici !",
    "Encore une commande...",
    "Vive BUCK !",
    "Besoin d'un break...",
    "Cricket ce soir ?",
];
