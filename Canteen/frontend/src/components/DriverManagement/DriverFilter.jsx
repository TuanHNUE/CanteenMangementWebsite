import React from 'react';
import { Card, CardBody, Row, Col, Input, Button } from 'reactstrap';
import SearchBar from '../Common/SearchBar';

const DriverFilter = ({ isAdmin, searchTerm, onSearch, statusFilter, onStatusChange, onReload, onAdd, viewMode, onViewModeChange }) => {
    return (
        <Card className="mb-4 shadow-sm border-0 filter-container">
            <CardBody className="p-3">
                <Row className="g-3 align-items-center">
                    <Col md={5}>
                        {viewMode === "PERFORMANCE" ? (
                            <div className="d-flex align-items-center gap-2">
                                <Button color="light" onClick={() => onViewModeChange("LIST")} title="Quay lại">
                                    <i className="ri-arrow-left-line"></i>
                                </Button>
                                <SearchBar
                                    value={searchTerm}
                                    onChange={onSearch}
                                    placeholder="Tìm tên tài xế..."
                                />
                            </div>
                        ) : (
                            <SearchBar
                                value={searchTerm}
                                onChange={onSearch}
                                placeholder="Tìm tên"
                            />
                        )}
                    </Col>
                    {viewMode !== "PERFORMANCE" && (
                        <Col md={2}>
                            <Input
                                type="select"
                                value={statusFilter}
                                onChange={(e) => onStatusChange(e.target.value)}
                                className="form-select"
                            >
                                <option value="ALL">Tất cả trạng thái</option>
                                <option value="READY">Sẵn sàng</option>
                                <option value="BUSY">Đang làm việc</option>
                                <option value="OFF">Đang nghỉ</option>
                            </Input>
                        </Col>
                    )}
                    <Col md={viewMode === "PERFORMANCE" ? 7 : 5} className="d-flex gap-3 justify-content-end ms-auto">
                        {isAdmin && (
                            <>
                                <Button
                                    color={viewMode === "PERFORMANCE" ? "primary" : "info"}
                                    className="d-flex align-items-center justify-content-center gap-2"
                                    onClick={() => onViewModeChange(viewMode === "PERFORMANCE" ? "LIST" : "PERFORMANCE")}
                                >
                                    <i className={viewMode === "PERFORMANCE" ? "ri-list-check" : "ri-line-chart-line"}></i>
                                    <span className="d-none d-lg-inline">{viewMode === "PERFORMANCE" ? "Danh sách" : "Hiệu suất"}</span>
                                </Button>
                                <Button color="primary" onClick={onAdd} className="flex-grow-1 d-flex align-items-center justify-content-center gap-2">
                                    <i className="ri-user-add-line"></i> <span className="d-none d-lg-inline">Thêm lái xe</span>
                                </Button>
                            </>
                        )}
                        {viewMode !== "PERFORMANCE" && (
                            <button className="reload-btn" onClick={onReload} title="Đặt lại bộ lọc">
                                <i className="ri-refresh-line"></i>
                            </button>
                        )}
                    </Col>
                </Row>
            </CardBody>
        </Card>
    );
};

export default DriverFilter;

