import React from 'react';
import { Card, CardBody, Row, Col, Input, Button } from 'reactstrap';
import SearchBar from '../Common/SearchBar';

const WarehouseFilter = ({ filter, setFilter, onReset }) => {
    return (
        <Card className="mb-4 shadow-sm">
            <CardBody>
                <Row className="g-3 align-items-center">
                    <Col md={8}>
                        <SearchBar
                            value={filter.search}
                            onChange={(value) => setFilter({ ...filter, search: value })}
                            placeholder="Tìm kiếm theo tên, mã kho, địa điểm..."
                        />
                    </Col>
                    <Col md={3}>
                        <Input
                            type="select"
                            value={filter.status}
                            onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                        >
                            <option value="">Tất cả trạng thái</option>
                            <option value="active">Đang hoạt động</option>
                            <option value="inactive">Ngừng hoạt động</option>
                            <option value="maintenance">Đang bảo trì</option>
                        </Input>
                    </Col>
                    <Col md={1}>
                        <Button color="light" onClick={onReset} className="w-100" title="Đặt lại bộ lọc">
                            <i className="ri-refresh-line"></i>
                        </Button>
                    </Col>
                </Row>
            </CardBody>
        </Card>
    );
};

export default WarehouseFilter;
