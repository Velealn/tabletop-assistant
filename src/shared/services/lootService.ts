// src/shared/services/lootService.ts
import { Monster } from '../types';

export class LootService {
    // Встроенные таблицы лута (категории + редкости)
    private static readonly LOOT_TABLES: Record<string, Record<string, string[]>> = {
        оружие: {
            common: ['Кинжал', 'Короткий меч', 'Легкий арбалет'],
            uncommon: ['Магический кинжал +1', 'Длинный меч +1', 'Лук с бесконечными стрелами'],
            rare: ['Пламенный меч', 'Топор +2', 'Лук +2'],
            very_rare: ['Оружие +3', 'Меч-кладезь', 'Посох силы'],
            legendary: ['Святой меч', 'Дубина титанов', 'Лук разрушения'],
        },
        броня: {
            common: ['Кожаный доспех', 'Кольчуга'],
            uncommon: ['Кольчужная рубаха +1', 'Щит +1'],
            rare: ['Латная броня +2', 'Щит-стена'],
            very_rare: ['Латная броня +3', 'Щит невидимости'],
            legendary: ['Доспех неуязвимости', 'Щит дракона'],
        },
        зелья: {
            common: ['Зелье лечения', 'Зелье исцеления ран'],
            uncommon: ['Зелье силы', 'Зелье невидимости'],
            rare: ['Зелье полёта', 'Зелье неуязвимости'],
            very_rare: ['Зелье восстановления', 'Зелье мудрости'],
            legendary: ['Зелье бессмертия', 'Зелье становления богом'],
        },
        свитки: {
            common: ['Свиток магии', 'Свиток щита'],
            uncommon: ['Свиток огненного шара', 'Свиток молнии'],
            rare: ['Свиток телепортации', 'Свиток воскрешения'],
            very_rare: ['Свиток временного паралича', 'Свиток призыва демона'],
            legendary: ['Свиток желания', 'Свиток временной петли'],
        },
        сокровища: {
            common: ['Небольшой самоцвет', 'Старая монета'],
            uncommon: ['Жемчуг', 'Золотая цепочка'],
            rare: ['Драгоценный камень (красный рубин)', 'Маленькая статуэтка'],
            very_rare: ['Крупный алмаз', 'Сокровище пиратов'],
            legendary: ['Золотая статуя', 'Кристалл власти'],
        },
        деньги: {
            common: ['2d6 медных', '1d10 серебряных'],
            uncommon: ['4d10 золотых', '3d8 серебряных'],
            rare: ['8d10 золотых', '5d12 серебряных'],
            very_rare: ['20d10 золотых', '10d20 серебряных'],
            legendary: ['100d10 золотых', '50d20 серебряных'],
        },
        снаряжение: {
            common: ['Верёвка', 'Факел', 'Рацион'],
            uncommon: ['Кислота', 'Антитоксин'],
            rare: ['Камни для зажигания', 'Бомба'],
            very_rare: ['Непромокаемый плащ', 'Амулет подводного дыхания'],
            legendary: ['Мантия невидимости', 'Кольцо хождения по воде'],
        },
        магические_предметы: {
            common: ['Кольцо защиты +1', 'Амулет защиты'],
            uncommon: ['Палочка обнаружения магии', 'Сфера прозрения'],
            rare: ['Кристалл магии', 'Жезл огня'],
            very_rare: ['Посох иллюзий', 'Кольцо телекинеза'],
            legendary: ['Кубок бесконечности', 'Чаша жизни'],
        },
    };

    static getLootForCategoryAndRarity(category: string, rarity: string): string[] {
        const table = this.LOOT_TABLES[category];
        if (!table) return [];
        return table[rarity] || [];
    }

    static generateFromMonster(monster: Monster, d20Roll: number): string[] {
        let rarity: string;
        if (d20Roll <= 5) rarity = 'common';
        else if (d20Roll <= 10) rarity = 'uncommon';
        else if (d20Roll <= 15) rarity = 'rare';
        else if (d20Roll <= 18) rarity = 'very_rare';
        else rarity = 'legendary';

        const categories = monster.lootTypes && monster.lootTypes.length > 0 ? monster.lootTypes : ['сокровища', 'деньги'];
        const items: string[] = [];

        for (const cat of categories) {
            const possible = this.getLootForCategoryAndRarity(cat, rarity);
            if (possible.length > 0) {
                const chosen = possible[Math.floor(Math.random() * possible.length)];
                items.push(`${chosen} (${cat}, ${rarity})`);
            } else {
                // fallback: сокровища common
                const fallback = this.getLootForCategoryAndRarity('сокровища', 'common');
                if (fallback.length > 0) {
                    items.push(`${fallback[Math.floor(Math.random() * fallback.length)]} (сокровища, common)`);
                }
            }
        }

        if (items.length === 0) {
            const money = this.getLootForCategoryAndRarity('деньги', 'common');
            if (money.length > 0) {
                items.push(`${money[Math.floor(Math.random() * money.length)]} (деньги, common)`);
            }
        }

        return [...new Set(items)]; // уникальные
    }

