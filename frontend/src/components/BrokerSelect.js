
import { green, red } from '@mui/material/colors';
import DisconnectedIcon from '@mui/icons-material/Cancel';
import ConnectedIcon from '@mui/icons-material/CheckCircle';
import React, { useContext } from 'react';
import { connect } from 'react-redux';
import { useDispatch } from 'react-redux';
import { useTheme } from '@mui/material/styles';
import { makeStyles, withStyles } from '@mui/styles';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import InputBase from '@mui/material/InputBase';
import { WebSocketContext } from '../websockets/WebSocket';
import { BrowserRouter as Router, Route, useLocation } from 'react-router-dom';
import { handleConnectionChange } from '../utils/connectionUtils/connections';
import { showConnections } from '../utils/utils';
import ClusterIcon from '@mui/icons-material/People';
import LeaderIcon from '@mui/icons-material/Person';
import Tooltip from '@mui/material/Tooltip';
import { toClusterConnectionEntries } from '../admin/clusters/utils';

const CustomInput = withStyles((theme) => ({
    root: {
        'label + &': {
            marginTop: theme.spacing(1),
        },
    },
}))(InputBase);

const useStyles = makeStyles((theme) => ({
    root: {
        paddingLeft: '10px',
        paddingTop: '7px',
        paddingBottom: '5px',
        backgroundColor: 'rgba(255,255,255,0.2)',
        border: theme.palette.type === 'dark' ? 'thin solid rgba(255,255,255,1)' : 'thin solid rgba(0,0,0,0.5)',
    },
    label: {
        fontSize: '12px',
        textTransform: 'uppercase',
        transform: 'translate(14px, 20px) scale(1)',
    },
    formControl: {
        margin: '6px',
        minWidth: 120,
    },
}));

const BrokerSelect = ({
    brokerConnections,
    connected,
    currentConnectionName,
    sendMessage,
    userProfile,
    appBar,
    clusterDetails,
}) => {
    const classes = useStyles();
    const context = useContext(WebSocketContext);
    const dispatch = useDispatch();
    const theme = useTheme();
    const [connection, setConnection] = React.useState('');
    const [visible, setVisible] = React.useState(false);
    const location = useLocation();

    React.useEffect(() => {
        setVisible(showConnections());
    }, [location.pathname]);

    React.useEffect(() => {
        setConnection(currentConnectionName);
    }, [currentConnectionName]);

    const clusterConnections = toClusterConnectionEntries(clusterDetails);

    const handleConnectionChangeOuter = async (event) => {
        const connectionID = event.target.value;
        const { client } = context;

        handleConnectionChange(dispatch, client, connectionID, connection, connected);
    };

    return (visible || !appBar) && brokerConnections ? (
        <FormControl
            id="connection-select"
            variant="outlined"
            className={classes.formControl}
            style={{
                flexDirection: appBar ? 'row' : 'column',
            }}
        >
            {appBar ? (
                <Typography
                    variant="subtitle2"
                    style={{
                        color: theme.palette.type === 'dark' ? 'white' : 'rgba(117, 117, 117)',
                        margin: '8px 10px',
                    }}
                >
                    Connection:
                </Typography>
            ) : (
                <InputLabel
                    id="broker-select-outlined-label"
                    classes={{
                        root: classes.label,
                    }}
                >
                    Connection
                </InputLabel>
            )}
            <Select
                // displayEmpty
                defaultValue={currentConnectionName}
                labelId="broker-select-outlined-label"
                id="connection"
                value={currentConnectionName || ''}
                onChange={handleConnectionChangeOuter}
                label="Connection"
                classes={{
                    root: classes.root,
                    icon: classes.icon,
                }}
                input={<CustomInput />}
            >
                {brokerConnections && Array.isArray(brokerConnections)
                    ? brokerConnections
                          .sort((a, b) => a.name.localeCompare(b.name))
                          // .filter((brokerConnection) => brokerConnection.status ? brokerConnection.status.connected :
                          // false)
                          .map((brokerConnection) => (
                              <MenuItem
                                  // disabled={brokerConnection?.status.connected === false}
                                  key={brokerConnection.name}
                                  value={brokerConnection.name}
                                  classes={{
                                      root: classes.select,
                                  }}
                              >
                                  <div style={{ display: 'inline-flex', paddingTop: '1px' }}>
                                      {brokerConnection?.status.connected ? (
                                          <ConnectedIcon fontSize="small" style={{ color: green[500] }} />
                                      ) : (
                                          <DisconnectedIcon fontSize="small" style={{ color: red[500] }} />
                                      )}
                                      <Typography style={{ marginLeft: '8px' }} variant="body2">
                                          {brokerConnection.name}
                                      </Typography>
                                      {clusterConnections[brokerConnection.id] &&
                                      clusterConnections[brokerConnection.id].isLeader ? (
                                          <Tooltip
                                              title={`Leader of "${clusterConnections[brokerConnection.id].clustername}" cluster`}
                                          >
                                              <LeaderIcon fontSize="small" style={{ color: green[500] }} />
                                          </Tooltip>
                                      ) : clusterConnections[brokerConnection.id] ? (
                                          <Tooltip
                                              title={`Follower of "${clusterConnections[brokerConnection.id].clustername}" cluster`}
                                          >
                                              <ClusterIcon fontSize="small" />
                                          </Tooltip>
                                      ) : null}
                                  </div>
                              </MenuItem>
                          ))
                    : null}
            </Select>
        </FormControl>
    ) : null;
};

const mapStateToProps = (state) => {
    return {
        clusterDetails: state.clusters?.clusterDetails,
        brokerConnections: state.brokerConnections.brokerConnections,
        connected: state.brokerConnections.connected,
        currentConnectionName: state.brokerConnections?.currentConnectionName,
        userProfile: state.userProfile?.userProfile,
    };
};

export default connect(mapStateToProps)(BrokerSelect);
