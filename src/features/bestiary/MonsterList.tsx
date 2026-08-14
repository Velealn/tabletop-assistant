// src/features/bestiary/MonsterList.tsx
import React, { useState, useMemo } from 'react';
import { useAppStore } from '../../shared/store/useAppStore';
import { monsterService } from '../../shared/services/monsterService';
import {
    Paper,
    Typography,
    List,
    ListItem,
    ListItemText,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
    Button,
} from '@mui/material';

export const MonsterList: React.FC = () => {
    const monsters = useAppStore((state) => state.monsters);
    const selectedMonsters = useAppStore((state) => state.selectedMonsters);
    const addToCombat = useAppStore((state) => state.addToCombat);
    const removeFromCombat = useAppStore((state) => state.removeFromCombat);

    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('Все');
    const [biomeFilter, setBiomeFilter] = useState('Все');
    const [sort, setSort] = useState('Имя (А-Я)');

    const types = useMemo(() => ['Все', ...monsterService.getTypes()], [monsters]);
    const biomes = useMemo(() => ['Все', ...monsterService.getBiomes()], [monsters]);

    const filteredMonsters = useMemo(() => {
        let result = monsters;

        if (search) {
            result = result.filter((m) =>
                m.name.toLowerCase().includes(search.toLowerCase())
            );
        }
        if (typeFilter !== 'Все') {
            result = result.filter((m) => m.type === typeFilter);
        }
        if (biomeFilter !== 'Все') {
            result = result.filter((m) => m.biomes.includes(biomeFilter));
        }

        switch (sort) {
            case 'Имя (А-Я)':
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'Имя (Я-А)':
                result.sort((a, b) => b.name.localeCompare(a.name));
                break;
            case 'CR (возр.)':
                result.sort((a, b) => a.cr - b.cr);
                break;
            case 'CR (убыв.)':
                result.sort((a, b) => b.cr - a.cr);
                break;
            case 'XP (возр.)':
                result.sort((a, b) => a.xp - b.xp);
                break;
            case 'XP (убыв.)':
                result.sort((a, b) => b.xp - a.xp);
                break;
            default:
                break;
        }
        return result;
    }, [monsters, search, typeFilter, biomeFilter, sort]);

    const isInCombat = (id: number) => selectedMonsters.some((m) => m.id === id);

    return (
        <Paper sx={{ p: 2, height: '100%', overflow: 'auto' }}>
            <Typography variant="h6" gutterBottom>
                Бестиарий
            </Typography>

            <TextField
                fullWidth
                size="small"
                placeholder="Поиск..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ mb: 2 }}
            />

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                <FormControl size="small" sx={{ minWidth: 100, flex: 1 }}>
                    <InputLabel>Тип</InputLabel>
                    <Select
                        value={typeFilter}
                        label="Тип"
                        onChange={(e) => setTypeFilter(e.target.value)}
                    >
                        {types.map((t) => (
                            <MenuItem key={t} value={t}>
                                {t}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 100, flex: 1 }}>
                    <InputLabel>Среда</InputLabel>
                    <Select
                        value={biomeFilter}
                        label="Среда"
                        onChange={(e) => setBiomeFilter(e.target.value)}
                    >
                        {biomes.map((b) => (
                            <MenuItem key={b} value={b}>
                                {b}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 120, flex: 1 }}>
                    <InputLabel>Сортировка</InputLabel>
                    <Select
                        value={sort}
                        label="Сортировка"
                        onChange={(e) => setSort(e.target.value)}
                    >
                        <MenuItem value="Имя (А-Я)">Имя (А-Я)</MenuItem>
                        <MenuItem value="Имя (Я-А)">Имя (Я-А)</MenuItem>
                        <MenuItem value="CR (возр.)">CR (возр.)</MenuItem>
                        <MenuItem value="CR (убыв.)">CR (убыв.)</MenuItem>
                        <MenuItem value="XP (возр.)">XP (возр.)</MenuItem>
                        <MenuItem value="XP (убыв.)">XP (убыв.)</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            <List dense sx={{ maxHeight: 'calc(100vh - 350px)', overflow: 'auto' }}>
                {filteredMonsters.map((monster) => (
                    <ListItem
                        key={monster.id}
                        divider
                        sx={{
                            cursor: 'pointer',
                            bgcolor: isInCombat(monster.id) ? 'action.selected' : 'transparent',
                        }}
                        secondaryAction={
                            isInCombat(monster.id) ? (
                                <Button size="small" color="error" onClick={() => removeFromCombat(monster.id)}>
                                    -
                                </Button>
                            ) : (
                                <Button size="small" color="primary" onClick={() => addToCombat(monster)}>
                                    +
                                </Button>
                            )
                        }
                    >
                        <ListItemText
                            primary={monster.name}
                            secondary={`CR ${monster.cr} | HP ${monster.hp} | AC ${monster.ac}`}
                        />
                    </ListItem>
                ))}
                {filteredMonsters.length === 0 && (
                    <Typography variant="body2" color="textSecondary" sx={{ p: 2, textAlign: 'center' }}>
                        Нет монстров
                    </Typography>
                )}
            </List>
        </Paper>
    );
};
