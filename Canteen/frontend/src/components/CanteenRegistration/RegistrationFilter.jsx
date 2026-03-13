import React from 'react';
import { Card, CardBody, Input, Row, Col, Button } from 'reactstrap';
import SearchBar from '../Common/SearchBar';

const RegistrationFilter = ({ filter, onFilterChange, onReset }) => {

    return (
        <Card className="mb-4 shadow-sm">
            <CardBody>
                <Row className="align-items-center">
                    <Col md={6} xs={12} className="mb-3 mb-md-0">
                        <div className="search-box">
                            <SearchBar
                                placeholder="Tìm kiếm theo mã đăng ký, ngày ăn..."
                                value={filter.search}
                                onChange={(value) => onFilterChange('search', value)}
                            />
                        </div>
                    </Col>
                    <Col md={4} xs={12} className="mb-3 mb-md-0">
                        <Input
                            type="select"
                            className="form-control"
                            onChange={(e) => onFilterChange('type', e.target.value)}
                            value={filter.type}
                            style={{ height: '38px' }}
                        >
                            <option value="">Tất cả loại</option>
                            <option value="regular">Suất thường</option>
                            <option value="guest">Suất khách</option>
                        </Input>
                    </Col>
                    <Col md={2} xs={12} className="text-md-end">
                        <Button color="light" className="btn-rounded w-100" onClick={onReset}>
                            <i className="ri-refresh-line me-1"></i> Làm mới
                        </Button>
                    </Col>
                </Row>
            </CardBody>
        </Card>
    );
};

export default RegistrationFilter;
