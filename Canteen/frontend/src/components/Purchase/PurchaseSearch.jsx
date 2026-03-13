
import React from 'react';
import { Card, CardBody, Row, Col, Input, Button } from 'reactstrap';
import SearchBar from '../Common/SearchBar';

const PurchaseSearch = ({ searchTerm, onSearch, statusFilter, onStatusChange, onReload }) => {
    return (
        <Card className="mb-4 shadow-sm border-0">
            <CardBody>
                <Row className="g-3 align-items-center">
                    <Col md={8}>
                        <SearchBar
                            value={searchTerm}
                            onChange={onSearch}
                            placeholder="Tìm kiếm phiếu theo mã, nhà cung cấp, kho..."
                        />
                    </Col>
                    <Col md={4}>
                        <div className="d-flex gap-2">
                            <Input
                                type="select"
                                value={statusFilter}
                                onChange={(e) => onStatusChange && onStatusChange(e.target.value)}
                                className="flex-grow-1"
                            >
                                <option value="all">Tất cả trạng thái</option>
                                <option value="done">Hoàn thành</option>
                                <option value="pending">Chờ duyệt</option>
                            </Input>
                            <Button
                                color="soft-primary"
                                onClick={onReload}
                                className="px-3 border-0"
                                title="Làm mới danh sách"
                                style={{ backgroundColor: 'rgba(85, 110, 230, 0.1)', color: '#556ee6' }}
                            >
                                <i className="ri-refresh-line fw-bold"></i>
                            </Button>
                        </div>
                    </Col>
                </Row>
            </CardBody>
        </Card>
    );
};

export default PurchaseSearch;
