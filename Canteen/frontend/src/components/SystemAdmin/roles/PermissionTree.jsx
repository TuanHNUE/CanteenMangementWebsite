import React, { useMemo } from 'react';
import { Row, Col, Card, CardBody, Badge, Input, Label, Collapse } from 'reactstrap';
import PropTypes from 'prop-types';

const PermissionTree = ({ permissions, selectedPermissions, onChange, searchTerm }) => {
    const groupedPermissions = useMemo(() => {
        const groups = {};

        permissions.forEach(perm => {
            if (searchTerm) {
                const matchesSearch =
                    perm.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    perm.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    perm.module.toLowerCase().includes(searchTerm.toLowerCase());

                if (!matchesSearch) return;
            }

            if (!groups[perm.module]) {
                groups[perm.module] = [];
            }
            groups[perm.module].push(perm);
        });

        return groups;
    }, [permissions, searchTerm]);

    const handleModuleToggle = (moduleName, isChecked) => {
        const modulePerms = groupedPermissions[moduleName] || [];
        const modulePermIds = modulePerms.map(p => p.id);

        let newSelected = [...selectedPermissions];

        if (isChecked) {
            const toAdd = modulePermIds.filter(id => !selectedPermissions.includes(id));
            newSelected = [...newSelected, ...toAdd];
        } else {
            newSelected = newSelected.filter(id => !modulePermIds.includes(id));
        }

        onChange(newSelected);
    };

    const handlePermissionToggle = (permId, isChecked) => {
        if (isChecked) {
            onChange([...selectedPermissions, permId]);
        } else {
            onChange(selectedPermissions.filter(id => id !== permId));
        }
    };

    const getModuleStatus = (moduleName) => {
        const modulePerms = groupedPermissions[moduleName] || [];
        if (modulePerms.length === 0) return { checked: false, text: '' };

        const selectedCount = modulePerms.filter(p => selectedPermissions.includes(p.id)).length;

        if (selectedCount === modulePerms.length) return { checked: true, indeterminate: false, text: '(All)' };
        if (selectedCount === 0) return { checked: false, indeterminate: false, text: '' };
        return { checked: false, indeterminate: true, text: `(${selectedCount}/${modulePerms.length})` };
    };

    const sortedModules = Object.keys(groupedPermissions).sort();

    if (sortedModules.length === 0) {
        return <p className="text-center text-muted my-4">Không tìm thấy quyền nào phù hợp</p>;
    }

    return (
        <div className="permission-tree">
            <Row>
                {sortedModules.map(moduleName => {
                    const status = getModuleStatus(moduleName);
                    const permissions = groupedPermissions[moduleName];

                    return (
                        <Col md={12} key={moduleName} className="mb-3">
                            <Card className="border shadow-none bg-light">
                                <CardBody className="py-2 px-3">
                                    <div className="d-flex align-items-center justify-content-between mb-2 pb-2 border-bottom">
                                        <div className="d-flex align-items-center gap-2">
                                            <Input
                                                type="checkbox"
                                                checked={status.checked}
                                                innerRef={(input) => { if (input) input.indeterminate = status.indeterminate; }}
                                                onChange={(e) => handleModuleToggle(moduleName, e.target.checked)}
                                                id={`module-${moduleName}`}
                                            />
                                            <Label htmlFor={`module-${moduleName}`} className="mb-0 fw-bold cursor-pointer text-primary">
                                                Module: {moduleName} <small className="text-muted fw-normal">{status.text}</small>
                                            </Label>
                                        </div>
                                        <Badge color="light" className="text-muted border">
                                            {permissions.length} quyền
                                        </Badge>
                                    </div>

                                    <Row>
                                        {permissions.map(perm => {
                                            const isSelected = selectedPermissions.includes(perm.id);
                                            return (
                                                <Col md={6} lg={4} key={perm.id} className="mb-2">
                                                    <div className="form-check">
                                                        <Input
                                                            type="checkbox"
                                                            className="form-check-input"
                                                            id={`perm-${perm.id}`}
                                                            checked={isSelected}
                                                            onChange={(e) => handlePermissionToggle(perm.id, e.target.checked)}
                                                        />
                                                        <Label className="form-check-label w-100 cursor-pointer text-wrap small" htmlFor={`perm-${perm.id}`} title={perm.code}>
                                                            <div className="fw-semibold text-dark">{perm.description}</div>
                                                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>{perm.code}</div>
                                                        </Label>
                                                    </div>
                                                </Col>
                                            );
                                        })}
                                    </Row>
                                </CardBody>
                            </Card>
                        </Col>
                    );
                })}
            </Row>
        </div>
    );
};

PermissionTree.propTypes = {
    permissions: PropTypes.array.isRequired,
    selectedPermissions: PropTypes.array.isRequired,
    onChange: PropTypes.func.isRequired,
    searchTerm: PropTypes.string
};

export default PermissionTree;
