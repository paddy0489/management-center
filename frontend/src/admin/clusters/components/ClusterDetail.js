import { Redirect } from '../../../routerCompat';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import { green, red } from '@mui/material/colors';
import FormGroup from '@mui/material/FormGroup';
import Grid from '@mui/material/Grid';
import { makeStyles } from '@mui/styles';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import ErrorIcon from '@mui/icons-material/Error';
import FollowerIcon from '@mui/icons-material/People';
import LeaderIcon from '@mui/icons-material/Person';
import RemoveNodeIcon from '@mui/icons-material/RemoveCircle';
import SaveIcon from '@mui/icons-material/Save';
import { useConfirm } from 'material-ui-confirm';
import { useSnackbar } from 'notistack';
import PropTypes from 'prop-types';
import React, { useContext } from 'react';
import { connect, useDispatch } from 'react-redux';

import ContainerBox from '../../../components/ContainerBox';
import ContainerBreadCrumbs from '../../../components/ContainerBreadCrumbs';
import ContainerHeader from '../../../components/ContainerHeader';
import ContentContainer from '../../../components/ContentContainer';
import WaitDialog from '../../../components/WaitDialog';
import { WebSocketContext } from '../../../websockets/WebSocket';
import { updateCluster, updateClusters } from '../actions/actions';
import SelectNodeDialog from './SelectNodeDialog';
import { getSyncModeLabel } from './clusterutils';
import { useConfirmCancel } from '../../../helpers/useConfirmDialog';

const clusterShape = PropTypes.shape({
    clustername: PropTypes.string,
});

const useStyles = makeStyles((theme) => ({
    root: {
        width: '100%',
    },
}));

const getNodeIcon = (node) => {
    if (node?.error) {
        return (
            <Tooltip title={node.error.message} aria-label="FailedNode">
                <ErrorIcon style={{ color: red[500] }} />
            </Tooltip>
        );
    } else {
        if (node?.leader) {
            return (
                <Tooltip title="Leader" aria-label="Leader">
                    <LeaderIcon style={{ color: green[500] }} id={`cluster-leader-node-icon-${node.nodeid}`} />
                </Tooltip>
            );
        } else {
            return (
                <Tooltip title="Follower" aria-label="Follower">
                    <FollowerIcon id={`cluster-follower-node-icon-${node.nodeid}`} />
                </Tooltip>
            );
        }
    }
};

