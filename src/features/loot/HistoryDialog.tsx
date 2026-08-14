// src/features/loot/HistoryDialog.tsx
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography } from '@mui/material';
import { useAppStore } from '../../shared/store/useAppStore';

interface HistoryDialogProps {
    open: boolean;
    onClose: () => void;
}

export const HistoryDialog = ({ open, onClose }: HistoryDialogProps) => {
    // Здесь мы будем хранить историю в сторе. Пока используем локальный стейт, но лучше вынести в глобальный стор.
    // Для демонстрации создадим временный массив (позже заменим на реальный из стора).
    const history = useAppStore((state) => state.lootHistory || []);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>История лута</DialogTitle>
            <DialogContent>
                {history.length === 0 ? (
                    <Typography variant="body2" color="textSecondary" sx={{ py: 2, textAlign: 'center' }}>
                        История пуста
                    </Typography>
                ) : (
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Дата</TableCell>
                                    <TableCell>Монстр</TableCell>
                                    <TableCell>Бросок d20</TableCell>
                                    <TableCell>Предметы</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {history.map((record, idx) => (
                                    <TableRow key={idx}>
                                        <TableCell>{record.timestamp}</TableCell>
                                        <TableCell>{record.monster}</TableCell>
                                        <TableCell>{record.d20Roll}</TableCell>
                                        <TableCell>{record.items.join(', ')}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Закрыть</Button>
            </DialogActions>
        </Dialog>
    );
};