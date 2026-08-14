// src/features/combat/CombatPanel.tsx
import React, { useState, useMemo } from 'react';
import {
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    TextField,
    Box,
    Chip,
    Stack,
    Alert,
} from '@mui/material';
import { useAppStore } from '../../shared/store/useAppStore';
import { monsterService } from '../../shared/services/monsterService';
import { CombatCalculator } from '../../shared/services/combatCalculator';
import { GenerateEncounterDialog } from './GenerateEncounterDialog';

export const CombatPanel: React.FC = () => {
    const selectedMonsters = useAppStore((state) => state.selectedMonsters);
    const addToCombat = useAppStore((state) => state.addToCombat);
    const removeFromCombat = useAppStore((state) => state.removeFromCombat);
    const removeAllFromCombat = useAppStore((state) => state.removeAllFromCombat);
    const partyLevels = useAppStore((state) => state.partyLevels);
    const setPartyLevels = useAppStore((state) => state.setPartyLevels);
    const activeModifiers = useAppStore((state) => state.activeModifiers);
    const toggleModifier = useAppStore((state) => state.toggleModifier);
    const clearModifiers = useAppStore((state) => state.clearModifiers);

    const [levelsInput, setLevelsInput] = useState(partyLevels.join(', '));
    const [result, setResult] = useState<{
        xpTotal: number;
        adjustedXp: number;
        difficulty: string;
        modifiersApplied: string[];
    } | null>(null);
    const [generateDialogOpen, setGenerateDialogOpen] = useState(false);

    // Группируем монстров по id и считаем количество
    const monsterCounts = useMemo(() => {
        const counts: Record<number, { monster: any; count: number }> = {};
        for (const m of selectedMonsters) {
            if (!counts[m.id]) {
                counts[m.id] = { monster: m, count: 0 };
            }
            counts[m.id].count += 1;
        }
        return Object.values(counts);
    }, [selectedMonsters]);

    // Модификаторы
    const modifierOptions = useMemo(() => {
        return monsterService.modifiers || [];
    }, []);

    const handleLevelsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLevelsInput(e.target.value);
        const parts = e.target.value.split(',').map((s) => s.trim());
        const nums = parts.filter((s) => s !== '').map(Number);
        if (nums.every((n) => !isNaN(n) && n > 0 && n <= 20)) {
            setPartyLevels(nums);
        }
    };

    const handleCalculate = () => {
        if (selectedMonsters.length === 0) {
            setResult(null);
            return;
        }
        const levels = partyLevels;
        if (levels.length === 0) {
            setResult({
                xpTotal: 0,
                adjustedXp: 0,
                difficulty: 'Нет данных (укажите уровни партии)',
                modifiersApplied: [],
            });
            return;
        }
        const modifiers = activeModifiers.map((m) => [m.name, m.multiplier] as [string, number]);
        const calcResult = CombatCalculator.calculate(selectedMonsters, { levels }, modifiers);
        setResult(calcResult);
    };

    return (
        <Paper sx={{ p: 2, height: '100%', overflow: 'auto' }}>
            <Typography variant="h5" gutterBottom>
                Управление боем
            </Typography>

            <Button
                variant="outlined"
                size="small"
                onClick={() => setGenerateDialogOpen(true)}
                sx={{ mb: 2 }}
            >
                Сгенерировать случайный бой
            </Button>

            {selectedMonsters.length === 0 ? (
                <Typography variant="body2" color="textSecondary" sx={{ my: 2 }}>
                    Нет монстров в бою. Добавьте их из бестиария или сгенерируйте случайный бой.
                </Typography>
            ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Имя</TableCell>
                                <TableCell>CR</TableCell>
                                <TableCell>XP</TableCell>
                                <TableCell>Кол-во</TableCell>
                                <TableCell align="right">Действия</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {monsterCounts.map(({ monster, count }) => (
                                <TableRow key={monster.id}>
                                    <TableCell>{monster.name}</TableCell>
                                    <TableCell>{monster.cr}</TableCell>
                                    <TableCell>{monster.xp}</TableCell>
                                    <TableCell>{count}</TableCell>
                                    <TableCell align="right">
                                        <Button size="small" onClick={() => addToCombat(monster)}>
                                            +
                                        </Button>
                                        <Button size="small" onClick={() => removeFromCombat(monster.id)} disabled={count === 0}>
                                            –
                                        </Button>
                                        <Button size="small" color="error" onClick={() => removeAllFromCombat(monster.id)}>
                                            ×
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <Box sx={{ mb: 2 }}>
                <TextField
                    label="Уровни игроков (через запятую)"
                    size="small"
                    fullWidth
                    value={levelsInput}
                    onChange={handleLevelsChange}
                    placeholder="например: 3, 5, 4"
                />
            </Box>

            <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                    Модификаторы сложности
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                    {modifierOptions.map((mod) => {
                        const active = activeModifiers.some((m) => m.name === mod.name);
                        return (
                            <Chip
                                key={mod.name}
                                label={`${mod.name} (×${mod.multiplier})`}
                                color={active ? 'primary' : 'default'}
                                onClick={() => toggleModifier({ name: mod.name, multiplier: mod.multiplier })}
                                size="small"
                                variant={active ? 'filled' : 'outlined'}
                            />
                        );
                    })}
                </Stack>
                {activeModifiers.length > 0 && (
                    <Button size="small" onClick={clearModifiers} sx={{ mt: 1 }}>
                        Очистить модификаторы
                    </Button>
                )}
            </Box>

            <Box sx={{ mb: 2 }}>
                <Button variant="contained" onClick={handleCalculate} disabled={selectedMonsters.length === 0}>
                    Рассчитать сложность
                </Button>
            </Box>

            {result && (
                <Alert severity="info" sx={{ whiteSpace: 'pre-line' }}>
                    <Typography variant="body2">
                        Суммарный XP: {result.xpTotal}
                        <br />
                        Скорректированный XP: {result.adjustedXp}
                        <br />
                        Сложность: {result.difficulty}
                        {result.modifiersApplied.length > 0 && (
                            <>
                                <br />
                                Модификаторы: {result.modifiersApplied.join(', ')}
                            </>
                        )}
                    </Typography>
                </Alert>
            )}

            <GenerateEncounterDialog
                open={generateDialogOpen}
                onClose={() => setGenerateDialogOpen(false)}
            />
        </Paper>
    );
};