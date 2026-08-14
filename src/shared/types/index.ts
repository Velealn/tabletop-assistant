// src/shared/types/index.ts

export interface Monster {
    id: number;
    name: string;
    type: string;
    cr: number;
    xp: number;
    hp: number;
    ac: number;
    speed: number;
    stats: {
        str: number;
        dex: number;
        con: number;
        int: number;
        wis: number;
        cha: number;
    };
    abilities: string[];
    description: string;
    lootTypes: string[];
    biomes: string[];
}

export interface LootItem {
    name: string;
    category: string;
    rarity: string;
    isUniversal?: boolean;
}

export interface Party {
    levels: number[];
}

export interface HistoryRecord {
    timestamp: string;
    monster: string;
    d20Roll: number;
    items: string[];
}

export interface Scene {
    gridRows: number;
    gridCols: number;
    cellSize: number;
    figures: {
        name: string;
        type: 'ally' | 'enemy';
        hp: number;
        maxHp: number;
        row: number;
        col: number;
        color: string;
        monsterId?: number | null;
    }[];
    objects: {
        type: string;
        row: number;
        col: number;
        width?: number;
        height?: number;
    }[];
}

export interface Settings {
    fontSize: 'Small' | 'Medium' | 'Large';
}

export interface InitiativeParticipant {
    id: string; // уникальный ID, например "p1", "p2" или UUID
    name: string;
    dexMod: number;
    isPlayer: boolean;
    monsterId?: number | null; // если это монстр из бестиария
    roll: number | null;
    isNatural20: boolean;
    isNatural1: boolean;
}

export interface HistoryRecord {
    timestamp: string;
    monster: string;
    d20Roll: number;
    items: string[];
}

export const XP_THRESHOLDS: Record<number, [number, number, number, number]> = {
    1: [25, 50, 75, 100],
    2: [50, 100, 150, 200],
    3: [75, 150, 225, 400],
    4: [125, 250, 375, 500],
    5: [250, 500, 750, 1100],
    6: [300, 600, 900, 1400],
    7: [350, 750, 1100, 1700],
    8: [450, 900, 1400, 2100],
    9: [550, 1100, 1600, 2400],
    10: [600, 1200, 1900, 2800],
    11: [800, 1600, 2400, 3600],
    12: [1000, 2000, 3000, 4500],
    13: [1100, 2200, 3400, 5100],
    14: [1250, 2500, 3800, 5700],
    15: [1400, 2800, 4300, 6400],
    16: [1600, 3200, 4800, 7200],
    17: [2000, 3900, 5900, 8800],
    18: [2100, 4200, 6300, 9500],
    19: [2400, 4900, 7300, 10900],
    20: [2800, 5700, 8500, 12700],
};