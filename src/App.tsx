// src/App.tsx
import { useState, useEffect } from 'react';
import { Container, Grid, Box, Tab, Tabs, ThemeProvider, Fade } from '@mui/material';
import { MonsterList } from './features/bestiary/MonsterList';
import { CombatPanel } from './features/combat/CombatPanel';
import { BattleMap } from './features/battleMap/BattleMap';
import { InitiativeTab } from './features/initiative/InitiativeTab';
import { LootTab } from './features/loot/LootTab';
import { SettingsTab } from './features/settings/SettingsTab';
import { useAppStore } from './shared/store/useAppStore';
import { getTheme } from './theme';

const STORAGE_KEY_FONT = 'app_font_size';
const STORAGE_KEY_THEME = 'app_theme_mode';

function TabPanel({ children, value, index }: any) {
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            style={{
                height: 'calc(100vh - 80px)',
                display: value === index ? 'block' : 'none',
            }}
        >
            <Fade in={value === index} timeout={300}>
                <div style={{ height: '100%' }}>
                    {children}
                </div>
            </Fade>
        </div>
    );
}

function App() {
    const [tab, setTab] = useState(0);
    const loadMonsters = useAppStore((state) => state.loadMonsters);

    const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>(
        (localStorage.getItem(STORAGE_KEY_FONT) as 'small' | 'medium' | 'large') || 'medium'
    );
    const [themeMode, setThemeMode] = useState<'light' | 'dark'>(
        (localStorage.getItem(STORAGE_KEY_THEME) as 'light' | 'dark') || 'light'
    );

    useEffect(() => {
        loadMonsters();
    }, [loadMonsters]);

    useEffect(() => {
        const handleSettingsChange = () => {
            const newFont = (localStorage.getItem(STORAGE_KEY_FONT) as 'small' | 'medium' | 'large') || 'medium';
            const newTheme = (localStorage.getItem(STORAGE_KEY_THEME) as 'light' | 'dark') || 'light';
            setFontSize(newFont);
            setThemeMode(newTheme);
        };
        window.addEventListener('settingsChanged', handleSettingsChange);
        return () => window.removeEventListener('settingsChanged', handleSettingsChange);
    }, []);

    const theme = getTheme(themeMode, fontSize);

    return (
        <ThemeProvider theme={theme}>
            <Container maxWidth="xl" sx={{ height: '100vh', py: 2 }}>
                <Grid container spacing={2} sx={{ height: '100%' }}>
                    <Grid item xs={12} md={4}>
                        <MonsterList />
                    </Grid>
                    <Grid item xs={12} md={8} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                            <Tabs value={tab} onChange={(_, newVal) => setTab(newVal)}>
                                <Tab label="Управление боем" />
                                <Tab label="Карта боя" />
                                <Tab label="Инициатива" />
                                <Tab label="Лут" />
                                <Tab label="Настройки" />
                            </Tabs>
                        </Box>

                        <TabPanel value={tab} index={0}>
                            <CombatPanel />
                        </TabPanel>
                        <TabPanel value={tab} index={1}>
                            <BattleMap />
                        </TabPanel>
                        <TabPanel value={tab} index={2}>
                            <InitiativeTab />
                        </TabPanel>
                        <TabPanel value={tab} index={3}>
                            <LootTab />
                        </TabPanel>
                        <TabPanel value={tab} index={4}>
                            <SettingsTab />
                        </TabPanel>
                    </Grid>
                </Grid>
            </Container>
        </ThemeProvider>
    );
}

export default App;