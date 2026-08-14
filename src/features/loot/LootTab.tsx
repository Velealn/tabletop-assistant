// src/features/loot/LootTab.tsx
import { useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    Button,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tab,
    Tabs,
    List,
    ListItem,
    ListItemText,
    IconButton,
    Tooltip,
    Alert,
    Switch,
    FormControlLabel,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useAppStore } from '../../shared/store/useAppStore';
import { LootService } from '../../shared/services/lootService';
import { HistoryDialog } from './HistoryDialog';

const CLASSES = [
    'варвар', 'бард', 'жрец', 'друид', 'воин', 'монах',
    'паладин', 'следопыт', 'плут', 'чародей', 'колдун', 'волшебник'
];

function TabPanel({ children, value, index }: any) {
    return (
        <div role="tabpanel" hidden={value !== index} style={{ paddingTop: 16 }}>
            {value === index && children}
        </div>
    );
}

export const LootTab = () => {
    const selectedMonsters = useAppStore((state) => state.selectedMonsters);
    const addLootRecord = useAppStore((state) => state.addLootRecord);

    const [tabValue, setTabValue] = useState(0);
    const [selectedMonsterName, setSelectedMonsterName] = useState<string>('');
    const [d20Roll, setD20Roll] = useState<string>('0');
    const [battleLoot, setBattleLoot] = useState<string[]>([]);
    const [error, setError] = useState<string>('');

    const [characters, setCharacters] = useState<{ class: string; level: number }[]>([
        { class: 'воин', level: 1 },
    ]);
    const [charCount, setCharCount] = useState(1);
    const [chestD20, setChestD20] = useState<string>('0');
    const [chestGold, setChestGold] = useState<number>(0);
    const [chestArtifacts, setChestArtifacts] = useState<{ name: string; rarity: string; classes?: string[] }[]>([]);
    const [useClasses, setUseClasses] = useState(true);
    const [chestError, setChestError] = useState<string>('');
    const [historyOpen, setHistoryOpen] = useState(false);

    const handleMonsterSelect = (name: string) => {
        setSelectedMonsterName(name);
    };

    const generateBattleLoot = () => {
        setError('');
        const monster = selectedMonsters.find(m => m.name === selectedMonsterName);
        if (!monster) {
            setError('Выберите монстра из списка.');
            return;
        }
        const roll = parseInt(d20Roll);
        if (isNaN(roll) || roll < 0 || roll > 20) {
            setError('Введите число от 0 до 20 (0 – случайный бросок).');
            return;
        }
        const finalRoll = roll === 0 ? Math.floor(Math.random() * 20) + 1 : roll;

        if (finalRoll === 1 && Math.random() < 0.3) {
            const trapType = Math.random() < 0.5 ? 'Мимик' : 'Ловушка';
            setBattleLoot([`⚠️ ВНИМАНИЕ! Вы наткнулись на ${trapType}! Никакого лута.`]);
            return;
        }

        const items = LootService.generateFromMonster(monster, finalRoll);
        addLootRecord({
            monster: monster.name,
            d20Roll: finalRoll,
            items: items,
        });

        const display = [`Монстр: ${monster.name}`, `Бросок d20: ${finalRoll}`];
        if (finalRoll === 20) display.push('★ КРИТИЧЕСКИЙ УСПЕХ! Лут улучшен!');
        else if (finalRoll <= 5) display.push('☹ Неудачный бросок, лут скудный.');
        display.push('Предметы:');
        display.push(...items.map(item => `- ${item}`));
        setBattleLoot(display);
    };

    const handleCharCountChange = (count: number) => {
        if (count < 1) count = 1;
        if (count > 20) count = 20;
        setCharCount(count);
        const newChars = Array.from({ length: count }, (_, i) => ({
            class: characters[i]?.class || 'воин',
            level: characters[i]?.level || 1,
        }));
        setCharacters(newChars);
    };

    const addCharacter = () => {
        setCharacters([...characters, { class: 'воин', level: 1 }]);
        setCharCount(characters.length + 1);
    };

    const removeCharacter = (index: number) => {
        const newChars = [...characters];
        newChars.splice(index, 1);
        setCharacters(newChars);
        setCharCount(newChars.length);
    };

    const updateCharacter = (index: number, field: 'class' | 'level', value: string | number) => {
        const newChars = [...characters];
        if (field === 'class') {
            newChars[index].class = value as string;
        } else {
            newChars[index].level = value as number;
        }
        setCharacters(newChars);
    };

    const generateChestLoot = () => {
        setChestError('');
        if (characters.length === 0) {
            setChestError('Добавьте хотя бы одного персонажа.');
            return;
        }
        const roll = parseInt(chestD20);
        if (isNaN(roll) || roll < 0 || roll > 20) {
            setChestError('Введите число от 0 до 20 (0 – случайный бросок).');
            return;
        }
        const finalRoll = roll === 0 ? Math.floor(Math.random() * 20) + 1 : roll;

        if (finalRoll === 1 && Math.random() < 0.3) {
            setChestGold(0);
            setChestArtifacts([]);
            setChestError('⚠️ Сундук оказался ловушкой! Никакого лута.');
            return;
        }

        const result = LootService.generateChestLoot(characters, finalRoll, useClasses);
        addLootRecord({
            monster: 'Сундук',
            d20Roll: finalRoll,
            items: [
                `${result.gold} з.м.`,
                ...result.artifacts.map(a => `${a.name} (${a.rarity})`)
            ],
        });

        setChestGold(result.gold);
        setChestArtifacts(result.artifacts);
    };

    return (
        <Paper sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5" gutterBottom>
                    Генератор лута
                </Typography>
                <Button variant="outlined" onClick={() => setHistoryOpen(true)}>
                    История
                </Button>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={tabValue} onChange={(_, newVal) => setTabValue(newVal)}>
                    <Tab label="Из боя" />
                    <Tab label="Из сундука" />
                </Tabs>
            </Box>

            <TabPanel value={tabValue} index={0}>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', height: '100%' }}>
                    <Box sx={{ flex: '1 1 200px', minWidth: 150 }}>
                        <Typography variant="subtitle1" gutterBottom>
                            Монстры в бою
                        </Typography>
                        <List dense sx={{ maxHeight: 300, overflow: 'auto', border: '1px solid #ddd', borderRadius: 1 }}>
                            {selectedMonsters.map((m, idx) => (
                                <ListItem
                                    key={idx}
                                    sx={{
                                        cursor: 'pointer',
                                        bgcolor: m.name === selectedMonsterName ? 'action.selected' : 'transparent',
                                    }}
                                    onClick={() => handleMonsterSelect(m.name)}
                                >
                                    <ListItemText primary={m.name} secondary={`CR ${m.cr}`} />
                                </ListItem>
                            ))}
                            {selectedMonsters.length === 0 && (
                                <ListItem>
                                    <ListItemText primary="Нет монстров в бою" />
                                </ListItem>
                            )}
                        </List>
                    </Box>

                    <Box sx={{ flex: '1 1 300px' }}>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                            <TextField
                                label="Бросок d20 (0 – случайный)"
                                size="small"
                                type="number"
                                value={d20Roll}
                                onChange={(e) => setD20Roll(e.target.value)}
                                sx={{ width: 150 }}
                            />
                            <Button variant="contained" onClick={generateBattleLoot}>
                                Сгенерировать лут
                            </Button>
                        </Box>
                        {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
                        {battleLoot.length > 0 && (
                            <Paper variant="outlined" sx={{ mt: 2, p: 2, maxHeight: 300, overflow: 'auto' }}>
                                {battleLoot.map((line, i) => (
                                    <Typography key={i} variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                                        {line}
                                    </Typography>
                                ))}
                            </Paper>
                        )}
                    </Box>
                </Box>
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                        <Typography variant="subtitle2">Количество персонажей:</Typography>
                        <TextField
                            size="small"
                            type="number"
                            value={charCount}
                            onChange={(e) => handleCharCountChange(parseInt(e.target.value) || 1)}
                            sx={{ width: 80 }}
                        />
                        <Button variant="outlined" onClick={addCharacter}>
                            Добавить персонажа
                        </Button>
                    </Box>

                    <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 250, overflow: 'auto' }}>
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell>№</TableCell>
                                    <TableCell>Класс</TableCell>
                                    <TableCell>Уровень</TableCell>
                                    <TableCell>Действия</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {characters.map((char, idx) => (
                                    <TableRow key={idx}>
                                        <TableCell>{idx + 1}</TableCell>
                                        <TableCell>
                                            <TextField
                                                size="small"
                                                select
                                                value={char.class}
                                                onChange={(e) => updateCharacter(idx, 'class', e.target.value)}
                                                sx={{ width: 120 }}
                                                SelectProps={{ native: true }}
                                            >
                                                {CLASSES.map(cls => (
                                                    <option key={cls} value={cls}>{cls}</option>
                                                ))}
                                            </TextField>
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                size="small"
                                                type="number"
                                                value={char.level}
                                                onChange={(e) => updateCharacter(idx, 'level', parseInt(e.target.value) || 1)}
                                                sx={{ width: 70 }}
                                                inputProps={{ min: 1, max: 20 }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Tooltip title="Удалить">
                                                <IconButton size="small" onClick={() => removeCharacter(idx)} disabled={characters.length <= 1}>
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <FormControlLabel
                        control={
                            <Switch
                                checked={useClasses}
                                onChange={(e) => setUseClasses(e.target.checked)}
                            />
                        }
                        label="Учитывать классы персонажей"
                    />

                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                        <TextField
                            label="Бросок d20 (0 – случайный)"
                            size="small"
                            type="number"
                            value={chestD20}
                            onChange={(e) => setChestD20(e.target.value)}
                            sx={{ width: 150 }}
                        />
                        <Button variant="contained" onClick={generateChestLoot}>
                            Сгенерировать лут сундука
                        </Button>
                    </Box>

                    {chestError && <Alert severity="error">{chestError}</Alert>}

                    {(chestGold > 0 || chestArtifacts.length > 0) && (
                        <Paper variant="outlined" sx={{ p: 2, maxHeight: 250, overflow: 'auto' }}>
                            <Typography variant="body2">
                                Золото: {chestGold} з.м.
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                                Артефакты:
                            </Typography>
                            {chestArtifacts.length > 0 ? (
                                chestArtifacts.map((art, i) => (
                                    <Typography key={i} variant="body2">
                                        - {art.name} (редкость: {art.rarity})
                                        {art.classes && art.classes.length > 0 && `, классы: ${art.classes.join(', ')}`}
                                    </Typography>
                                ))
                            ) : (
                                <Typography variant="body2" color="textSecondary">
                                    Артефактов не выпало.
                                </Typography>
                            )}
                        </Paper>
                    )}
                </Box>
            </TabPanel>

            <HistoryDialog open={historyOpen} onClose={() => setHistoryOpen(false)} />
        </Paper>
    );
};