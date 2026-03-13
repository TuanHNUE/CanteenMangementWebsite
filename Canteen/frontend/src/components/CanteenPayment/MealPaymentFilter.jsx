import React from 'react';
import { Row, Col, FormGroup, Label, Input, Button } from 'reactstrap';
import PropTypes from 'prop-types';
import './MealPaymentTab.scss';

/**
 * MealPaymentFilter - Filter component for meal payment tab
 * Allows filtering by day/month/year with appropriate date pickers
 */
const MealPaymentFilter = ({ mode, onModeChange, filterValue, onFilterChange, onApply }) => {
    const handleDateChange = (e) => {
        onFilterChange({ ...filterValue, date: e.target.value });
    };

    const handleMonthChange = (e) => {
        onFilterChange({ ...filterValue, month: parseInt(e.target.value) });
    };

    const handleYearChange = (e) => {
        onFilterChange({ ...filterValue, year: parseInt(e.target.value) });
    };

    // Generate year options (current year ± 2 years)
    const currentYear = new Date().getFullYear();
    const yearOptions = [];
    for (let i = currentYear - 2; i <= currentYear + 1; i++) {
        yearOptions.push(i);
    }

    // Generate month options
    const monthOptions = [
        { value: 1, label: 'Tháng 1' },
        { value: 2, label: 'Tháng 2' },
        { value: 3, label: 'Tháng 3' },
        { value: 4, label: 'Tháng 4' },
        { value: 5, label: 'Tháng 5' },
        { value: 6, label: 'Tháng 6' },
        { value: 7, label: 'Tháng 7' },
        { value: 8, label: 'Tháng 8' },
        { value: 9, label: 'Tháng 9' },
        { value: 10, label: 'Tháng 10' },
        { value: 11, label: 'Tháng 11' },
        { value: 12, label: 'Tháng 12' },
    ];

    return (
        <div className="meal-payment-filter">
            <Row className="align-items-end g-3">
                {/* Mode Selector */}
                <Col xs="12" md="auto">
                    <FormGroup>
                        <Label className="fw-semibold">Lọc theo</Label>
                        <div className="btn-group w-100" role="group">
                            <button
                                type="button"
                                className={`btn btn-sm ${mode === 'day' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => onModeChange('day')}
                            >
                                Ngày
                            </button>
                            <button
                                type="button"
                                className={`btn btn-sm ${mode === 'month' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => onModeChange('month')}
                            >
                                Tháng
                            </button>
                            <button
                                type="button"
                                className={`btn btn-sm ${mode === 'year' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => onModeChange('year')}
                            >
                                Năm
                            </button>
                        </div>
                    </FormGroup>
                </Col>

                {/* Date Picker based on mode */}
                {mode === 'day' && (
                    <Col xs="12" md="auto">
                        <FormGroup>
                            <Label className="fw-semibold">Chọn ngày</Label>
                            <Input
                                type="date"
                                value={filterValue.date || ''}
                                onChange={handleDateChange}
                                max={new Date().toISOString().split('T')[0]}
                            />
                        </FormGroup>
                    </Col>
                )}

                {mode === 'month' && (
                    <>
                        <Col xs="6" md="auto">
                            <FormGroup>
                                <Label className="fw-semibold">Tháng</Label>
                                <Input
                                    type="select"
                                    value={filterValue.month || ''}
                                    onChange={handleMonthChange}
                                >
                                    <option value="">Chọn tháng</option>
                                    {monthOptions.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </Input>
                            </FormGroup>
                        </Col>
                        <Col xs="6" md="auto">
                            <FormGroup>
                                <Label className="fw-semibold">Năm</Label>
                                <Input
                                    type="select"
                                    value={filterValue.year || ''}
                                    onChange={handleYearChange}
                                >
                                    <option value="">Chọn năm</option>
                                    {yearOptions.map(year => (
                                        <option key={year} value={year}>{year}</option>
                                    ))}
                                </Input>
                            </FormGroup>
                        </Col>
                    </>
                )}

                {mode === 'year' && (
                    <Col xs="12" md="auto">
                        <FormGroup>
                            <Label className="fw-semibold">Chọn năm</Label>
                            <Input
                                type="select"
                                value={filterValue.year || ''}
                                onChange={handleYearChange}
                            >
                                <option value="">Chọn năm</option>
                                {yearOptions.map(year => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </Input>
                        </FormGroup>
                    </Col>
                )}

                {/* Apply Button */}
                <Col xs="12" md="auto">
                    <FormGroup>
                        <Button color="primary" size="md" onClick={onApply} className="w-100">
                            <i className="ri-search-line me-1"></i>
                            Áp dụng
                        </Button>
                    </FormGroup>
                </Col>
            </Row>
        </div>
    );
};

MealPaymentFilter.propTypes = {
    mode: PropTypes.oneOf(['day', 'month', 'year']).isRequired,
    onModeChange: PropTypes.func.isRequired,
    filterValue: PropTypes.shape({
        date: PropTypes.string,
        month: PropTypes.number,
        year: PropTypes.number,
    }).isRequired,
    onFilterChange: PropTypes.func.isRequired,
    onApply: PropTypes.func.isRequired,
};

export default MealPaymentFilter;
