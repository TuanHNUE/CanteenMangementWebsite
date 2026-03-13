import React from 'react';
import { Spinner } from 'reactstrap';

const Loading = ({ fullScreen = false, message = "Đang tải...", size = "md" }) => {
    if (fullScreen) {
        return (
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                <Spinner color="primary" style={{ width: '3rem', height: '3rem' }} />
                <h5 className="mt-3 text-primary">{message}</h5>
            </div>
        );
    }

    return (
        <div className="d-flex justify-content-center align-items-center p-4">
            <Spinner color="primary" size={size} />
            <span className="ms-2">{message}</span>
        </div>
    );
};

export default Loading;
