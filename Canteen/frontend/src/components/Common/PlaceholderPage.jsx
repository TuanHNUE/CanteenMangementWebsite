import React from 'react';
import { Container, Card, CardBody } from 'reactstrap';

const PlaceholderPage = ({ title }) => {
    document.title = `${title} | Smart App`;
    return (
        <div className="page-content">
            <Container fluid>
                <Card>
                    <CardBody>
                        <h1>{title}</h1>
                        <p className="text-muted">Đây là trang {title}</p>
                    </CardBody>
                </Card>
            </Container>
        </div>
    );
};

export default PlaceholderPage;
