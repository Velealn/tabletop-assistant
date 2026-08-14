// src/shared/store/useAppStore.ts
import { create } from 'zustand';
import { monsterService } from '../services/monsterService';
import { InitiativeParticipant } from '../types';

// Вспомогательная функция сортировки участников инициативы
function sortParticipants(participants: InitiativeParticipant[]): InitiativeParticipant[] {
    const rolled = participants.filter((p) => p.roll !== null);
    const notRolled = participants.filter((p) => p.roll === null);
    const natural20 = rolled.filter((p) => p.isNatural20);
    const normal = rolled.filter((p) => !p.isNatural20 && !p.isNatural1);
    const natural1 = rolled.filter((p) => p.isNatural1);

    const sortFn = (a: InitiativeParticipant, b: InitiativeParticipant) => {
        if (a.dexMod !== b.dexMod) return b.dexMod - a.dexMod;
        return a.name.localeCompare(b.name);
    };
    natural20.sort(sortFn);
    normal.sort((a, b) => (b.roll || 0) - (a.roll || 0));
    natural1.sort(sortFn);

    return [...natural20, ...normal, ...natural1, ...notRolled];
}

interface Monster {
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

interface LootHistoryRecord {
    timestamp: string;
    monster: string;
    d20Roll: number;
    items: string[];
}

interface AppState {
    // Монстры и бой
    monsters: Monster[];
    selectedMonsters: Monster[];
    partyLevels: number[];
    activeModifiers: { name: string; multiplier: number }[];

    // Инициатива
    initiativeParticipants: InitiativeParticipant[];
    currentTurnIndex: number | null;

    // История лута
    lootHistory: LootHistoryRecord[];

    // Методы
    loadMonsters: () => void;
    addToCombat: (monster: Monster) => void;
    removeFromCombat: (id: number) => void;
    removeAllFromCombat: (id: number) => void;
    setSelectedMonsters: (monsters: Monster[]) => void;
    setPartyLevels: (levels: number[]) => void;
    toggleModifier: (mod: { name: string; multiplier: number }) => void;
    clearModifiers: () => void;

    // Инициатива – методы
    addInitiativeParticipant: (
        participant: Omit<InitiativeParticipant, 'id' | 'roll' | 'isNatural20' | 'isNatural1'>
    ) => void;
    removeInitiativeParticipant: (id: string) => void;
    rollAllInitiative: () => void;
    setCurrentTurnIndex: (index: number | null) => void;
    nextTurn: () => void;
    prevTurn: () => void;
    resetTurn: () => void;
    addParticipantWithAdvantage: (name: string, dexMod: number, monsterId?: number | null) => void;

    // История лута
    addLootRecord: (record: Omit<LootHistoryRecord, 'timestamp'>) => void;
    clearLootHistory: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
    monsters: [],
    selectedMonsters: [],
    partyLevels: [3, 5, 4],
    activeModifiers: [],
    initiativeParticipants: [],
    currentTurnIndex: null,
    lootHistory: [],

    // ---- Монстры ----
    loadMonsters: () => {
        const monsters = monsterService.getAll();
        set({ monsters });
    },

    addToCombat: (monster) => {
        set((state) => ({
            selectedMonsters: [...state.selectedMonsters, monster],
        }));
    },

    removeFromCombat: (id) => {
        set((state) => {
            const index = state.selectedMonsters.findIndex((m) => m.id === id);
            if (index === -1) return state;
            const newSelected = [...state.selectedMonsters];
            newSelected.splice(index, 1);
            return { selectedMonsters: newSelected };
        });
    },

    removeAllFromCombat: (id) => {
        set((state) => ({
            selectedMonsters: state.selectedMonsters.filter((m) => m.id !== id),
        }));
    },

    setSelectedMonsters: (monsters) => {
        set({ selectedMonsters: monsters });
    },

    setPartyLevels: (levels) => {
        set({ partyLevels: levels });
    },

