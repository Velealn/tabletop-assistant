// src/shared/services/monsterService.ts

// Временно определяем тип Monster прямо здесь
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

// Встроенные дефолтные монстры
const defaultMonsters: Monster[] = [
    {
        id: 1,
        name: "Гоблин",
        type: "гуманоид",
        cr: 0.25,
        xp: 50,
        hp: 7,
        ac: 15,
        speed: 30,
        stats: { str: 8, dex: 14, con: 10, int: 10, wis: 8, cha: 8 },
        abilities: ["Ночное зрение", "Трусливый побег"],
        description: "Маленький злобный гуманоид",
        lootTypes: ["оружие", "деньги"],
        biomes: ["лес", "пещера", "болото"]
    }
];

const STORAGE_KEY = 'monsters';

class MonsterService {
    private monsters: Monster[] = [];

    constructor() {
        this.loadMonsters();
    }

    private loadMonsters(): void {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                this.monsters = JSON.parse(stored);
                return;
            } catch (e) {
                console.error('Failed to parse monsters from localStorage', e);
            }
        }
        this.monsters = defaultMonsters;
        this.saveMonsters();
    }

    private saveMonsters(): void {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.monsters));
    }

    getAll(): Monster[] {
        return this.monsters;
    }

    getById(id: number): Monster | undefined {
        return this.monsters.find(m => m.id === id);
    }

    add(monster: Omit<Monster, 'id'>): Monster {
        const maxId = this.monsters.reduce((max, m) => Math.max(max, m.id), 0);
        const newMonster = { ...monster, id: maxId + 1 };
        this.monsters.push(newMonster);
        this.saveMonsters();
        return newMonster;
    }

    update(id: number, data: Partial<Monster>): Monster | undefined {
        const index = this.monsters.findIndex(m => m.id === id);
        if (index === -1) return undefined;
        this.monsters[index] = { ...this.monsters[index], ...data };
        this.saveMonsters();
        return this.monsters[index];
    }

    delete(id: number): boolean {
        const index = this.monsters.findIndex(m => m.id === id);
        if (index === -1) return false;
        this.monsters.splice(index, 1);
        this.saveMonsters();
        return true;
    }

    getTypes(): string[] {
        const types = new Set(this.monsters.map(m => m.type).filter(t => t));
        return Array.from(types).sort();
    }

    getBiomes(): string[] {
        const biomes = new Set<string>();
        this.monsters.forEach(m => m.biomes.forEach(b => biomes.add(b)));
        return Array.from(biomes).sort();
    }

    getLootCategories(): string[] {
        const cats = new Set<string>();
        this.monsters.forEach(m => m.lootTypes.forEach(c => cats.add(c)));
        return Array.from(cats).sort();
    }

    get modifiers(): { name: string; multiplier: number }[] {
        return [
            { name: "Засада (Ambush)", multiplier: 1.35 },
            { name: "Фланкирование (Flanking)", multiplier: 1.15 },
            { name: "Превосходство в высоте (High Ground)", multiplier: 1.25 },
            { name: "Скрытые угрозы (Hidden Threats)", multiplier: 1.2 },
            { name: "Труднопроходимая местность", multiplier: 1.15 },
            { name: "Зона опасности (Lava / Ядовитый туман)", multiplier: 1.3 },
            { name: "Разрушаемый пол (Pitfalls)", multiplier: 1.4 },
            { name: "Магический туман (Тьма/Анти-магия)", multiplier: 1.25 },
            { name: "Бой под водой/в невесомости", multiplier: 1.45 },
            { name: "Боевая ярость (Bloodied Fury)", multiplier: 1.25 },
            { name: "Железная воля (Indomitable)", multiplier: 1.2 },
            { name: "Щит логова (Lair Adaptation)", multiplier: 1.2 },
            { name: "Мифический резерв (Mythic)", multiplier: 1.5 },
            { name: "Защита NPC", multiplier: 1.4 },
            { name: "Обратный отсчет (Ритуал)", multiplier: 1.35 },
            { name: "Тотемное поле (Точки контроля)", multiplier: 1.5 },
            { name: "Ограничение на добивание", multiplier: 1.2 },
            { name: "Пустые слоты (-50%)", multiplier: 1.3 },
            { name: "Критический запас HP", multiplier: 1.4 },
            { name: "Отравление/Истощение", multiplier: 1.25 },
            { name: "Благословение алтаря", multiplier: 0.9 },
            { name: "Уязвимость монстра", multiplier: 0.8 },
            { name: "Превосходство в разведке", multiplier: 0.85 },
            { name: "Стартовый баррикада", multiplier: 0.9 },
        ];
    }
}

export const monsterService = new MonsterService();