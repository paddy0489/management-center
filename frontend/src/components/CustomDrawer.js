import { withRouter } from '../routerCompat';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import clsx from 'clsx';
import List from '@mui/material/List';
import Divider from '@mui/material/Divider';
import ListSubheader from '@mui/material/ListSubheader';
import Drawer from '@mui/material/Drawer';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import InfoIcon from '@mui/icons-material/Info';
import { useTheme } from '@mui/material/styles';
import { makeStyles, withStyles } from '@mui/styles';
import MenuItem from '@mui/material/MenuItem';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import PluginsIcon from '@mui/icons-material/Power';
import TerminalIcon from '@mui/icons-material/Computer';
import ConnectionsIcon from '@mui/icons-material/SettingsInputComponent';
import TopicTreeIcon from '@mui/icons-material/AccountTree';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import GroupIcon from '@mui/icons-material/Group';
import PersonIcon from '@mui/icons-material/Person';
import RoleIcon from '@mui/icons-material/Policy';
import UsersIcon from '@mui/icons-material/People';
import MoreIcon from '@mui/icons-material/MoreHoriz';
import ClusterIcon from '@mui/icons-material/Storage';
import InspectClientsIcon from '@mui/icons-material/RecordVoiceOver';
import HomeIcon from '@mui/icons-material/Home';
import SettingsIcon from '@mui/icons-material/Settings';
import StreamsheetsIcon from '@mui/icons-material/TableChart';
import StreamsIcon from '@mui/icons-material/Timeline';
import SecurityIcon from '@mui/icons-material/Security';
import UserGroupsIcon from '@mui/icons-material/PeopleOutline';
import CertificateIcon from '@mui/icons-material/VerifiedUserOutlined'; // GppGoodOutlined';
import { atLeastAdmin, atLeastEditor, atLeastViewer } from '../utils/accessUtils/access';
import { isAdminOpen } from '../utils/utils';
import AddIcon from '@mui/icons-material/Add';
import Badge from '@mui/material/Badge';

const RedBadge = withStyles((theme) => ({
    dot: {
        backgroundColor: 'red', // This changes the dot color to red
    },
}))(Badge);

const drawerWidth = 240;

function ListItemLink(props) {
    const location = useLocation();
    const theme = useTheme();
    const { id, icon, primary, to = null, classes } = props;

    const renderLink = React.useMemo(
        () => React.forwardRef((itemProps, ref) => <RouterLink to={to} ref={ref} {...itemProps} />),
        [to]
    );

    const isSelected = to === location.pathname || location.pathname.startsWith(`${to}/`);

    return (
        <li id={id}>
            <Tooltip title={primary} placement="right">
                <MenuItem
                    button
                    data-tour={props.tour || ''}
                    component={renderLink}
                    selected={isSelected}
                    classes={{
                        root: classes.menuItemRoot,
                        selected: classes.menuItemSelected,
                    }}
                >
                    {icon ? (
                        <ListItemIcon
                            style={{
                                color: isSelected ? theme.palette.primary.main : '',
                            }}
                        >
                            {icon}
                        </ListItemIcon>
                    ) : null}
                    <ListItemText
                        primary={primary}
                        classes={{
                            root: classes.menuItem,
                            primary: classes.menuItem,
                        }}
                    />
                </MenuItem>
            </Tooltip>
        </li>
    );
}

const access = (feature) => {
    if (!feature || feature?.error?.name === 'NotAuthorizedError') {
        return false;
    } else {
        return true;
    }
};
const dynamicSecurityAccess = (dynamicSecurityFeature) => access(dynamicSecurityFeature);
const userManagementAccess = (userManagementFeature) => access(userManagementFeature);
const clusterManagementAccess = (clusterManagementFeature) => access(clusterManagementFeature);

const useStyles = makeStyles((theme) => ({
    toolbar: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        padding: theme.spacing(0, 1),
        minHeight: '50px',
        // ...theme.mixins.toolbar
    },
    menuItem: {
        fontSize: '14px',
    },
    menuItemRoot: {
        fontSize: '14px',
        '&$menuItemSelected, &$menuItemSelected:focus, &$menuItemSelected:hover': {
            backgroundColor: 'inherit',
        },
    },
    menuSubHeader: {
        fontWeight: 'bold',
        fontSize: '12px',
        background: 'none',
        textTransform: 'uppercase',
        lineHeight: '24px',
    },
    drawer: {
        width: drawerWidth,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        // backgroundColor: theme.palette.drawer?.backgroundColor,
        '&::-webkit-scrollbar': {
            width: '0',
            display: 'none',
        },
    },
    drawerOpen: {
        width: drawerWidth,
        transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
    },
    drawerClose: {
        transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
        }),
        overflowX: 'hidden',
        width: theme.spacing(7) + 1,
        [theme.breakpoints.up('sm')]: {
            width: theme.spacing(7) + 1,
        },
    },
}));