    toggleModifier: (mod) => {
        set((state) => {
            const exists = state.activeModifiers.some((m) => m.name === mod.name);
            if (exists) {
                return {
                    activeModifiers: state.activeModifiers.filter((m) => m.name !== mod.name),
                };
            } else {
                return {
                    activeModifiers: [...state.activeModifiers, mod],
                };
            }
        });
    },

    clearModifiers: () => {
        set({ activeModifiers: [] });
    },

    // ---- Инициатива ----
    addInitiativeParticipant: (participant) => {
        const newParticipant: InitiativeParticipant = {
            id: `p${Date.now()}-${Math.random()}`,
            ...participant,
            roll: null,
            isNatural20: false,
            isNatural1: false,
        };
        set((state) => ({
            initiativeParticipants: [...state.initiativeParticipants, newParticipant],
        }));
    },

    removeInitiativeParticipant: (id) => {
        set((state) => ({
            initiativeParticipants: state.initiativeParticipants.filter((p) => p.id !== id),
        }));
    },

    rollAllInitiative: () => {
        set((state) => {
            const updated = state.initiativeParticipants.map((p) => {
                const d20 = Math.floor(Math.random() * 20) + 1;
                return {
                    ...p,
                    roll: d20 + p.dexMod,
                    isNatural20: d20 === 20,
                    isNatural1: d20 === 1,
                };
            });
            return { initiativeParticipants: updated, currentTurnIndex: null };
        });
    },

    setCurrentTurnIndex: (index) => set({ currentTurnIndex: index }),

    nextTurn: () => {
        const { initiativeParticipants, currentTurnIndex } = get();
        if (initiativeParticipants.length === 0) return;
        const newIndex = currentTurnIndex === null ? 0 : (currentTurnIndex + 1) % initiativeParticipants.length;
        set({ currentTurnIndex: newIndex });
    },

    prevTurn: () => {
        const { initiativeParticipants, currentTurnIndex } = get();
        if (initiativeParticipants.length === 0) return;
        const newIndex =
            currentTurnIndex === null ? initiativeParticipants.length - 1 : (currentTurnIndex - 1 + initiativeParticipants.length) % initiativeParticipants.length;
        set({ currentTurnIndex: newIndex });
    },

    resetTurn: () => set({ currentTurnIndex: null }),

    addParticipantWithAdvantage: (name, dexMod, monsterId = null) => {
        const { initiativeParticipants, currentTurnIndex } = get();

        const d20 = Math.floor(Math.random() * 20) + 1;
        const newParticipant: InitiativeParticipant = {
            id: `p${Date.now()}-${Math.random()}`,
            name,
            dexMod,
            isPlayer: true,
            monsterId,
            roll: d20 + dexMod,
            isNatural20: d20 === 20,
            isNatural1: d20 === 1,
        };

        const updated = [...initiativeParticipants, newParticipant];
        let sorted = sortParticipants(updated);

        const newIndex = sorted.findIndex((p) => p.id === newParticipant.id);

        if (currentTurnIndex !== null && currentTurnIndex < sorted.length) {
            const currentPos = currentTurnIndex;
            if (newIndex <= currentPos) {
                const [item] = sorted.splice(newIndex, 1);
                sorted.splice(currentPos + 1, 0, item);
            } else if (newIndex > currentPos + 1) {
                const [item] = sorted.splice(newIndex, 1);
                sorted.splice(currentPos + 1, 0, item);
            }
        } else {
            if (newIndex !== 0) {
                const [item] = sorted.splice(newIndex, 1);
                sorted.unshift(item);
            }
        }

        set({
            initiativeParticipants: sorted,
            currentTurnIndex: currentTurnIndex !== null ? currentTurnIndex : 0,
        });
    },

    // ---- История лута ----
    addLootRecord: (record) => {
        const timestamp = new Date().toLocaleString();
        set((state) => ({
            lootHistory: [...state.lootHistory, { ...record, timestamp }],
        }));
    },

    clearLootHistory: () => {
        set({ lootHistory: [] });
    },
}));