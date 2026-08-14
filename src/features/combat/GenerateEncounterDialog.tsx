// src/features/combat/GenerateEncounterDialog.tsx
import React, { useState, useMemo } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormControlLabel,
    Checkbox,
    Box,
    Alert,
    Stack,
} from '@mui/material';
import { useAppStore } from '../../shared/store/useAppStore';
import { monsterService } from '../../shared/services/monsterService';
import { CombatCalculator } from '../../shared/services/combatCalculator';
import { Monster } from '../../shared/types';

interface GenerateEncounterDialogProps {
    open: boolean;
    onClose: () => void;
}

export const GenerateEncounterDialog: React.FC<GenerateEncounterDialogProps> = ({
    open,
    onClose,
}) => {
    const monsters = useAppStore((state) => state.monsters);
    const partyLevels = useAppStore((state) => state.partyLevels);
    const activeModifiers = useAppStore((state) => state.activeModifiers);
    const addToCombat = useAppStore((state) => state.addToCombat);

    const [difficulty, setDifficulty] = useState('Medium');
    const [minCount, setMinCount] = useState(1);
    const [maxCount, setMaxCount] = useState(6);
    const [typeFilter, setTypeFilter] = useState('Все');
    const [biomeFilter, setBiomeFilter] = useState('Все');
    const [excludeNPCs, setExcludeNPCs] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const types = useMemo(() => ['Все', ...monsterService.getTypes()], [monsters]);
    const biomes = useMemo(() => ['Все', ...monsterService.getBiomes()], [monsters]);

    const handleGenerate = () => {
        setError(null);
        setLoading(true);

        if (partyLevels.length === 0) {
            setError('Укажите уровни игроков в главном окне.');
            setLoading(false);
            return;
        }

        const levels = partyLevels;
        const modifiers = activeModifiers.map((m) => [m.name, m.multiplier] as [string, number]);

        let available = [...monsters];
        if (excludeNPCs) {
            available = available.filter((m) => !m.biomes.some((b) => b.toLowerCase().includes('нип')));
        }
        if (typeFilter !== 'Все') {
            available = available.filter((m) => m.type === typeFilter);
        }
        if (biomeFilter !== 'Все') {
            available = available.filter((m) => m.biomes.includes(biomeFilter));
        }

        if (available.length === 0) {
            setError('Нет монстров, соответствующих фильтрам.');
            setLoading(false);
            return;
        }

        const generated = generateEncounter(available, levels, difficulty, minCount, maxCount, modifiers);
        setLoading(false);

        if (generated) {
            for (const monster of generated) {
                addToCombat(monster);
            }
            onClose();
        } else {
            setError('Не удалось подобрать подходящий набор монстров. Попробуйте изменить параметры.');
        }
    };

    const generateEncounter = (
        pool: Monster[],
        levels: number[],
        difficulty: string,
        minCount: number,
        maxCount: number,
        modifiers: [string, number][]
    ): Monster[] | null => {
        const targetAdjusted = CombatCalculator.getTargetXp(
            { levels },
            difficulty as 'Easy' | 'Medium' | 'Hard' | 'Deadly'
        );
        if (targetAdjusted === 0) return null;

        const tryGenerate = (toleranceLow: number, toleranceHigh: number): Monster[] | null => {
            for (let attempt = 0; attempt < 300; attempt++) {
                const count = Math.floor(Math.random() * (maxCount - minCount + 1)) + minCount;
                let multiplier = 1.0;
                if (count === 1) multiplier = 1.0;
                else if (count === 2) multiplier = 1.5;
                else if (count <= 6) multiplier = 2.0;
                else if (count <= 10) multiplier = 2.5;
                else if (count <= 14) multiplier = 3.0;
                else multiplier = 4.0;

                let modProduct = 1.0;
                for (const [, mod] of modifiers) {
                    modProduct *= mod;
                }
                const baseTarget = targetAdjusted / (multiplier * modProduct);

                const selected: Monster[] = [];
                let totalXp = 0;
                const shuffled = [...pool].sort(() => Math.random() - 0.5);

                for (const monster of shuffled) {
                    if (selected.length >= count) break;
                    if (totalXp >= baseTarget * toleranceLow) break;
                    selected.push(monster);
                    totalXp += monster.xp;
                }

                if (selected.length < minCount || selected.length > maxCount) continue;

                const result = CombatCalculator.calculate(
                    selected,
                    { levels },
                    modifiers.map(([name, mod]) => [name, mod] as [string, number])
                );

                if (result.adjustedXp >= targetAdjusted * toleranceLow && result.adjustedXp <= targetAdjusted * toleranceHigh) {
                    return selected;
                }
            }
            return null;
        };

        let result = tryGenerate(0.8, 1.2);
        if (result) return result;
        result = tryGenerate(0.65, 1.35);
        if (result) return result;
        return null;
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Генерация случайного боя</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Сложность</InputLabel>
                        <Select value={difficulty} label="Сложность" onChange={(e) => setDifficulty(e.target.value)}>
                            <MenuItem value="Easy">Easy</MenuItem>
                            <MenuItem value="Medium">Medium</MenuItem>
                            <MenuItem value="Hard">Hard</MenuItem>
                            <MenuItem value="Deadly">Deadly</MenuItem>
                        </Select>
                    </FormControl>

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            label="Мин. кол-во"
                            type="number"
                            size="small"
                            value={minCount}
                            onChange={(e) => setMinCount(Math.max(1, Number(e.target.value)))}
                            fullWidth
                        />
                        <TextField
                            label="Макс. кол-во"
                            type="number"
                            size="small"
                            value={maxCount}
                            onChange={(e) => setMaxCount(Math.max(minCount, Number(e.target.value)))}
                            fullWidth
                        />
                    </Box>

                    <FormControl fullWidth size="small">
                        <InputLabel>Тип монстров</InputLabel>
                        <Select value={typeFilter} label="Тип монстров" onChange={(e) => setTypeFilter(e.target.value)}>
                            {types.map((t) => (
                                <MenuItem key={t} value={t}>
                                    {t}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth size="small">
                        <InputLabel>Среда обитания</InputLabel>
                        <Select value={biomeFilter} label="Среда обитания" onChange={(e) => setBiomeFilter(e.target.value)}>
                            {biomes.map((b) => (
                                <MenuItem key={b} value={b}>
                                    {b}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControlLabel
                        control={<Checkbox checked={excludeNPCs} onChange={(e) => setExcludeNPCs(e.target.checked)} />}
                        label="Исключать НИПов"
                    />

                    {error && (
                        <Alert severity="error">
                            {error}
                        </Alert>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button onClick={handleGenerate} variant="contained" disabled={loading}>
                    {loading ? 'Генерация...' : 'Сгенерировать'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};