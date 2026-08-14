// src/shared/services/historyService.ts
import { HistoryRecord } from '../types';

const STORAGE_KEY = 'lootHistory';

export class HistoryService {
    private history: HistoryRecord[] = [];

    constructor() {
        this.load();
    }

    private load(): void {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                this.history = JSON.parse(stored);
            } catch (e) {
                this.history = [];
            }
        } else {
            this.history = [];
        }
    }

    private save(): void {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.history));
    }

    addRecord(monster: string, d20Roll: number, items: string[]): void {
        const record: HistoryRecord = {
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
            monster,
            d20Roll,
            items,
        };
        this.history.push(record);
        this.save();
    }

    getHistory(): HistoryRecord[] {
        return [...this.history];
    }

    clearHistory(): void {
        this.history = [];
        this.save();
    }
}

export const historyService = new HistoryService();