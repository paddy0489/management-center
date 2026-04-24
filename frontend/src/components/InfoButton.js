import { useHistory } from '../routerCompat';
import IconButton from '@mui/material/IconButton';
import InfoIcon from '@mui/icons-material/Info';
import PropTypes from 'prop-types';
import React from 'react';
import Tooltip from '@mui/material/Tooltip';
import { makeStyles } from '@mui/styles';

const useStyles = makeStyles((theme) => ({
    toolbarButton: {
        marginTop: '2px',
        color: theme.palette.type === 'dark' ? 'white' : 'rgba(117, 117, 117)',

        // marginBottom: theme.spacing(0.2)
    },
}));

const InfoButton = () => {
    const classes = useStyles();
    const history = useHistory();

    const onClickInfo = () => {
        history.push('/info');
    };

    return (
        <Tooltip title="Show info">
            <IconButton
                edge="end"
                aria-label="Theme Mode"
                aria-controls="theme-mode"
                aria-haspopup="true"
                onClick={onClickInfo}
                color="inherit"
                className={classes.toolbarButton}
            >
                <InfoIcon fontSize="small" />
            </IconButton>
        </Tooltip>
    );
};

InfoButton.propTypes = {
    className: PropTypes.string,
};

export default InfoButton;
