// src/features/battleMap/BattleMap.tsx
import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Rect, Circle, Text, Line } from 'react-konva';
import {
    Box,
    Paper,
    Typography,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Button,
    ToggleButton,
    ToggleButtonGroup,
    Snackbar,
    Alert,
    TextField,
} from '@mui/material';
import { useAppStore } from '../../shared/store/useAppStore';
import { monsterService } from '../../shared/services/monsterService';

// Расширенный каталог объектов (все 120+)
const OBJECTS_CATALOG: Record<string, { label: string; color: string }> = {
    // Базовый рельеф
    'wall': { label: 'Стена каменная', color: '#A9A9A9' },
    'door': { label: 'Дверь деревянная', color: '#8B4513' },
    'barrel': { label: 'Бочка с водой', color: '#4682B4' },
    'tree': { label: 'Дерево (ствол)', color: '#8B5A2B' },
    'bush': { label: 'Куст густой', color: '#228B22' },
    'rock': { label: 'Глыба / валун', color: '#6B8E23' },
    'chest': { label: 'Кованый сундук', color: '#B8860B' },
    'altar': { label: 'Каменный алтарь', color: '#696969' },
    'column': { label: 'Колонна каменная', color: '#C0C0C0' },
    'debris': { label: 'Осыпь камней', color: '#8B8682' },
    'thorny_bush': { label: 'Куст колючий', color: '#2E8B57' },
    'canopy': { label: 'Крона дерева', color: '#006400' },
    'stump': { label: 'Пень', color: '#CD853F' },
    'pit': { label: 'Яма глубокая', color: '#4B4B4B' },
    'ditch': { label: 'Ров / канава', color: '#5F9EA0' },
    'mound': { label: 'Холм / курган', color: '#9ACD32' },
    'bog': { label: 'Торфяник / болото', color: '#556B2F' },
    // Интерьерный декор
    'oak_table': { label: 'Дубовый стол', color: '#D2B48C' },
    'round_table': { label: 'Круглый стол', color: '#DEB887' },
    'chair': { label: 'Стул', color: '#CD853F' },
    'bookshelf': { label: 'Книжный шкаф', color: '#8B4513' },
    'water_barrel': { label: 'Бочка с водой', color: '#4682B4' },
    'oil_barrel': { label: 'Бочка с маслом', color: '#DAA520' },
    'bed': { label: 'Кровать двуспальная', color: '#BC8F8F' },
    'wooden_crate': { label: 'Деревянный ящик', color: '#CD853F' },
    'throne': { label: 'Трон', color: '#DAA520' },
    'fireplace': { label: 'Камин (работающий)', color: '#8B0000' },
    'carpet': { label: 'Ковёр толстый', color: '#8B0000' },
    'curtains': { label: 'Шторы тяжёлые', color: '#800000' },
    'weapon_rack': { label: 'Вешалка для оружия', color: '#4F4F4F' },
    'beer_keg': { label: 'Пивной бочонок', color: '#D2691E' },
    'mirror': { label: 'Зеркало в рост', color: '#C0C0C0' },
    // Архитектурные элементы
    'iron_door': { label: 'Дверь железная', color: '#2F4F4F' },
    'stone_door': { label: 'Дверь каменная', color: '#808080' },
    'gate': { label: 'Ворота (решётка)', color: '#363636' },
    'window': { label: 'Окно стеклянное', color: '#87CEEB' },
    'shuttered_window': { label: 'Окно со ставнями', color: '#5F9EA0' },
    'stairs': { label: 'Лестница прямая', color: '#A0522D' },
    'spiral_stairs': { label: 'Лестница винтовая', color: '#8B4513' },
    'ramp': { label: 'Пандус (наклонная)', color: '#6B8E23' },
    'platform': { label: 'Смотровая площадка', color: '#B0C4DE' },
    'embrasure': { label: 'Амбразура (бойница)', color: '#696969' },
    'floor_grille': { label: 'Решётка на полу', color: '#2F4F4F' },
    'chimney': { label: 'Каминная труба', color: '#8B0000' },
    'drawbridge': { label: 'Подъёмный мост', color: '#8B4513' },
    // Природные и опасные
    'stream': { label: 'Ручей / вода (мелкая)', color: '#4682B4' },
    'waterfall': { label: 'Водопад', color: '#00BFFF' },
    'lava': { label: 'Лава (лужа)', color: '#FF4500' },
    'poison_gas': { label: 'Ядовитый газ (область)', color: '#9ACD32' },
    'chasm': { label: 'Пропасть (обрыв)', color: '#2F4F4F' },
    'barbed_wire': { label: 'Колючая проволока', color: '#696969' },
    'ice': { label: 'Скользкий лёд', color: '#AFEEEE' },
    'quicksand': { label: 'Зыбучий песок', color: '#D2B48C' },
    'web': { label: 'Паутина густая', color: '#D3D3D3' },
    'rotten_bridge': { label: 'Гнилой мост', color: '#8B8682' },
    'branch': { label: 'Ветка / коряга', color: '#8B4513' },
    'glowing_mushrooms': { label: 'Грибы светящиеся', color: '#7FFF00' },
    'energy_crystals': { label: 'Кристаллы энергетические', color: '#00FFFF' },
    // Игровая механика
    'cart': { label: 'Телега', color: '#8B4513' },
    'hay_cart': { label: 'Повозка с сеном', color: '#D2B48C' },
    'ballista': { label: 'Баллиста / требушет', color: '#8B4513' },
    'cannon': { label: 'Пушка (аркебуза)', color: '#2F4F4F' },
    'stone_ball': { label: 'Каменный шар', color: '#808080' },
    'powder_barrel': { label: 'Бочка с порохом', color: '#CD853F' },
    'magic_cauldron': { label: 'Магический котёл', color: '#2E8B57' },
    'pillory': { label: 'Столб с цепями', color: '#696969' },
    'cage': { label: 'Клетка (зоопарк)', color: '#8B4513' },
    'crane': { label: 'Подъёмный кран', color: '#4F4F4F' },
    'lift_platform': { label: 'Платформа подъёмная', color: '#A0522D' },
    'rope': { label: 'Канат натянутый', color: '#D2B48C' },
    'pole': { label: 'Шест (бамбуковый)', color: '#9ACD32' },
    // Магические объекты
    'portal_active': { label: 'Портал активный', color: '#FF00FF' },
    'portal_inactive': { label: 'Портал неактивный', color: '#696969' },
    'rune': { label: 'Магическая руна', color: '#FFD700' },
    'power_crystal': { label: 'Кристалл силы', color: '#00BFFF' },
    'animated_statue': { label: 'Статуя оживающая', color: '#808080' },
    'sarcophagus': { label: 'Саркофаг', color: '#8B4513' },
    'enchanted_tapestry': { label: 'Гобелены зачарованные', color: '#800080' },
    'levitating_sphere': { label: 'Сфера левитирующая', color: '#00FFFF' },
    'book_pile': { label: 'Книжный накопитель', color: '#8B4513' },
    'alchemy_table': { label: 'Алхимический стол', color: '#D2B48C' },
    'holy_fountain': { label: 'Священный фонтан', color: '#4682B4' },
    'hologram': { label: 'Голографическая запись', color: '#00FF00' },
    'wheel_of_fortune': { label: 'Колесо судьбы', color: '#DAA520' },
    // Естественные укрытия
    'cave': { label: 'Пещера / грот', color: '#696969' },
    'cliff': { label: 'Утёс / обрыв', color: '#A9A9A9' },
    'crater': { label: 'Кратер', color: '#4B4B4B' },
    'standing_stones': { label: 'Группа высоких камней', color: '#808080' },
    'fallen_tree': { label: 'Поваленное дерево', color: '#8B4513' },
    'well': { label: 'Сухой колодец', color: '#5F9EA0' },
    'anthill': { label: 'Муравейник (огромный)', color: '#8B8682' },
    // Освещение
    'torch': { label: 'Факел на стене', color: '#FF4500' },
    'chandelier': { label: 'Канделябр (люстра)', color: '#DAA520' },
    'magic_lamp': { label: 'Магический светильник', color: '#FFFF00' },
    'bonfire': { label: 'Костёр', color: '#FF4500' },
    'oil_fire': { label: 'Лужа масла с пламенем', color: '#FF4500' },
    // Мелкий реквизит
    'flask': { label: 'Фляга / кувшин', color: '#A0522D' },
    'rope_coil': { label: 'Верёвка (бухта)', color: '#D2B48C' },
    'club': { label: 'Палка / дубина', color: '#8B4513' },
    'stone_chunk': { label: 'Камень (осколок)', color: '#808080' },
    'shield': { label: 'Щит брошенный', color: '#696969' },
    'lever': { label: 'Рычаг / кнопка', color: '#2F4F4F' },
    'gong': { label: 'Гонг', color: '#DAA520' },
    'drum': { label: 'Бубен / барабан', color: '#CD853F' },
    'coins': { label: 'Золотая монета (россыпь)', color: '#FFD700' },
    'ash': { label: 'Пепел / мел', color: '#D3D3D3' },
    'skull': { label: 'Череп', color: '#D3D3D3' },
    'candles': { label: 'Свечи', color: '#FFFF00' },
    'hand_mirror': { label: 'Зеркало ручное', color: '#C0C0C0' },
    'incense': { label: 'Ароматная палочка', color: '#FF8C00' },
    // Транспорт
    'field_catapult': { label: 'Катапульта полевая', color: '#8B4513' },
    'battering_ram': { label: 'Таран стенобитный', color: '#2F4F4F' },
    'ladder': { label: 'Стремянка', color: '#8B4513' },
    'scaffolding': { label: 'Леса строительные', color: '#8B4513' },
    'siege_tower': { label: 'Штурмовая башня', color: '#808080' },
    // Крупные сооружения
    'ruined_tower': { label: 'Башня (руина)', color: '#696969' },
    'stone_bridge': { label: 'Мост каменный', color: '#808080' },
    'water_wheel': { label: 'Водяное колесо', color: '#4682B4' },
    'millstones': { label: 'Жернова', color: '#808080' },
    'clockwork': { label: 'Часовой механизм', color: '#DAA520' },
    // Зоны эффектов
    'antimagic': { label: 'Зона антимагии', color: '#800080' },
    'slow_zone': { label: 'Зона замедления', color: '#00BFFF' },
    'haste_zone': { label: 'Зона ускорения', color: '#FF4500' },
    'darkness': { label: 'Зона тьмы', color: '#2F4F4F' },
    'stun_zone': { label: 'Зона оглушения', color: '#FFD700' },
    // Кастомизируемые
    'necrotic_altar': { label: 'Некротический алтарь', color: '#8B008B' },
    'crystal_ball': { label: 'Хрустальный шар', color: '#87CEEB' },
    'ice_wall': { label: 'Ледяная стена', color: '#AFEEEE' },
    'stone_hands': { label: 'Каменные руки', color: '#808080' },
    'root_web': { label: 'Паутина корней', color: '#8B4513' },
};

