import React from 'react';
import PropTypes from 'prop-types';

const ParticlesAuth = ({ children }) => {
    return (
        <div className="auth-page-wrapper">
            <div className="auth-page-background">
                <div className="particles-container">
                    {[...Array(50)].map((_, i) => (
                        <div
                            key={i}
                            className="particle-dot"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 5}s`,
                                animationDuration: `${3 + Math.random() * 4}s`
                            }}
                        />
                    ))}
                </div>
            </div>
            <div className="auth-page-content-wrapper">
                {children}
            </div>
            <style jsx>{`
                .auth-page-wrapper {
                    position: relative;
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #405189 0%, #0f3460 100%);
                    overflow: hidden;
                }

                .auth-page-background {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    z-index: 0;
                    background: 
                        radial-gradient(ellipse at 50% 50%, rgba(64, 81, 137, 0.8) 0%, rgba(15, 52, 96, 0.9) 100%),
                        url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxkZWZzPjxwYXR0ZXJuIGlkPSJncmlkIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiPjxwYXRoIGQ9Ik0gNDAgMCBMIDAgMCAwIDQwIiBmaWxsPSJub25lIiBzdHJva2U9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==');
                }

                .particles-container {
                    width: 100%;
                    height: 100%;
                    position: relative;
                }

                .particle-dot {
                    position: absolute;
                    width: 3px;
                    height: 3px;
                    background: rgba(255, 255, 255, 0.6);
                    border-radius: 50%;
                    animation: float linear infinite;
                }

                @keyframes float {
                    0% {
                        transform: translateY(0px) translateX(0px);
                        opacity: 0;
                    }
                    10% {
                        opacity: 0.6;
                    }
                    90% {
                        opacity: 0.6;
                    }
                    100% {
                        transform: translateY(-20px) translateX(${Math.random() > 0.5 ? '' : '-'}10px);
                        opacity: 0;
                    }
                }

                .auth-page-content-wrapper {
                    position: relative;
                    z-index: 1;
                    width: 100%;
                }
            `}</style>
        </div>
    );
};

ParticlesAuth.propTypes = {
    children: PropTypes.node,
};

export default ParticlesAuth;
