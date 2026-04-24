import React from 'react';
import {
    Navigate,
    Route as RouterRoute,
    Routes,
    useLocation,
    useNavigate,
    useParams,
} from 'react-router-dom';

export function useHistory() {
    const navigate = useNavigate();

    return {
        push: (to, state) => navigate(to, { state }),
        replace: (to, state) => navigate(to, { replace: true, state }),
        goBack: () => navigate(-1),
        goForward: () => navigate(1),
        go: (delta) => navigate(delta),
    };
}

export function Redirect({ to, push, ...props }) {
    return <Navigate to={to} replace={push ? false : true} {...props} />;
}

export function Route({ component: Component, element, children, path, ...props }) {
    let renderedElement = element;

    if (!renderedElement) {
        if (Component) {
            renderedElement = <Component />;
        } else if (typeof children === 'function') {
            renderedElement = children({});
        } else {
            renderedElement = children;
        }
    }

    const normalizedPath = path === '/' ? '*' : path;

    return <RouterRoute path={normalizedPath} element={renderedElement} {...props} />;
}

export function Switch({ children }) {
    return <Routes>{children}</Routes>;
}

export function withRouter(Component) {
    function ComponentWithRouterProps(props) {
        const location = useLocation();
        const navigate = useNavigate();
        const params = useParams();

        return <Component {...props} location={location} navigate={navigate} params={params} />;
    }

    const displayName = Component.displayName || Component.name || 'Component';
    ComponentWithRouterProps.displayName = `withRouter(${displayName})`;

    return ComponentWithRouterProps;
}
