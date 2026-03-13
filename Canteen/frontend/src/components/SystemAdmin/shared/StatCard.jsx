import React from "react";
import { Card, CardBody } from "reactstrap";
import PropTypes from "prop-types";
import "./StatCard.scss";

const StatCard = ({ label, value, icon, variant }) => {
    return (
        <Card className={`stat-card-admin stat-card-${variant}`}>
            <CardBody className="stat-card-body">
                <div className="stat-content">
                    <div className="stat-icon">
                        <i className={icon}></i>
                    </div>

                    <div className="stat-info">
                        <div className="stat-value">{value}</div>
                        <div className="stat-label">{label}</div>
                    </div>
                </div>
            </CardBody>
        </Card>
    );
};

StatCard.propTypes = {
    label: PropTypes.string.isRequired,
    value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    icon: PropTypes.string.isRequired,
    variant: PropTypes.oneOf(["primary", "success", "warning", "info", "danger"]).isRequired,
};

export default StatCard;
