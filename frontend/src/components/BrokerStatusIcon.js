import React from 'react';
import { green, red } from '@mui/material/colors';
import ConnectedIcon from '@mui/icons-material/CheckCircle';
import DisconnectedIcon from '@mui/icons-material/Cancel';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Popover from '@mui/material/Popover';
import { connect } from 'react-redux';

const createStatusIcon = (status) =>
    status && status.connected ? (
        <ConnectedIcon fontSize="small" style={{ color: green[500] }} />
    ) : (
        <DisconnectedIcon fontSize="small" style={{ color: red[500] }} />
    );

const BrokerStatusIcon = ({ brokerConnection }) => {
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [openedPopoverId, setOpenedPopoverId] = React.useState(null);

    const handlePopoverOpen = (target, id) => {
        setOpenedPopoverId(id);
        setAnchorEl(target);
    };

    const handleClose = () => {
        setOpenedPopoverId(null);
        setAnchorEl(null);
    };

    return (
        <>
            <Popover
                id={brokerConnection.id}
                open={openedPopoverId === brokerConnection.id}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'center',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'center',
                }}
            >
                <Typography>
                    {brokerConnection.status?.connected ? (
                        <Paper>Broker successfully connected</Paper>
                    ) : (
                        <TableContainer component={Paper}>
                            <Table>
                                <TableBody>
                                    <TableRow>
                                        <TableCell>
                                            <strong>Error number</strong>
                                        </TableCell>
                                        <TableCell>{brokerConnection.status?.error?.errno}</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell>
                                            <strong>Error code</strong>
                                        </TableCell>
                                        <TableCell>{brokerConnection.status?.error?.code}</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell>
                                            <strong>System call</strong>
                                        </TableCell>
                                        <TableCell>{brokerConnection.status?.error?.syscall}</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell>
                                            <strong>Address</strong>
                                        </TableCell>
                                        <TableCell>{brokerConnection.status?.error?.address}</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell>
                                            <strong>Port</strong>
                                        </TableCell>
                                        <TableCell>{brokerConnection.status?.error?.port}</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Typography>
            </Popover>
            <IconButton
                size="small"
                onClick={(event) => {
                    event.stopPropagation();
                    handlePopoverOpen(event.target, brokerConnection.id);
                }}
            >
                {createStatusIcon(brokerConnection.status)}
            </IconButton>
        </>
    );
};

const mapStateToProps = (state) => {
    return {};
};

export default connect(mapStateToProps)(BrokerStatusIcon);