    static generateChestLoot(
        characters: { class: string; level: number }[],
        d20Roll: number,
        useClasses: boolean = true
    ): { gold: number; artifacts: { name: string; rarity: string; classes?: string[] }[] } {
        const totalLevel = characters.reduce((sum, c) => sum + c.level, 0);
        const rollFactor = 0.6 + (d20Roll / 20) * 0.8;
        let gold = Math.floor(totalLevel * 15 * rollFactor * (0.8 + Math.random() * 0.4));
        if (gold < 1) gold = 1;

        const n = characters.length;
        let artifactCount = Math.floor(Math.random() * (n + 1)) + Math.max(0, Math.floor((d20Roll - 10) / 5));
        if (artifactCount < 0) artifactCount = 0;

        // Встроенный список артефактов (можно вынести из LootTab)
        const allArtifacts: { name: string; rarity: string; classes?: string[] }[] = [
            { name: 'Меч +1', rarity: 'common', classes: ['воин', 'паладин', 'варвар'] },
            { name: 'Щит +1', rarity: 'common', classes: ['воин', 'паладин', 'жрец'] },
            { name: 'Кольцо защиты +1', rarity: 'common', classes: [] },
            { name: 'Посох силы', rarity: 'uncommon', classes: ['волшебник', 'чародей'] },
            { name: 'Лук +1', rarity: 'uncommon', classes: ['следопыт', 'воин'] },
            { name: 'Мантия невидимости', rarity: 'rare', classes: ['плут', 'бард'] },
            { name: 'Пламенный меч', rarity: 'rare', classes: ['воин', 'паладин'] },
            { name: 'Кольцо регенерации', rarity: 'very_rare', classes: ['жрец', 'друид'] },
            { name: 'Посох власти', rarity: 'very_rare', classes: ['волшебник', 'чародей'] },
            { name: 'Святой меч', rarity: 'legendary', classes: ['паладин', 'жрец'] },
            { name: 'Дубина титанов', rarity: 'legendary', classes: ['варвар', 'воин'] },
            { name: 'Зелье лечения', rarity: 'common', classes: [] },
            { name: 'Зелье невидимости', rarity: 'uncommon', classes: [] },
            { name: 'Свиток воскрешения', rarity: 'rare', classes: ['жрец', 'волшебник'] },
            { name: 'Кристалл силы', rarity: 'very_rare', classes: ['волшебник', 'чародей', 'колдун'] },
            { name: 'Амулет защиты', rarity: 'common', classes: [] },
            { name: 'Сапоги скорости', rarity: 'uncommon', classes: [] },
            { name: 'Кольцо хождения по воде', rarity: 'uncommon', classes: [] },
            { name: 'Мантия чародея', rarity: 'rare', classes: ['волшебник', 'чародей', 'колдун'] },
            { name: 'Щит -2', rarity: 'common', classes: ['воин', 'паладин'] },
            { name: 'Жезл огня', rarity: 'rare', classes: ['волшебник', 'чародей', 'колдун'] },
            { name: 'Сфера прозрения', rarity: 'uncommon', classes: ['жрец', 'друид'] },
            { name: 'Кольцо телекинеза', rarity: 'very_rare', classes: ['волшебник', 'чародей'] },
            { name: 'Кубок бесконечности', rarity: 'legendary', classes: [] },
            { name: 'Чаша жизни', rarity: 'legendary', classes: ['жрец', 'друид'] },
        ];

        let available = allArtifacts;
        if (useClasses) {
            const allowedClasses = characters.map(c => c.class);
            available = allArtifacts.filter(art =>
                !art.classes || art.classes.length === 0 || art.classes.some(cls => allowedClasses.includes(cls))
            );
        }

        const rarityWeights: Record<string, number> = {
            common: Math.max(10, 40 - (d20Roll - 10) * 2),
            uncommon: Math.max(10, 30 - (d20Roll - 10) * 1.5),
            rare: Math.min(40, 20 + (d20Roll - 10) * 2),
            very_rare: Math.min(20, 7 + (d20Roll - 10) * 1.5),
            legendary: Math.min(15, 3 + (d20Roll - 10) * 1),
        };
        Object.keys(rarityWeights).forEach(k => { if (rarityWeights[k] < 1) rarityWeights[k] = 1; });

        const byRarity: Record<string, typeof available> = {};
        for (const art of available) {
            if (!byRarity[art.rarity]) byRarity[art.rarity] = [];
            byRarity[art.rarity].push(art);
        }

        const pickArtifact = () => {
            const rarities = Object.keys(rarityWeights);
            const filtered = rarities.filter(r => byRarity[r] && byRarity[r].length > 0);
            if (filtered.length === 0) return null;
            const totalWeight = filtered.reduce((sum, r) => sum + rarityWeights[r], 0);
            let pick = Math.random() * totalWeight;
            for (const r of filtered) {
                pick -= rarityWeights[r];
                if (pick <= 0) {
                    const pool = byRarity[r];
                    return pool[Math.floor(Math.random() * pool.length)];
                }
            }
            return null;
        };

        const artifacts: { name: string; rarity: string; classes?: string[] }[] = [];
        for (let i = 0; i < artifactCount; i++) {
            const art = pickArtifact();
            if (art) artifacts.push(art);
        }

        return { gold, artifacts };
    }
}