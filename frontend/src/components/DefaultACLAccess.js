import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import Hidden from './Hidden';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemSecondaryAction from '@mui/material/ListItemSecondaryAction';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import { makeStyles } from '@mui/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import DeleteIcon from '@mui/icons-material/Delete';
import { useSnackbar } from 'notistack';
import React, { useContext } from 'react';
import { connect, useDispatch } from 'react-redux';
import { updateDefaultACLAccess } from '../actions/actions';
import { WebSocketContext } from '../websockets/WebSocket';
import ContainerBox from './ContainerBox';
import ContainerBreadCrumbs from './ContainerBreadCrumbs';
import ContainerHeader from './ContainerHeader';

const ACL_TABLE_COLUMNS = [
    { id: 'type', key: 'Type' },
    { id: 'allow', key: 'Allow / Deny' },
];

const useStyles = makeStyles((theme) => ({
    root: {
        width: '100%',
        backgroundColor: theme.palette.background.paper,
    },
    buttons: {
        '& > *': {
            margin: theme.spacing(1),
        },
    },
    margin: {
        margin: theme.spacing(1),
    },
}));

const DefaultACLAccess = ({ defaultACLAccess }) => {
    const classes = useStyles();
    const context = useContext(WebSocketContext);
    const dispatch = useDispatch();
    const { enqueueSnackbar } = useSnackbar();
    const { client } = context;

    const handleChangeDefaultACLAccess = async (acl, allow) => {
        await client.setDefaultACLAccess([
            {
                acltype: acl.acltype,
                allow,
            },
        ]);
        const defaultACLAccess = await client.getDefaultACLAccess();
        dispatch(updateDefaultACLAccess(defaultACLAccess));
        enqueueSnackbar('Default ACL access successfully set', {
            variant: 'success',
        });
    };

    return (
        <ContainerBox>
            <ContainerBreadCrumbs
                title="Default ACL Access"
                links={[
                    { name: 'Home', route: '/home' },
                    { name: 'Roles', route: '/roles' },
                ]}
            />
            <div style={{ height: 'calc(100% - 26px)' }}>
                <div style={{ display: 'grid', gridTemplateRows: 'max-content auto', height: '100%' }}>
                    <ContainerHeader
                        title="Default ACL Access"
                        buttonsWidth="350px"
                        subTitle="Define the default Access Control List"
                    />
                    <div style={{ height: '100%', overflowY: 'auto' }}>
                        <Hidden xsDown implementation="css">
                            <TableContainer>
                                <Table stickyHeader size="small" aria-label="sticky table">
                                    <TableHead>
                                        <TableRow>
                                            {ACL_TABLE_COLUMNS.map((column) => (
                                                <TableCell key={column.id}>{column.key}</TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {defaultACLAccess &&
                                            defaultACLAccess?.acls.map((acl) => (
                                                <TableRow
                                                    hover
                                                    // TODO: add key
                                                    // key={role.rolename}
                                                >
                                                    <TableCell>{acl.acltype}</TableCell>

                                                    <TableCell>
                                                        <Select
                                                            value={acl.allow ? 'allow' : 'deny'}
                                                            onChange={(event) => {
                                                                handleChangeDefaultACLAccess(
                                                                    acl,
                                                                    event.target.value === 'allow'
                                                                );
                                                            }}
                                                        >
                                                            <MenuItem value="allow">allow</MenuItem>
                                                            <MenuItem value="deny">deny</MenuItem>
                                                        </Select>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Hidden>
                        <Hidden smUp implementation="css">
                            <Paper>
                                <List className={classes.root}>
                                    {defaultACLAccess &&
                                        defaultACLAccess?.acls?.map((acl) => (
                                            <React.Fragment>
                                                <ListItem button>
                                                    <ListItemText
                                                        primary={acl.acltype}
                                                        secondary={
                                                            <React.Fragment>
                                                                <Typography
                                                                    component="span"
                                                                    variant="body2"
                                                                    className={classes.inline}
                                                                    color="textPrimary"
                                                                >
                                                                    Allow: <Checkbox checked={acl.allow} disabled />
                                                                </Typography>
                                                            </React.Fragment>
                                                        }
                                                    />
                                                    <ListItemSecondaryAction>
                                                        <IconButton edge="end" aria-label="delete">
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </ListItemSecondaryAction>
                                                </ListItem>
                                                <Divider variant="inset" component="li" />
                                            </React.Fragment>
                                        ))}
                                </List>
                            </Paper>
                        </Hidden>
                    </div>
                </div>
            </div>
        </ContainerBox>
    );
};

const mapStateToProps = (state) => {
    return {
        defaultACLAccess: state.roles?.defaultACLAccess,
    };
};

export default connect(mapStateToProps)(DefaultACLAccess);
