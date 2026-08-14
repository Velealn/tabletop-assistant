// src/shared/services/combatCalculator.ts

import { Monster, Party, XP_THRESHOLDS } from '../types';

export interface CombatResult {
    xpTotal: number;
    adjustedXp: number;
    difficulty: string;
    modifiersApplied: string[];
}




export class CombatCalculator {
    /**
     * Расчёт сложности боя по правилам D&D 5e.
     */
    static calculate(
        monsters: Monster[],
        party: Party,
        modifiers: [string, number][]
    ): CombatResult {
        if (!monsters.length || !party.levels.length) {
            return {
                xpTotal: 0,
                adjustedXp: 0,
                difficulty: 'Нет данных',
                modifiersApplied: [],
            };
        }

        const xpTotal = monsters.reduce((sum, m) => sum + m.xp, 0);

        const count = monsters.length;
        let multiplier = 1.0;
        if (count === 1) multiplier = 1.0;
        else if (count === 2) multiplier = 1.5;
        else if (count >= 3 && count <= 6) multiplier = 2.0;
        else if (count >= 7 && count <= 10) multiplier = 2.5;
        else if (count >= 11 && count <= 14) multiplier = 3.0;
        else multiplier = 4.0;

        let adjustedXp = xpTotal * multiplier;
        const modifiersApplied: string[] = [];
        for (const [name, mod] of modifiers) {
            adjustedXp *= mod;
            modifiersApplied.push(`${name} (×${mod})`);
        }

        const totalThresholds = [0, 0, 0, 0];
        for (const level of party.levels) {
            const thr = XP_THRESHOLDS[level] || XP_THRESHOLDS[20];
            for (let i = 0; i < 4; i++) {
                totalThresholds[i] += thr[i];
            }
        }

        let difficulty: string;
        if (adjustedXp < totalThresholds[0]) difficulty = 'Легкий (Easy)';
        else if (adjustedXp < totalThresholds[1]) difficulty = 'Средний (Medium)';
        else if (adjustedXp < totalThresholds[2]) difficulty = 'Трудный (Hard)';
        else difficulty = 'Смертельный (Deadly)';

        return {
            xpTotal,
            adjustedXp: Math.round(adjustedXp * 10) / 10,
            difficulty,
            modifiersApplied,
        };
    }

    static getTargetXp(party: Party, difficulty: 'Easy' | 'Medium' | 'Hard' | 'Deadly'): number {
        if (!party.levels.length) return 0;

        const total = [0, 0, 0, 0];
        for (const level of party.levels) {
            const thr = XP_THRESHOLDS[level] || XP_THRESHOLDS[20];
            for (let i = 0; i < 4; i++) {
                total[i] += thr[i];
            }
        }

        const diffMap: Record<string, number> = {
            Easy: 0,
            Medium: 1,
            Hard: 2,
            Deadly: 3,
        };
        const idx = diffMap[difficulty] ?? 1;

        if (idx === 0) return Math.round((total[0] + total[1]) / 2);
        else if (idx === 3) return Math.round(total[3] * 1.2);
        else return Math.round((total[idx] + total[idx + 1]) / 2);
    }
}