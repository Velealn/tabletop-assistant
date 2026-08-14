// src/features/settings/SettingsTab.tsx
import { useState } from 'react';
import {
    Paper,
    Typography,
    FormControl,
    Select,
    MenuItem,
    Box,
    Switch,
    FormControlLabel,
    Button,
    Alert,
    Divider,
} from '@mui/material';
import { ExportService } from '../../shared/services/exportService';

const STORAGE_KEY_FONT = 'app_font_size';
const STORAGE_KEY_THEME = 'app_theme_mode';

export const SettingsTab = () => {
    const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>(
        (localStorage.getItem(STORAGE_KEY_FONT) as 'small' | 'medium' | 'large') || 'medium'
    );
    const [themeMode, setThemeMode] = useState<'light' | 'dark'>(
        (localStorage.getItem(STORAGE_KEY_THEME) as 'light' | 'dark') || 'light'
    );
    const [saved, setSaved] = useState(false);
    const [importError, setImportError] = useState<string | null>(null);
    const [importSuccess, setImportSuccess] = useState(false);

    const handleSave = () => {
        localStorage.setItem(STORAGE_KEY_FONT, fontSize);
        localStorage.setItem(STORAGE_KEY_THEME, themeMode);
        window.dispatchEvent(new Event('settingsChanged'));
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleExport = () => {
        const data = ExportService.exportAll();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'dnd_backup.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const content = ev.target?.result;
                if (typeof content === 'string') {
                    if (window.confirm('Импорт перезапишет все текущие данные. Продолжить?')) {
                        ExportService.importAll(content);
                        setImportSuccess(true);
                        setImportError(null);
                        setTimeout(() => setImportSuccess(false), 3000);
                        // Перезагружаем страницу, чтобы обновить все компоненты
                        window.location.reload();
                    }
                }
            } catch (e: any) {
                setImportError(e.message || 'Ошибка импорта');
                setTimeout(() => setImportError(null), 5000);
            }
        };
        reader.readAsText(file);
        // Сброс input, чтобы можно было загрузить тот же файл повторно
        event.target.value = '';
    };

    return (
        <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h5" gutterBottom>
                Настройки
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 400 }}>
                <FormControl fullWidth>
                    <Select
                        value={fontSize}
                        onChange={(e) => setFontSize(e.target.value as 'small' | 'medium' | 'large')}
                        displayEmpty
                    >
                        <MenuItem value="small">Мелкий</MenuItem>
                        <MenuItem value="medium">Средний</MenuItem>
                        <MenuItem value="large">Крупный</MenuItem>
                    </Select>
                </FormControl>

                <FormControlLabel
                    control={
                        <Switch
                            checked={themeMode === 'dark'}
                            onChange={(e) => setThemeMode(e.target.checked ? 'dark' : 'light')}
                        />
                    }
                    label="Тёмная тема"
                />

                <Button variant="contained" onClick={handleSave} sx={{ alignSelf: 'flex-start' }}>
                    Сохранить настройки
                </Button>

                {saved && (
                    <Alert severity="success" sx={{ mt: 1 }}>
                        Настройки сохранены!
                    </Alert>
                )}

                <Divider sx={{ my: 2 }} />

                <Typography variant="h6" gutterBottom>
                    Управление данными
                </Typography>

                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Button variant="outlined" onClick={handleExport}>
                        Экспорт данных
                    </Button>
                    <Button variant="outlined" component="label">
                        Импорт данных
                        <input
                            type="file"
                            accept=".json"
                            hidden
                            onChange={handleImport}
                        />
                    </Button>
                </Box>

                {importError && (
                    <Alert severity="error" sx={{ mt: 1 }}>
                        {importError}
                    </Alert>
                )}

                {importSuccess && (
                    <Alert severity="success" sx={{ mt: 1 }}>
                        Данные импортированы! Страница будет перезагружена.
                    </Alert>
                )}
            </Box>
        </Paper>
    );
};