const ClusterDetail = (props) => {
    const classes = useStyles();
    const [value, setValue] = React.useState(0);
    const [editMode, setEditMode] = React.useState(false);
    const [selectNodeDialogOpen, setSelectNodeDialogOpen] = React.useState(false);
    const [progressDialogOpen, setProgressDialogOpen] = React.useState(false);
    const { enqueueSnackbar } = useSnackbar();

    const { cluster } = props;
    const [updatedCluster, setUpdatedCluster] = React.useState({
        ...cluster,
    });

    const context = useContext(WebSocketContext);
    const dispatch = useDispatch();
    const confirm = useConfirm();
    const confirmCancel = useConfirmCancel();
    const { client: brokerClient } = context;

    const validate = () => {
        if (editMode) {
            return updatedCluster.clustername !== '';
        }
    };

    const addNodeToCluster = async (node) => {
        setSelectNodeDialogOpen(false);
        setProgressDialogOpen(true);
        try {
            await brokerClient.joinCluster(cluster.clustername, node);
            enqueueSnackbar('Node successfully added to cluster', {
                variant: 'success',
            });
            const clusterObject = await brokerClient.getCluster(cluster.clustername);
            dispatch(updateCluster(clusterObject));
            setUpdatedCluster({
                ...clusterObject,
            });
            const clusters = await brokerClient.listClusters();
            dispatch(updateClusters(clusters));
        } catch (error) {
            enqueueSnackbar(`Error adding node "${node.nodeid}" to cluster. Reason: ${error.message || error}`, {
                variant: 'error',
            });
        }
        setProgressDialogOpen(false);
    };

    const removeNodeFromCluster = async (nodeid) => {
        await confirm({
            title: 'Confirm node removal',
            description: `Do you really want to remove the node "${nodeid}" from this cluster?`,
        });

        setProgressDialogOpen(true);
        try {
            await brokerClient.leaveCluster(cluster.clustername, nodeid);
            enqueueSnackbar('Node successfully removed from cluster', {
                variant: 'success',
            });
            const clusterObject = await brokerClient.getCluster(cluster.clustername);
            dispatch(updateCluster(clusterObject));
            setUpdatedCluster({
                ...clusterObject,
            });
            const clusters = await brokerClient.listClusters();
            dispatch(updateClusters(clusters));
        } catch (error) {
            enqueueSnackbar(`Error removing node "${nodeid}" from cluster. Reason: ${error.message || error}`, {
                variant: 'error',
            });
        }
        setProgressDialogOpen(false);
    };

    const onUpdateClusterDetail = async () => {
        try {
            await brokerClient.modifyCluster(updatedCluster);
            enqueueSnackbar('Cluster successfully updated', {
                variant: 'success',
            });
            const clusterObject = await brokerClient.getCluster(updatedCluster.clustername);
            dispatch(updateCluster(clusterObject));
            const clusters = await brokerClient.listClusters();
            dispatch(updateClusters(clusters));
            setEditMode(false);
        } catch (error) {
            enqueueSnackbar(`Error updating cluster. Reason: ${error.message || error}`, { variant: 'error' });
        }
    };

    const onEnableLTS = async (cluster, node) => {
        // TODO
    };

    const onDisableLTS = async (cluster, node) => {
        // TODO
    };

    const onCancelEdit = async () => {
        await confirmCancel({
            title: 'Cancel cluster editing',
            description: `Do you really want to cancel editing this cluster?`,
        });
        setUpdatedCluster({
            ...cluster,
        });
        setEditMode(false);
    };

    return cluster ? (
        [
            <ContentContainer
                breadCrumbs={
                    <ContainerBreadCrumbs
                        title={updatedCluster?.clustername}
                        links={[
                            { name: 'Home', route: '/home' },
                            {
                                name: 'Cluster',
                                route: '/clusters',
                            },
                        ]}
                    />
                }
                overFlowX="hidden"
            >
                <ContainerHeader
                    title={`Edit Cluster: ${updatedCluster?.clustername}`}
                    subTitle="View cluster settings and the assigned broker settings. Click on Edit to change the settings or add an additional broker."
                />
                <FormGroup>
                    <Grid container spacing={2} alignItems="flex-end">
                        <Grid item xs={12} sm={4}>
                            <TextField
                                size="small"
                                margin="normal"
                                required={editMode}
                                disabled={true}
                                id="clustername"
                                label="Name"
                                value={updatedCluster?.clustername}
                                defaultValue=""
                                variant="outlined"
                                fullWidth
                                className={classes.textField}
                            />
                        </Grid>
                        <Grid item xs={12} sm={5}>
                            <TextField
                                size="small"
                                margin="normal"
                                disabled={!editMode}
                                id="description"
                                label="Description"
                                value={updatedCluster?.description}
                                onChange={(event) => {
                                    if (editMode) {
                                        setUpdatedCluster({
                                            ...updatedCluster,
                                            description: event.target.value,
                                        });
                                    }
                                }}
                                defaultValue=""
                                variant="outlined"
                                fullWidth
                                className={classes.textField}
                            />
                        </Grid>
                        <Grid item xs={12} sm={3}>
                            <TextField
                                size="small"
                                disabled={true}
                                margin="normal"
                                id="syncmode"
                                label="Cluster Mode"
                                value={getSyncModeLabel(cluster.syncmode)}
                                defaultValue="full"
                                variant="outlined"
                                fullWidth
                                className={classes.textField}
                            />
                        </Grid>
                        {cluster?.nodes?.map((node, index) => (
                            <Grid item xs={12} sm={4}>
                                <Card variant="outlined">
                                    <CardHeader avatar={getNodeIcon(node)} subheader={node.broker} />
                                    <CardContent style={{ paddingTop: '0px' }}>
                                        <Grid container spacing={1} alignItems="flex-end">
                                            <Grid item xs={12}>
                                                <TextField
                                                    size="small"
                                                    margin="dense"
                                                    disabled={true}
                                                    id={node?.nodeid}
                                                    label="Node ID"
                                                    value={node?.nodeid}
                                                    defaultValue=""
                                                    variant="outlined"
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid item xs={12}>
                                                <TextField
                                                    size="small"
                                                    margin="dense"
                                                    disabled={true}
                                                    id={node?.address}
                                                    label="Address"
                                                    value={node?.address}
                                                    defaultValue=""
                                                    variant="outlined"
                                                    fullWidth
                                                    className={classes.textField}
                                                />
                                            </Grid>
                                            <Grid item xs={12}>
                                                <TextField
                                                    size="small"
                                                    margin="dense"
                                                    disabled={true}
                                                    label="Port"
                                                    value={node?.port}
                                                    defaultValue=""
                                                    variant="outlined"
                                                    fullWidth
                                                    className={classes.textField}
                                                />
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                    <CardActions>
                                        <Button
                                            disabled={!editMode || cluster?.nodes?.length <= 3}
                                            size="small"
                                            onClick={() => removeNodeFromCluster(node.broker)}
                                            startIcon={<RemoveNodeIcon />}
                                        >
                                            Remove
                                        </Button>
                                    </CardActions>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                    {!editMode && (
                        <Grid item xs={12}>
                            <Button
                                variant="contained"
                                style={{ marginTop: '20px' }}
                                size="small"
                                color="primary"
                                startIcon={<EditIcon />}
                                onClick={() => setEditMode(true)}
                            >
                                Edit
                            </Button>
                        </Grid>
                    )}
                    {editMode && [
                        <div style={{ display: 'flex', marginTop: '10px', justifyContent: 'space-between' }}>
                            <Grid item xs={12}>
                                <Button
                                    variant="contained"
                                    size="small"
                                    disabled={!validate()}
                                    color="primary"
                                    style={{ marginRight: '10px', marginTop: '10px' }}
                                    startIcon={<SaveIcon />}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onUpdateClusterDetail();
                                    }}
                                >
                                    Save
                                </Button>
                                <Button
                                    variant="contained"
                                    style={{ marginTop: '10px' }}
                                    size="small"
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onCancelEdit();
                                    }}
                                >
                                    Cancel
                                </Button>
                            </Grid>
                            <div>
                                <Button
                                    variant="contained"
                                    size="small"
                                    color="primary"
                                    style={{ marginTop: '10px', width: '120px' }}
                                    startIcon={<AddIcon />}
                                    onClick={() => setSelectNodeDialogOpen(true)}
                                >
                                    Add Node
                                </Button>
                            </div>
                        </div>,
                    ]}
                </FormGroup>
            </ContentContainer>,
            <SelectNodeDialog
                open={selectNodeDialogOpen}
                handleClose={() => setSelectNodeDialogOpen(false)}
                handleAddNode={(node) => addNodeToCluster(node)}
                cluster={cluster}
            />,
            <WaitDialog
                title="Updating your cluster..."
                open={progressDialogOpen}
                handleClose={() => setProgressDialogOpen(false)}
            />,
        ]
    ) : (
        <Redirect to="/clusters" push />
    );
};

ClusterDetail.propTypes = {
    cluster: clusterShape.isRequired,
};

const mapStateToProps = (state) => {
    return {
        cluster: state.clusters?.cluster,
    };
};

export default connect(mapStateToProps)(ClusterDetail);
