import React, { useEffect, useRef } from 'react';
import JSONEditor from 'jsoneditor';
import 'jsoneditor/dist/jsoneditor.css';

const JsonCodeEditor = ({
    value,
    onChange,
    mode = 'code',
    allowedModes = ['code', 'view', 'form', 'tree'],
    navigationBar = false,
    search = false,
    ace,
    ajv,
    theme,
    className,
}) => {
    const containerRef = useRef(null);
    const editorRef = useRef(null);

    useEffect(() => {
        if (!containerRef.current) {
            return;
        }

        const options = {
            mode,
            modes: allowedModes,
            navigationBar,
            search,
            ace,
            ajv,
            theme,
            onChangeJSON: (json) => {
                if (typeof onChange === 'function') {
                    onChange(json);
                }
            },
        };

        editorRef.current = new JSONEditor(containerRef.current, options);
        editorRef.current.update(value || {});

        return () => {
            if (editorRef.current) {
                editorRef.current.destroy();
                editorRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (!editorRef.current) {
            return;
        }

        const nextValue = value || {};
        try {
            editorRef.current.update(nextValue);
        } catch (error) {
            // Ignore sync failures while user is typing invalid JSON.
        }
    }, [value]);

    return <div ref={containerRef} className={className} />;
};

export default JsonCodeEditor;
