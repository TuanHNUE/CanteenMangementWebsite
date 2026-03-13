import React from 'react';
import { Input, InputGroup, InputGroupText } from 'reactstrap';
import PropTypes from 'prop-types';

const SearchBar = ({ value, onChange, placeholder = "Tìm kiếm..." }) => {
    return (
        <InputGroup>
            <InputGroupText className="bg-white border-end-0 text-muted">
                <i className="ri-search-line"></i>
            </InputGroupText>
            <Input
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="border-start-0 ps-0"
            />
        </InputGroup>
    );
};

SearchBar.propTypes = {
    value: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
    placeholder: PropTypes.string
};

export default SearchBar;