interface PlacedObject {
    id: string;
    type: string;
    x: number;
    y: number;
    width: number;
    height: number;
}

interface FigurePosition {
    x: number;
    y: number;
}

interface SceneData {
    rows: number;
    cols: number;
    cellSize: number;
    objects: PlacedObject[];
    figurePositions: Record<number, FigurePosition>;
    monsterIds: number[];
}

const STORAGE_KEY = 'battleScene';

export const BattleMap: React.FC = () => {
    const [rows, setRows] = useState(20);
    const [cols, setCols] = useState(20);
    const [cellSize] = useState(40);

    const stageRef = useRef<any>(null);
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [tool, setTool] = useState<'select' | 'place' | 'delete'>('select');
    const [selectedType, setSelectedType] = useState<string>('wall');
    const [placedObjects, setPlacedObjects] = useState<PlacedObject[]>([]);
    const [figurePositions, setFigurePositions] = useState<Record<number, FigurePosition>>({});
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });
    const [rowsInput, setRowsInput] = useState(String(rows));
    const [colsInput, setColsInput] = useState(String(cols));

    const selectedMonsters = useAppStore((state) => state.selectedMonsters);
    const setSelectedMonsters = useAppStore((state) => state.setSelectedMonsters);
    const removeFromCombat = useAppStore((state) => state.removeFromCombat);

    // Получение данных инициативы из стора
    const currentTurnIndex = useAppStore((state) => state.currentTurnIndex);
    const initiativeParticipants = useAppStore((state) => state.initiativeParticipants);

    const loadedRef = useRef(false);

    useEffect(() => {
        if (!loadedRef.current) {
            loadSceneInternal(true);
            loadedRef.current = true;
        }
    }, []);

    useEffect(() => {
        const occupied = new Set(
            Object.values(figurePositions).map((p) => `${Math.round(p.x / cellSize)},${Math.round(p.y / cellSize)}`)
        );
        const newPositions = { ...figurePositions };
        for (const monster of selectedMonsters) {
            if (!newPositions[monster.id]) {
                let placed = false;
                for (let row = 0; row < rows; row++) {
                    for (let col = 0; col < cols; col++) {
                        const key = `${col},${row}`;
                        if (!occupied.has(key)) {
                            const x = col * cellSize + cellSize / 2;
                            const y = row * cellSize + cellSize / 2;
                            newPositions[monster.id] = { x, y };
                            occupied.add(key);
                            placed = true;
                            break;
                        }
                    }
                    if (placed) break;
                }
                if (!placed) {
                    newPositions[monster.id] = { x: cellSize / 2, y: cellSize / 2 };
                }
            }
        }
        const ids = new Set(selectedMonsters.map((m) => m.id));
        for (const id of Object.keys(newPositions)) {
            if (!ids.has(Number(id))) {
                delete newPositions[Number(id)];
            }
        }
        setFigurePositions(newPositions);
    }, [selectedMonsters, rows, cols, cellSize]);

    const applyGridSize = () => {
        const newRows = parseInt(rowsInput);
        const newCols = parseInt(colsInput);
        if (isNaN(newRows) || isNaN(newCols) || newRows < 1 || newCols < 1) {
            setSnackbar({ open: true, message: 'Введите корректные числа', severity: 'error' });
            return;
        }
        setPlacedObjects([]);
        setFigurePositions({});
        setRows(newRows);
        setCols(newCols);
        setRowsInput(String(newRows));
        setColsInput(String(newCols));
    };

    const saveScene = () => {
        const data: SceneData = {
            rows,
            cols,
            cellSize,
            objects: placedObjects,
            figurePositions,
            monsterIds: selectedMonsters.map((m) => m.id),
        };
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            setSnackbar({ open: true, message: 'Сцена сохранена', severity: 'success' });
        } catch (e) {
            setSnackbar({ open: true, message: 'Ошибка сохранения', severity: 'error' });
        }
    };

    const loadSceneInternal = (silent: boolean = false) => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (!stored) {
                if (!silent) setSnackbar({ open: true, message: 'Нет сохранённой сцены', severity: 'error' });
                return;
            }
            const data: SceneData = JSON.parse(stored);
            setRows(data.rows || 20);
            setCols(data.cols || 20);
            setRowsInput(String(data.rows || 20));
            setColsInput(String(data.cols || 20));
            setPlacedObjects(data.objects || []);
            const monsterIds = data.monsterIds || [];
            const monstersToAdd: any[] = [];
            for (const id of monsterIds) {
                const monster = monsterService.getById(id);
                if (monster) monstersToAdd.push(monster);
            }
            setSelectedMonsters(monstersToAdd);
            const loadedPositions = data.figurePositions || {};
            const newPositions: Record<number, FigurePosition> = {};
            for (const monster of monstersToAdd) {
                if (loadedPositions[monster.id]) {
                    newPositions[monster.id] = loadedPositions[monster.id];
                }
            }
            setFigurePositions(newPositions);
            if (!silent) setSnackbar({ open: true, message: 'Сцена загружена', severity: 'success' });
        } catch (e) {
            if (!silent) setSnackbar({ open: true, message: 'Ошибка загрузки', severity: 'error' });
        }
    };

    const loadScene = () => loadSceneInternal(false);

    const handleWheel = (e: any) => {
        e.evt.preventDefault();
        const stage = stageRef.current;
        if (!stage) return;
        const oldScale = scale;
        const pointer = stage.getPointerPosition();
        if (!pointer) return;
        const mousePointTo = {
            x: (pointer.x - position.x) / oldScale,
            y: (pointer.y - position.y) / oldScale,
        };
        const newScale = Math.min(Math.max(oldScale + e.evt.deltaY * -0.001, 0.5), 3);
        setScale(newScale);
        const newPos = {
            x: pointer.x - mousePointTo.x * newScale,
            y: pointer.y - mousePointTo.y * newScale,
        };
        setPosition(newPos);
    };

    const handleDragMove = () => {
        const stage = stageRef.current;
        if (!stage) return;
        setPosition({
            x: stage.x(),
            y: stage.y(),
        });
    };

    const handleStageClick = (e: any) => {
        if (tool === 'select') return;
        e.evt.preventDefault();
        const stage = stageRef.current;
        if (!stage) return;
        const pointer = stage.getPointerPosition();
        if (!pointer) return;

        const x = (pointer.x - position.x) / scale;
        const y = (pointer.y - position.y) / scale;

        // Определяем клетку, в которой находится курсор (левый верхний угол)
        const col = Math.floor(x / cellSize);
        const row = Math.floor(y / cellSize);
        if (col < 0 || col >= cols || row < 0 || row >= rows) return;

        const centerX = col * cellSize + cellSize / 2;
        const centerY = row * cellSize + cellSize / 2;

        if (tool === 'delete') {
            const clickedObj = placedObjects.find(
                (obj) => Math.abs(obj.x - centerX) < cellSize / 2 && Math.abs(obj.y - centerY) < cellSize / 2
            );
            if (clickedObj) {
                setPlacedObjects((prev) => prev.filter((o) => o.id !== clickedObj.id));
            }
            return;
        }

        const newObj: PlacedObject = {
            id: `${Date.now()}-${Math.random()}`,
            type: selectedType,
            x: centerX,
            y: centerY,
            width: cellSize,
            height: cellSize,
        };
        setPlacedObjects((prev) => [...prev, newObj]);
    };


    // Определяем текущего участника и функцию подсветки
    const currentParticipant = currentTurnIndex !== null && currentTurnIndex < initiativeParticipants.length
        ? initiativeParticipants[currentTurnIndex]
        : null;

    const isFigureHighlighted = (fig: any) => {
        if (!currentParticipant) return false;
        // Если у участника есть monsterId, сравниваем с id монстра
        if (currentParticipant.monsterId !== null && currentParticipant.monsterId !== undefined) {
            return fig.id === currentParticipant.monsterId;
        }
        // Иначе сравниваем по имени (для игроков)
        return fig.name === currentParticipant.name;
    };

    const figures = selectedMonsters.map((m) => ({
        id: m.id,
        name: m.name,
        x: figurePositions[m.id]?.x ?? 0,
        y: figurePositions[m.id]?.y ?? 0,
        color: 'red',
        hp: m.hp,
        maxHp: m.hp,
    }));

    return (
        <Paper sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>
                Карта боя
            </Typography>

            <Box sx={{ mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                <ToggleButtonGroup
                    value={tool}
                    exclusive
                    onChange={(_e, newTool) => newTool && setTool(newTool)}
                    size="small"
                >
                    <ToggleButton value="select">Выбрать</ToggleButton>
                    <ToggleButton value="place">Разместить</ToggleButton>
                    <ToggleButton value="delete">Удалить</ToggleButton>
                </ToggleButtonGroup>

                {tool === 'place' && (
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel>Объект</InputLabel>
                        <Select
                            value={selectedType}
                            label="Объект"
                            onChange={(e) => setSelectedType(e.target.value)}
                        >
                            {Object.entries(OBJECTS_CATALOG).map(([type, { label }]) => (
                                <MenuItem key={type} value={type}>
                                    {label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                )}

                <TextField
                    label="Строки"
                    size="small"
                    type="number"
                    value={rowsInput}
                    onChange={(e) => setRowsInput(e.target.value)}
                    sx={{ width: 80 }}
                />
                <TextField
                    label="Столбцы"
                    size="small"
                    type="number"
                    value={colsInput}
                    onChange={(e) => setColsInput(e.target.value)}
                    sx={{ width: 80 }}
                />
                <Button variant="outlined" size="small" onClick={applyGridSize}>
                    Применить размер
                </Button>

                <Button variant="outlined" size="small" onClick={() => setPlacedObjects([])}>
                    Очистить объекты
                </Button>
                <Button variant="contained" size="small" onClick={saveScene}>
                    Сохранить сцену
                </Button>
                <Button variant="contained" size="small" onClick={loadScene}>
                    Загрузить сцену
                </Button>
            </Box>

            <Box
                sx={{
                    flex: 1,
                    border: '1px solid #ccc',
                    borderRadius: 1,
                    overflow: 'hidden',
                    position: 'relative',
                }}
            >
                <Stage
                    ref={stageRef}
                    width={window.innerWidth - 450}
                    height={window.innerHeight - 350}
                    onWheel={handleWheel}
                    draggable={tool === 'select'} // только в режиме выбора
                    onDragMove={handleDragMove}
                    onMouseDown={(e) => {
                        if (tool !== 'select') {
                            handleStageClick(e);
                        }
                    }}
                    x={position.x}
                    y={position.y}
                    scaleX={scale}
                    scaleY={scale}
                >
                    <Layer>
                        {[...Array(rows + 1)].map((_, i) => (
                            <Line
                                key={`h-${i}`}
                                points={[0, i * cellSize, cols * cellSize, i * cellSize]}
                                stroke="#ccc"
                                strokeWidth={1}
                            />
                        ))}
                        {[...Array(cols + 1)].map((_, i) => (
                            <Line
                                key={`v-${i}`}
                                points={[i * cellSize, 0, i * cellSize, rows * cellSize]}
                                stroke="#ccc"
                                strokeWidth={1}
                            />
                        ))}

                        {placedObjects.map((obj) => (
                            <Rect
                                key={obj.id}
                                x={obj.x - obj.width / 2}
                                y={obj.y - obj.height / 2}
                                width={obj.width}
                                height={obj.height}
                                fill={OBJECTS_CATALOG[obj.type]?.color || '#888'}
                                stroke="black"
                                strokeWidth={1}
                                draggable={tool === 'select'}
                                onDragMove={(e) => {
                                    const newX = Math.max(0, Math.min(e.target.x() + obj.width / 2, cols * cellSize));
                                    const newY = Math.max(0, Math.min(e.target.y() + obj.height / 2, rows * cellSize));
                                    e.target.x(newX - obj.width / 2);
                                    e.target.y(newY - obj.height / 2);
                                }}
                                onDragEnd={(e) => {
                                    const newX = e.target.x() + obj.width / 2;
                                    const newY = e.target.y() + obj.height / 2;
                                    setPlacedObjects((prev) =>
                                        prev.map((o) => (o.id === obj.id ? { ...o, x: newX, y: newY } : o))
                                    );
                                }}
                            />
                        ))}

                        {figures.map((fig) => {
                            const highlighted = isFigureHighlighted(fig);
                            return (
                                <React.Fragment key={fig.id}>
                                    <Circle
                                        x={fig.x}
                                        y={fig.y}
                                        radius={cellSize * 0.4}
                                        fill={fig.color}
                                        stroke="black"
                                        strokeWidth={2}
                                        draggable={tool === 'select'}
                                        onDragMove={(e) => {
                                            const newX = Math.max(0, Math.min(e.target.x(), cols * cellSize));
                                            const newY = Math.max(0, Math.min(e.target.y(), rows * cellSize));
                                            e.target.x(newX);
                                            e.target.y(newY);
                                        }}
                                        onDragEnd={(e) => {
                                            const newX = e.target.x();
                                            const newY = e.target.y();
                                            setFigurePositions((prev) => ({
                                                ...prev,
                                                [fig.id]: { x: newX, y: newY },
                                            }));
                                        }}
                                        onContextMenu={(e) => {
                                            e.evt.preventDefault();
                                            if (window.confirm(`Удалить ${fig.name} из боя?`)) {
                                                removeFromCombat(fig.id);
                                            }
                                        }}
                                    />
                                    {highlighted && (
                                        <Circle
                                            x={fig.x}
                                            y={fig.y}
                                            radius={cellSize * 0.45}
                                            stroke="gold"
                                            strokeWidth={3}
                                            listening={false}
                                        />
                                    )}
                                    <Text
                                        x={fig.x - 20}
                                        y={fig.y + 15}
                                        text={fig.name.slice(0, 5)}
                                        fontSize={12}
                                        fontFamily="Arial"
                                        fill="white"
                                    />
                                </React.Fragment>
                            );
                        })}
                    </Layer>
                </Stage>
            </Box>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Paper>
    );
};