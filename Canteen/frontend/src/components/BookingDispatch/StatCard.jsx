import React from 'react';
import PropTypes from 'prop-types';
import './StatCard.scss';

const StatCard = ({ icon, label, value, color = 'primary', trend }) => {
    return (
        <div className={`stat-card stat-card-${color}`}>
            <div className="stat-card-content">
                <div className="stat-card-header">
                    <p className="stat-card-label">{label}</p>
                    <div className="stat-card-icon">
                        <i className={icon}></i>
                    </div>
                </div>
                <div className="stat-card-body">
                    <h3 className="stat-card-value">{value}</h3>
                    {trend && (
                        <div className={`stat-card-trend ${trend.type}`}>
                            <i className={`ri-arrow-${trend.type === 'up' ? 'up' : 'down'}-line`}></i>
                            <span>{trend.value}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

StatCard.propTypes = {
    icon: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    color: PropTypes.oneOf(['primary', 'success', 'warning', 'danger', 'info', 'purple', 'orange']),
    trend: PropTypes.shape({
        type: PropTypes.oneOf(['up', 'down']),
        value: PropTypes.string
    })
};

export default StatCard;
