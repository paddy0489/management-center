import React from 'react';

import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';

const WaitDialog = ({ open, title, message, handleClose }) => {
    return (
        <Dialog
            open={open}
            onClose={handleClose}
            aria-labelledby="not-wait-dialog-title"
            aria-describedby="not-wait-dialog-description"
        >
            <DialogTitle align="center" id="wait-dialog-title">
                {title}
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={2} justifyContent="center" style={{ maxWidth: '100%' }}>
                    <Grid item xs={12} align="center">
                        {message}
                    </Grid>
                    <Grid item xs={12} align="center">
                        <CircularProgress color="secondary" size="3rem" />
                    </Grid>
                </Grid>
            </DialogContent>
        </Dialog>
    );
};

export default WaitDialog;
