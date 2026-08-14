// src/features/initiative/InitiativeTab.tsx
import React, { useState } from 'react';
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
} from '@mui/material';
import { useAppStore } from '../../shared/store/useAppStore';

export const InitiativeTab: React.FC = () => {
    const participants = useAppStore((state) => state.initiativeParticipants);
    const currentTurnIndex = useAppStore((state) => state.currentTurnIndex);
    const addInitiativeParticipant = useAppStore((state) => state.addInitiativeParticipant);
    const removeInitiativeParticipant = useAppStore((state) => state.removeInitiativeParticipant);
    const rollAllInitiative = useAppStore((state) => state.rollAllInitiative);
    const nextTurn = useAppStore((state) => state.nextTurn);
    const prevTurn = useAppStore((state) => state.prevTurn);
    const resetTurn = useAppStore((state) => state.resetTurn);
    const addParticipantWithAdvantage = useAppStore((state) => state.addParticipantWithAdvantage);

    const [newName, setNewName] = useState('');
    const [newDexMod, setNewDexMod] = useState('0');
    const [isPlayer] = useState(true);
    const [advantageName, setAdvantageName] = useState('');
    const [advantageDex, setAdvantageDex] = useState('0');

    const handleAdd = () => {
        if (!newName.trim()) return;
        const dex = parseInt(newDexMod);
        if (isNaN(dex)) return;
        addInitiativeParticipant({
            name: newName.trim(),
            dexMod: dex,
            isPlayer: isPlayer,
            monsterId: null,
        });
        setNewName('');
        setNewDexMod('0');
    };

    const handleAddWithAdvantage = () => {
        if (!advantageName.trim()) return;
        const dex = parseInt(advantageDex);
        if (isNaN(dex)) return;
        addParticipantWithAdvantage(advantageName.trim(), dex);
        setAdvantageName('');
        setAdvantageDex('0');
    };

    return (
        <Paper sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h5" gutterBottom>
                Инициатива
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                <TextField
                    label="Имя"
                    size="small"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    sx={{ width: 120 }}
                />
                <TextField
                    label="Мод ловк."
                    size="small"
                    type="number"
                    value={newDexMod}
                    onChange={(e) => setNewDexMod(e.target.value)}
                    sx={{ width: 80 }}
                />
                <Button variant="outlined" onClick={handleAdd}>
                    Добавить
                </Button>
                <Button variant="contained" onClick={rollAllInitiative}>
                    Бросить инициативу
                </Button>
                <Button variant="outlined" onClick={resetTurn}>
                    Сбросить ход
                </Button>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2, alignItems: 'center' }}>
                <Typography variant="subtitle2">Добавить с преимуществом:</Typography>
                <TextField
                    label="Имя"
                    size="small"
                    value={advantageName}
                    onChange={(e) => setAdvantageName(e.target.value)}
                    sx={{ width: 120 }}
                />
                <TextField
                    label="Мод ловк."
                    size="small"
                    type="number"
                    value={advantageDex}
                    onChange={(e) => setAdvantageDex(e.target.value)}
                    sx={{ width: 80 }}
                />
                <Button variant="contained" color="secondary" onClick={handleAddWithAdvantage}>
                    Добавить с преимуществом
                </Button>
            </Box>

            <TableContainer component={Paper} variant="outlined" sx={{ flex: 1, overflow: 'auto' }}>
                <Table size="small" stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell>#</TableCell>
                            <TableCell>Имя</TableCell>
                            <TableCell>Мод</TableCell>
                            <TableCell>Бросок (d20)</TableCell>
                            <TableCell>Результат</TableCell>
                            <TableCell>Статус</TableCell>
                            <TableCell>Действия</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {participants.map((p, index) => {
                            const isCurrent = currentTurnIndex === index;
                            return (
                                <TableRow
                                    key={p.id}
                                    sx={{
                                        backgroundColor: isCurrent ? 'rgba(255, 215, 0, 0.2)' : 'inherit',
                                    }}
                                >
                                    <TableCell>{index + 1}</TableCell>
                                    <TableCell>{p.name}</TableCell>
                                    <TableCell>{p.dexMod >= 0 ? `+${p.dexMod}` : p.dexMod}</TableCell>
                                    <TableCell>
                                        {p.roll !== null ? (
                                            <>
                                                {p.isNatural20 && '⭐ '}
                                                {p.roll - p.dexMod}
                                                {p.isNatural1 && ' 💀'}
                                            </>
                                        ) : (
                                            '-'
                                        )}
                                    </TableCell>
                                    <TableCell>{p.roll !== null ? p.roll : '-'}</TableCell>
                                    <TableCell>{isCurrent ? '► ХОДИТ' : ''}</TableCell>
                                    <TableCell>
                                        <Button
                                            size="small"
                                            color="error"
                                            onClick={() => removeInitiativeParticipant(p.id)}
                                        >
                                            Удалить
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                        {participants.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
                                    Нет участников
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                <Button variant="outlined" onClick={prevTurn}>
                    ◀ Предыдущий
                </Button>
                <Button variant="contained" onClick={nextTurn}>
                    Следующий ▶
                </Button>
                <Button variant="outlined" onClick={resetTurn}>
                    Сбросить
                </Button>
            </Box>
        </Paper>
    );
};