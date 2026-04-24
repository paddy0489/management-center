import { useHistory } from '../routerCompat';
import useMediaQuery from '@mui/material/useMediaQuery';
import React, { useContext, useState } from 'react';
import { connect, useDispatch } from 'react-redux';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import ProfileIcon from '@mui/icons-material/Person';
import { makeStyles } from '@mui/styles';
import { useConfirm } from 'material-ui-confirm';

const useStyles = makeStyles((theme) => ({
    toolbarButton: {
        marginTop: '2px', // theme.spacing(0.8),
        color: theme.palette.type === 'dark' ? 'white' : 'rgba(117, 117, 117)',

        // marginBottom: theme.spacing(0.2)
    },
}));

const ProfileButton = (props) => {
    const history = useHistory();
    const classes = useStyles();
    const medium = useMediaQuery((theme) => theme.breakpoints.between('sm', 'sm'));
    const small = useMediaQuery((theme) => theme.breakpoints.down('xs'));

    const handleProfile = async () => {
        history.push('/profile');
    };

    if (small || medium) {
        return null;
    }

    return (
        <Tooltip title="Profile">
            <IconButton
                edge="end"
                aria-label="Profile"
                aria-controls="profile"
                aria-haspopup="true"
                onClick={() => handleProfile()}
                color="inherit"
                id="profile-button"
                className={classes.toolbarButton}
            >
                <ProfileIcon fontSize="small" />
            </IconButton>
        </Tooltip>
    );
};

const mapStateToProps = (state) => {
    return {};
};

export default connect(mapStateToProps)(ProfileButton);