const CustomDrawer = ({
    userProfile = {},
    userManagementFeature,
    dynamicSecurityFeature,
    hideConnections,
    hideInfoPage,
    open,
    handleDrawerOpen,
    handleDrawerClose,
    currentConnectionName,
    connected,
    setShowFilter,
    backendParameters,
}) => {
    const location = useLocation();
    const classes = useStyles();
    const theme = useTheme();
    const [adminOpen, setAdminOpen] = useState(false);

    useEffect(() => {
        setAdminOpen(isAdminOpen());
    }, [location.pathname]);

    setShowFilter(`${process.env.PUBLIC_URL || ''}/clientinspection` === location.pathname);

    return (
        <Drawer
            data-tour="navigation"
            variant="permanent"
            className={clsx(classes.drawer, {
                [classes.drawerOpen]: open,
                [classes.drawerClose]: !open,
            })}
            classes={{
                paper: clsx(classes.drawer, {
                    [classes.drawerOpen]: open,
                    [classes.drawerClose]: !open,
                }),
            }}
        >
            <div className={classes.toolbar}>
                <IconButton onClick={handleDrawerClose}>
                    {theme.direction === 'rtl' ? <ChevronRightIcon /> : <ChevronLeftIcon />}
                </IconButton>
            </div>
            <div>
                <Box style={{ overflow: 'hidden', height: '100%' }}>
                    {open ? <ListSubheader className={classes.menuSubHeader}>Inspection</ListSubheader> : null}
                    <List>
                        <ListItemLink
                            tour="navbar-home"
                            id="menu-item-status"
                            classes={classes}
                            to="/home"
                            primary="Home"
                            icon={<HomeIcon fontSize="small" />}
                        />
                        <ListItemLink
                            tour="navbar-integartions"
                            id="menu-item-integartions"
                            classes={classes}
                            to="/integrations"
                            primary="Integrations"
                            icon={
                                <RedBadge variant="dot">
                                    <AddIcon fontSize="small" />
                                </RedBadge>
                            }
                        />
                        <ListItemLink
                            tour="navbar-topics"
                            id="menu-item-topics"
                            classes={classes}
                            to="/topics"
                            primary="Topic Tree"
                            icon={<TopicTreeIcon fontSize="small" />}
                        />
                        {
                            <ListItemLink
                                tour="navbar-clientinspection"
                                classes={classes}
                                to="/clientinspection"
                                primary="Client Inspection"
                                icon={<InspectClientsIcon fontSize="small" />}
                            />
                        }
                    </List>
                    <Divider />
                    {atLeastEditor(userProfile, currentConnectionName) && (
                        <>
                            <List>
                                {open ? (
                                    <ListSubheader className={classes.menuSubHeader}>Dynamic Security</ListSubheader>
                                ) : null}
                                <ListItemLink
                                    tour="navbar-clients"
                                    classes={classes}
                                    to="/clients"
                                    primary="Clients"
                                    icon={<PersonIcon fontSize="small" />}
                                />
                                <ListItemLink
                                    tour="navbar-groups"
                                    id="menu-item-groups"
                                    classes={classes}
                                    to="/groups"
                                    primary="Groups"
                                    icon={<GroupIcon fontSize="small" />}
                                />
                                <ListItemLink
                                    tour="navbar-roles"
                                    classes={classes}
                                    to="/roles"
                                    primary="Roles"
                                    icon={<RoleIcon fontSize="small" />}
                                />
                            </List>
                            <Divider />
                        </>
                    )}
                    <List id="menu-items-tools">
                        {open ? <ListSubheader className={classes.menuSubHeader}>Manage</ListSubheader> : null}
                        {atLeastAdmin(userProfile, currentConnectionName) && (
                            <ListItemLink
                                tour="navbar-streams"
                                classes={classes}
                                to="/streams"
                                primary="Streams"
                                icon={<StreamsIcon fontSize="small" />}
                            />
                        )}
                        {atLeastAdmin(userProfile, currentConnectionName) && (
                            <ListItemLink
                                tour="navbar-terminal"
                                classes={classes}
                                to="/terminal"
                                primary="Terminal"
                                icon={<TerminalIcon fontSize="small" />}
                            />
                        )}
                        {backendParameters.showStreemsheets ? (
                            <ListItemLink
                                classes={classes}
                                to="/tools/streamsheets"
                                primary="Streamsheets"
                                icon={<StreamsheetsIcon fontSize="small" />}
                            />
                        ) : null}
                    </List>
                    <Divider />
                    <Paper
                        style={{
                            zIndex: '5009',
                            position: 'absolute',
                            bottom: '0px',
                            boxShadow: 'none',
                            width: '100%',
                            background: theme.overrides.MuiDrawer.paper.backgroundColor,
                        }}
                    >
                        <List style={{ background: 'none' }}>
                            <List style={{ background: 'none' }}>
                                {open ? (
                                    <ListSubheader className={classes.menuSubHeader}>Configuration</ListSubheader>
                                ) : null}
                                <Divider style={{ margin: '7px 0px' }} />
                                {!hideConnections ? (
                                    <ListItemLink
                                        tour="navbar-connections"
                                        classes={classes}
                                        to="/connections"
                                        primary="Broker Connections"
                                        icon={<ConnectionsIcon fontSize="small" />}
                                    />
                                ) : null}
                                {atLeastAdmin(userProfile) && (
                                    <ListItemLink
                                        tour="navbar-clusters"
                                        classes={classes}
                                        to="/clusters"
                                        primary="Cluster Management"
                                        icon={<ClusterIcon fontSize="small" />}
                                    />
                                )}
                                {atLeastAdmin(userProfile) && (
                                    <ListItemLink
                                        tour="navbar-certs"
                                        classes={classes}
                                        to="/certs"
                                        primary="Certificate Management"
                                        icon={<CertificateIcon fontSize="small" />}
                                    />
                                )}
                            </List>
                            <Divider />
                            {adminOpen ? <Divider /> : null}
                            {adminOpen ? (
                                <ListItemLink
                                    tour="navbar-info"
                                    id="menu-item-info"
                                    classes={classes}
                                    to="/info"
                                    primary="Info"
                                    icon={<InfoIcon fontSize="small" />}
                                />
                            ) : null}
                            {/*{!hideInfoPage && adminOpen && atLeastAdmin(userProfile) &&*/}
                            {/*	<ListItemLink*/}
                            {/*		id="menu-item-plugins"*/}
                            {/*		classes={classes}*/}
                            {/*		to="/plugins"*/}
                            {/*		primary="Plugins"*/}
                            {/*		icon={<PluginsIcon fontSize="small"/>}*/}
                            {/*	/>}*/}
                            {adminOpen && atLeastAdmin(userProfile) && userManagementAccess(userManagementFeature) ? (
                                <ListItemLink
                                    tour="navbar-users"
                                    classes={classes}
                                    to="/users"
                                    primary="User Management"
                                    icon={<UsersIcon fontSize="small" />}
                                />
                            ) : null}
                            {adminOpen && atLeastAdmin(userProfile) && (
                                <ListItemLink
                                    tour="navbar-user-groups"
                                    classes={classes}
                                    to="/user-groups"
                                    primary="User Groups"
                                    icon={<UserGroupsIcon fontSize="small" />}
                                />
                            )}
                            {adminOpen && atLeastAdmin(userProfile) ? (
                                <ListItemLink
                                    tour="navbar-tokens"
                                    classes={classes}
                                    to="/tokens"
                                    primary="App Tokens"
                                    icon={<SecurityIcon fontSize="small" />}
                                />
                            ) : null}
                            {adminOpen && atLeastAdmin(userProfile) && (
                                <ListItemLink
                                    tour="navbar-settings"
                                    classes={classes}
                                    to="/settings"
                                    primary="Settings"
                                    icon={<SettingsIcon fontSize="small" />}
                                />
                            )}
                            <Divider />
                            <Tooltip enterDelay={500} placement="right" title="Admin" key="admin">
                                <MenuItem button onClick={() => setAdminOpen(!adminOpen)}>
                                    <ListItemIcon style={{}}>
                                        <MoreIcon />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary="Administration"
                                        classes={{
                                            root: classes.menuItem,
                                            primary: classes.menuItem,
                                        }}
                                    />
                                </MenuItem>
                            </Tooltip>
                        </List>
                    </Paper>
                </Box>
            </div>
        </Drawer>
    );
};

const mapStateToProps = (state) => {
    return {
        userProfile: state.userProfile?.userProfile,
        userManagementFeature: state.systemStatus?.features?.usermanagement,
        clusterManagementFeature: state.systemStatus?.features?.clusterManagement,
        dynamicSecurityFeature: state.systemStatus?.features?.dynamicsecurity,
        brokerConnections: state.brokerConnections.brokerConnections,
        connected: state.brokerConnections.connected,
        currentConnectionName: state.brokerConnections.currentConnectionName,
        backendParameters: state.backendParameters?.backendParameters,
    };
};

export default connect(mapStateToProps)(withRouter(CustomDrawer));
