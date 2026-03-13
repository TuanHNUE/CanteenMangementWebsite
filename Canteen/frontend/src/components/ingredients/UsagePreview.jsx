import React, { useState } from 'react';
import { formatCurrency, formatUOM } from '../../utils/format';
import './UsagePreview.css';

const UsagePreview = ({ ingredient, uom }) => {
    const [copied, setCopied] = useState(false);

    const standardizedData = {
        id: ingredient.id,
        code: ingredient.code,
        name: ingredient.name,
        uom: uom ? {
            id: uom.id,
            code: uom.code,
            name: uom.name
        } : null,
        price: ingredient.price,
        group: ingredient.group ? {
            id: ingredient.group.id,
            code: ingredient.group.code,
            name: ingredient.group.name
        } : null
    };

    const jsonString = JSON.stringify(standardizedData, null, 2);

    const handleCopy = () => {
        navigator.clipboard.writeText(jsonString);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="usage-preview">
            <div className="usage-preview__info">
                <p className="usage-preview__description">
                    Bản xem trước này mô tả cách nguyên liệu sẽ được sử dụng trong Dish Builder.
                    Dữ liệu theo định dạng chuẩn và đã gắn ĐVT.
                </p>
            </div>

            <div className="usage-preview__card">
                <div className="usage-preview__header">
                    <h4>{ingredient.name}</h4>
                    <span className="usage-preview__code">{ingredient.code}</span>
                </div>

                <div className="usage-preview__details">
                    <div className="detail-row">
                        <span className="detail-label">Đơn vị tính:</span>
                        <span className="detail-value">{uom ? formatUOM(uom) : 'N/A'}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Giá/đơn vị:</span>
                        <span className="detail-value price">{formatCurrency(ingredient.price)}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Loại:</span>
                        <span className="detail-value">
                            {ingredient.group ? ingredient.group.name : '—'}
                        </span>
                    </div>
                    {ingredient.notes && (
                        <div className="detail-row">
                            <span className="detail-label">Ghi chú:</span>
                            <span className="detail-value">{ingredient.notes}</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="usage-preview__json">
                <div className="usage-preview__json-header">
                    <h5>ĐỊNH DẠNG CHUẨN</h5>
                    <button
                        className={`copy-btn ${copied ? 'copied' : ''}`}
                        onClick={handleCopy}
                        title="Sao chép vào clipboard"
                    >
                        {copied ? (
                            <>
                                <i className="ri-check-line"></i>
                                Đã sao chép
                            </>
                        ) : (
                            <>
                                <i className="ri-file-copy-line"></i>
                                Sao chép
                            </>
                        )}
                    </button>
                </div>
                <pre className="usage-preview__code-block">
                    <code>{jsonString}</code>
                </pre>
            </div>

            <div className="usage-preview__note">
                <i className="ri-information-line"></i>
                <p>
                    Khi tạo món ăn, nguyên liệu này sẽ được tham chiếu bằng <strong>ID</strong>{' '}
                    và dữ liệu ĐVT sẽ được tự động điền.
                </p>
            </div>
        </div>
    );
};

export default UsagePreview;
