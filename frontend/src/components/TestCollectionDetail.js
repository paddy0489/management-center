import { useHistory } from '../routerCompat';
import React, { useContext } from 'react';
import { connect, useDispatch } from 'react-redux';
import { makeStyles, withStyles } from '@mui/styles';
import { updateTest, updateTestCollection } from '../actions/actions';
import { useSnackbar } from 'notistack';

import ConnectedIcon from '@mui/icons-material/CheckCircle';
import DisconnectedIcon from '@mui/icons-material/Warning';
import AddIcon from '@mui/icons-material/Add';
import { Alert, AlertTitle } from '@mui/material';
import AutoSuggest from './AutoSuggest';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import ClientIcon from '@mui/icons-material/Person';
import DeleteIcon from '@mui/icons-material/Delete';
import RunTestIcon from '@mui/icons-material/PlayArrow';
import Divider from '@mui/material/Divider';
import EditIcon from '@mui/icons-material/Edit';
// import Fab from '@mui/material/Fab';
import GroupIcon from '@mui/icons-material/Group';
import Hidden from './Hidden';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemSecondaryAction from '@mui/material/ListItemSecondaryAction';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
import Switch from '@mui/material/Switch';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { WebSocketContext } from '../websockets/WebSocket';
import { useConfirm } from 'material-ui-confirm';

import { getBrokerById } from '../helpers/utils';
import BrokerStatusIcon from './BrokerStatusIcon';

const StyledTableRow = withStyles((theme) => ({
    root: {
        '&:nth-of-type(odd)': {
            backgroundColor: theme.palette.tables?.odd,
        },
    },
}))(TableRow);

const useStyles = makeStyles((theme) => ({
    tableContainer: {
        minHeight: '500px',
        '& td:nth-child(2)': {
            minWidth: '100px',
        },
    },
    badges: {
        '& > *': {
            margin: theme.spacing(0.3),
        },
    },
    // fab: {
    // 	position: 'absolute',
    // 	bottom: theme.spacing(2),
    // 	right: theme.spacing(2)
    // },
    breadcrumbItem: theme.palette.breadcrumbItem,
    breadcrumbLink: theme.palette.breadcrumbLink,
}));

const TABLE_COLUMNS = [
    // { id: 'test-status', key: 'Test Status' },
    { id: 'broker-status', key: 'Broker Status' },
    { id: 'testName', key: 'Test name' },
    { id: 'requestTopic', key: 'Request Topic' },
    { id: 'target', key: 'Target' },
    { id: 'protocol', key: 'Protocol' },
    { id: 'payloadFormat', key: 'Payload format' },
];

