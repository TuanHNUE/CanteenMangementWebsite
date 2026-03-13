import React from 'react';
import { Card, CardBody } from 'reactstrap';

const DriverStats = ({ stats }) => {
    const statItems = [
        {
            title: 'TỔNG LÁI XE',
            value: stats.total || 0,
            gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            unit: 'Nhân sự'
        },
        {
            title: 'SẴN SÀNG',
            value: stats.ready || 0,
            gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            unit: 'Sẵn sàng'
        },
        {
            title: 'ĐANG LÀM VIỆC',
            value: stats.busy || 0,
            gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            unit: 'Làm việc'
        },
        {
            title: 'ĐANG NGHỈ',
            value: stats.off || 0,
            gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            unit: 'Đang nghỉ'
        }
    ];

    return (
        <div className="driver-stats-grid mb-3">
            {statItems.map((item, idx) => (
                <Card key={idx} className="text-white border-0 shadow-sm" style={{ background: item.gradient, borderRadius: '12px' }}>
                    <CardBody className="d-flex justify-content-between align-items-center p-3">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12 text-white">{item.title}</p>
                            <h4 className="mb-0 fw-bold text-white">
                                {item.value} <small className="font-size-11 opacity-75">{item.unit}</small>
                            </h4>
                        </div>
                    </CardBody>
                </Card>
            ))}
        </div>
    );
};


export default DriverStats;
