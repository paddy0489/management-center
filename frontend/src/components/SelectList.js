import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import Typography from '@mui/material/Typography';
import React, { useState } from 'react';
import { makeStyles } from '@mui/styles';

const checkedIcon = <CheckBoxIcon fontSize="small" />;
const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;

const useStyles = makeStyles((theme) => ({
    disabled: {
        color: theme.palette.text.disabled,
    },
    tagSizeSmall: {},
}));
export default function SelectList({
    values,
    onChange,
    disabled,
    suggestions,
    getValue,
    getLabel,
    variant,
    label,
    className,
}) {
    const [inputValueClients, setInputValueClients] = useState('');
    const classes = useStyles();

    return (
        <Autocomplete
            multiple
            size="small"
            disabled={disabled}
            limitTags={3}
            ChipProps={{ color: 'primary' }}
            options={suggestions}
            className={className}
            disableCloseOnSelect
            getOptionLabel={(option) => (option ? option.label : '')}
            getOptionSelected={(option, value) =>
                option.value === value.value && values.find((val) => value.value === getValue(val))
            }
            value={values.map((value) => ({
                label: getLabel ? getLabel(value) : getValue(value),
                value: getValue(value),
            }))}
            onChange={(ev, selection, ...args) => {
                selection = selection.filter((option) => !option.disabled);
                onChange(ev, selection, ...args);
            }}
            inputValue={inputValueClients}
            onInputChange={(event, newInputValue, reason) => {
                if (reason !== 'reset') {
                    setInputValueClients(newInputValue);
                }
            }}
            renderOption={(option, { selected }) => (
                <React.Fragment>
                    <Checkbox
                        icon={icon}
                        color="primary"
                        checkedIcon={checkedIcon}
                        style={{ marginRight: 8, padding: '2px' }}
                        checked={!!values.find((value) => option.value === getValue(value))}
                        disabled={option.disabled}
                    />
                    <Typography className={option.disabled ? classes.disabled : ''}>{option.label}</Typography>
                </React.Fragment>
            )}
            renderInput={(params) => (
                <TextField
                    {...params}
                    variant={variant || 'standard'}
                    label={label}
                    margin={variant ? 'normal' : 'none'}
                    size="small"
                    placeholder=""
                />
            )}
        />
    );
}
