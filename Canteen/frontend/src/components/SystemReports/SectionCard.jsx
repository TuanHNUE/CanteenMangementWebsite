// SectionCard.jsx
// Reusable card wrapper with title, optional subtitle, and right-side action slot.
import React from 'react';
import { Card, CardBody } from 'reactstrap';
import PropTypes from 'prop-types';

const SectionCard = ({ title, subtitle, actions, children, className = '' }) => (
    <Card className={`section-card mb-4 ${className}`}>
        <CardBody>
            {(title || actions) && (
                <div className="section-card__header">
                    <div className="section-card__titles">
                        {title && <h6 className="section-card__title">{title}</h6>}
                        {subtitle && <p className="section-card__subtitle">{subtitle}</p>}
                    </div>
                    {actions && <div className="section-card__actions">{actions}</div>}
                </div>
            )}
            {children}
        </CardBody>
    </Card>
);

SectionCard.propTypes = {
    title: PropTypes.string,
    subtitle: PropTypes.string,
    actions: PropTypes.node,
    children: PropTypes.node.isRequired,
    className: PropTypes.string,
};

export default SectionCard;
