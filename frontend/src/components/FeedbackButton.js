import { Tooltip } from '@mui/material';
import Button from '@mui/material/Button';
import { indigo } from '@mui/material/colors';
import IconButton from '@mui/material/IconButton';
import { withStyles } from '@mui/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import FeedbackIcon from '@mui/icons-material/Feedback';
import React, { useState, useEffect } from 'react';
import { connect } from 'react-redux';

const ColorButton = withStyles((theme) => ({
    root: {
        marginTop: '2px',
        // color: 'black',
        // backgroundColor: 'white',
        '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
        },
    },
}))(IconButton);

const FeedbackButton = ({ backendParameters }) => {
    const [displayFeedback, setDisplayFeedback] = useState(backendParameters.showFeedbackForm);
    const small = useMediaQuery((theme) => theme.breakpoints.down('xs'));

    useEffect(() => {
        setDisplayFeedback(backendParameters?.showFeedbackForm);
    }, [backendParameters]);

    const formPageAddress = 'https://majy33976q6.typeform.com/to/aeRoINk0';

    return !small && displayFeedback ? (
        <Tooltip title="Feedback Questionnaire">
            <ColorButton variant="contained" color="primary" target="_blank" href={formPageAddress}>
                <FeedbackIcon />
            </ColorButton>
        </Tooltip>
    ) : null;
};

const mapStateToProps = (state) => {
    return {
        backendParameters: state.backendParameters?.backendParameters,
        version: state.version?.version,
    };
};

export default connect(mapStateToProps)(FeedbackButton);
