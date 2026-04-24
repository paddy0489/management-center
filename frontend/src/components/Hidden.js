import React from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

const breakpointQueries = {
    xsDown: (theme) => theme.breakpoints.down('xs'),
    smDown: (theme) => theme.breakpoints.down('sm'),
    mdDown: (theme) => theme.breakpoints.down('md'),
    lgDown: (theme) => theme.breakpoints.down('lg'),
    xlDown: (theme) => theme.breakpoints.down('xl'),
    xsUp: (theme) => theme.breakpoints.up('xs'),
    smUp: (theme) => theme.breakpoints.up('sm'),
    mdUp: (theme) => theme.breakpoints.up('md'),
    lgUp: (theme) => theme.breakpoints.up('lg'),
    xlUp: (theme) => theme.breakpoints.up('xl'),
};

export default function Hidden({ children, ...props }) {
    const theme = useTheme();

    for (const [key, getQuery] of Object.entries(breakpointQueries)) {
        if (props[key]) {
            const matched = useMediaQuery(getQuery(theme));
            return matched ? null : <>{children}</>;
        }
    }

    return <>{children}</>;
}
