// src/shared/services/exportService.ts
import { monsterService } from './monsterService';
import { useAppStore } from '../store/useAppStore';

export class ExportService {
    static exportAll(): string {
        const data = {
            monsters: monsterService.getAll(),
            selectedMonsters: useAppStore.getState().selectedMonsters,
            partyLevels: useAppStore.getState().partyLevels,
            activeModifiers: useAppStore.getState().activeModifiers,
            initiativeParticipants: useAppStore.getState().initiativeParticipants,
            currentTurnIndex: useAppStore.getState().currentTurnIndex,
            lootHistory: useAppStore.getState().lootHistory,
            battleScene: localStorage.getItem('battleScene') || null,
        };
        return JSON.stringify(data, null, 2);
    }

    static importAll(jsonString: string): void {
        const data = JSON.parse(jsonString);
        if (!data.monsters) throw new Error('Неверный формат файла');

        // Импорт монстров (перезаписываем)
        // Для простоты: заменяем всех монстров и сохраняем
        // В реальном приложении лучше использовать методы monsterService
        // Но у нас нет метода setAll, поэтому используем localStorage напрямую
        localStorage.setItem('monsters', JSON.stringify(data.monsters));

        // Обновляем стор
        const store = useAppStore.getState();
        store.loadMonsters(); // перезагружаем из localStorage
        store.setSelectedMonsters(data.selectedMonsters || []);
        store.setPartyLevels(data.partyLevels || [3, 5, 4]);
        store.activeModifiers = data.activeModifiers || [];
        store.initiativeParticipants = data.initiativeParticipants || [];
        store.currentTurnIndex = data.currentTurnIndex !== undefined ? data.currentTurnIndex : null;
        store.lootHistory = data.lootHistory || [];
        if (data.battleScene) {
            localStorage.setItem('battleScene', data.battleScene);
        } else {
            localStorage.removeItem('battleScene');
        }
    }
}