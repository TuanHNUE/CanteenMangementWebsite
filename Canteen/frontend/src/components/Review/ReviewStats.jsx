import React from 'react';
import { Card, CardBody, Row, Col } from 'reactstrap';

export default function ReviewStats({ stats }) {
  const gradients = {
    5: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', // Hoàn thành (Green)
    4: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', // Blue
    3: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', // Chờ duyệt (Pink/Red)
    2: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', // Tổng số phiếu (Purple)
    1: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)'  // Soft Red
  };

  return (
    <Row className="mb-3 g-2">
      {[5, 4, 3, 2, 1].map((star) => (
        <Col key={star} style={{ flex: '1', minWidth: '180px' }}>
          <Card className="text-white border-0 shadow-sm" style={{ background: gradients[star], borderRadius: '12px' }}>
            <CardBody className="d-flex justify-content-between align-items-center p-3">
              <div>
                <p className="mb-0 opacity-75 fw-medium font-size-12 text-white">{star} SAO</p>
                <h4 className="mb-0 fw-bold text-white">{stats[star] || 0}%</h4>
              </div>
            </CardBody>
          </Card>
        </Col>
      ))}
    </Row>
  );
}
