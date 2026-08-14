// src/theme.ts
import { createTheme } from '@mui/material/styles';

export const getTheme = (mode: 'light' | 'dark', fontSize: 'small' | 'medium' | 'large') => {
    const fontSizes = {
        small: 12,
        medium: 14,
        large: 16,
    };

    return createTheme({
        palette: {
            mode: mode,
        },
        typography: {
            fontSize: fontSizes[fontSize] || 14,
        },
        shape: {
            borderRadius: 8,
        },
        components: {
            MuiButton: {
                styleOverrides: {
                    root: {
                        textTransform: 'none',
                        borderRadius: 8,
                    },
                },
            },
            MuiPaper: {
                styleOverrides: {
                    root: {
                        borderRadius: 8,
                    },
                },
            },
            MuiTableCell: {
                styleOverrides: {
                    root: {
                        padding: '8px 12px',
                    },
                },
            },
            MuiTab: {
                styleOverrides: {
                    root: {
                        textTransform: 'none',
                        minWidth: 80,
                    },
                },
            },
        },
    });
};