const TestCollectionDetail = (props) => {
    const classes = useStyles();
    const context = useContext(WebSocketContext);
    const dispatch = useDispatch();
    const history = useHistory();
    const confirm = useConfirm();
    const { enqueueSnackbar } = useSnackbar();
    const { client: brokerClient } = context;

    const { testCollection: testCollectionList, brokerConnections, onSort, sortBy, sortDirection } = props;

    const [testCollection, setTestCollection] = React.useState(testCollectionList);

    console.log(brokerConnections);
    const onSelectTest = async (id) => {
        const test = await brokerClient.getTest(testCollection?.info?.id, id);
        dispatch(updateTest(test));
        history.push(`/testcollections/tests/detail/${id}`);
    };

    const onDeleteTest = async (id) => {};

    const onRunTest = async (test) => {
        const id = test.id;
        try {
            // let newTestCollection = testCollection.items.map((item) => {
            // 	if (item.id === id) {
            // 	  const updatedItem = {
            // 		...item,
            // 		isRunning: true,
            // 	  };
            // 	  return updatedItem;
            // 	}
            // 	return item;
            //   });

            // setTestCollection(newTestCollection);

            console.log(test);
            const response = await brokerClient.runTest(testCollection?.info?.id, id);

            // newTestCollection = testCollection.items.map((item) => {
            // 	if (item.id === id) {
            // 	  const updatedItem = {
            // 		...item,
            // 		isRunning: false,
            // 	  };
            // 	  return updatedItem;
            // 	}
            // 	return item;
            //   });

            // setTestCollection(newTestCollection);

            console.log(test);
            console.log(response);
            enqueueSnackbar(`Test successfully executed.`, {
                variant: 'success',
            });
        } catch (error) {
            enqueueSnackbar(`Error executing test. Reason: ${error.message || error}`, {
                variant: 'error',
            });
            throw error;
        }
    };

    return (
        <div>
            <Breadcrumbs aria-label="breadcrumb">
                <RouterLink className={classes.breadcrumbLink} to="/home">
                    Home
                </RouterLink>
                <RouterLink className={classes.breadcrumbLink} to="/testcollections">
                    Test Collections
                </RouterLink>
                <Typography className={classes.breadcrumbItem} color="textPrimary">
                    {testCollection?.info?.name}
                </Typography>
            </Breadcrumbs>
            <br />

            {testCollection && testCollection.items?.length > 0 ? (
                <div>
                    <Hidden xsDown implementation="css">
                        <TableContainer component={Paper} className={classes.tableContainer}>
                            <Table size="medium">
                                <TableHead>
                                    <TableRow>
                                        {TABLE_COLUMNS.map((column) => (
                                            <TableCell
                                                key={column.id}
                                                sortDirection={sortBy === column.id ? sortDirection : false}
                                            >
                                                {/* <TableSortLabel
                      active={sortBy === column.id}
                      direction={sortDirection}
                      onClick={() => onSort(column.id)}
                    > */}
                                                {column.key}
                                                {/* </TableSortLabel> */}
                                            </TableCell>
                                        ))}
                                        <TableCell />
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {testCollection &&
                                        testCollection.items.map((item) => (
                                            <StyledTableRow
                                                hover
                                                key={item?.name}
                                                onClick={(event) => {
                                                    if (event.target.nodeName?.toLowerCase() === 'td') {
                                                        onSelectTest(item?.id);
                                                    }
                                                }}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {/* <TableCell> {item.isRunning ? 'isRunning' : 'isStopped'} </TableCell> */}
                                                <TableCell>
                                                    <BrokerStatusIcon
                                                        brokerConnection={getBrokerById(
                                                            brokerConnections,
                                                            item?.target?.brokerId
                                                        )}
                                                    />
                                                </TableCell>
                                                <TableCell>{item?.name}</TableCell>
                                                <TableCell>{item?.requestTopic}</TableCell>
                                                <TableCell>{item?.target?.brokerId}</TableCell>
                                                <TableCell>{item?.target?.protocol}</TableCell>
                                                <TableCell>{item?.request?.body?.mode}</TableCell>
                                                <TableCell align="right">
                                                    <Tooltip title="Run test">
                                                        <IconButton
                                                            size="small"
                                                            onClick={(event) => {
                                                                event.stopPropagation();
                                                                onRunTest(item);
                                                                event.stopPropagation();
                                                            }}
                                                        >
                                                            <RunTestIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    {/* <Tooltip title="Delete test">
														<IconButton
															size="small"
															onClick={(event) => {
																event.stopPropagation();
																onDeleteTest(item?.id);
															}}
														>
															<DeleteIcon fontSize="small" />
														</IconButton>
													</Tooltip> */}
                                                </TableCell>
                                            </StyledTableRow>
                                        ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Hidden>
                    <Hidden smUp implementation="css">
                        <Paper>
                            <List className={classes.root}>
                                {testCollection?.items.map((item) => (
                                    <React.Fragment>
                                        <ListItem alignItems="flex-start" onClick={(event) => onSelectTest(item?.id)}>
                                            <ListItemText
                                                primary={<span>{item?.id}</span>}
                                                secondary={
                                                    <React.Fragment>
                                                        <Typography
                                                            component="span"
                                                            variant="body2"
                                                            className={classes.inline}
                                                            color="textPrimary"
                                                        >
                                                            {item?.name}
                                                        </Typography>
                                                        <span></span>
                                                    </React.Fragment>
                                                }
                                            />
                                            <ListItemSecondaryAction>
                                                <IconButton
                                                    edge="end"
                                                    size="small"
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        onSelectTest(item?.id);
                                                    }}
                                                    aria-label="edit"
                                                >
                                                    <EditIcon fontSize="small" />
                                                </IconButton>

                                                <IconButton
                                                    edge="end"
                                                    size="small"
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        onDeleteTest(item?.id);
                                                    }}
                                                    aria-label="delete"
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </ListItemSecondaryAction>
                                        </ListItem>
                                        <Divider />
                                    </React.Fragment>
                                ))}
                            </List>
                        </Paper>
                    </Hidden>
                </div>
            ) : (
                <div>No items found</div>
            )}
        </div>
    );
};

const mapStateToProps = (state) => {
    return {
        brokerConnections: state.brokerConnections?.brokerConnections,
        testCollection: state.tests.testCollection,
    };
};

export default connect(mapStateToProps)(TestCollectionDetail);
