import React from 'react';
import SidebarView from '../SidebarView/SidebarView';

const MenuPermissionTab = ({ value, onChange, readOnly = false, readonlyPermissionIds = [] }) => {
    return (
        <div className="menu-permission-container">
            {!readOnly && (
                <div className="menu-header">
                    <p>
                        <i className="ri-information-line fs-5 text-warning"></i>
                        Việc thay đổi quyền menu sẽ ảnh hưởng trực tiếp đến khả năng truy cập các tính năng của người dùng này trên hệ thống.
                    </p>
                </div>
            )}
            <SidebarView
                initialSelected={value}
                onChange={onChange}
                readOnly={readOnly}
                readonlyPermissionIds={readonlyPermissionIds}
            />
        </div>
    );
};

export default MenuPermissionTab;
