import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getLayoutMenuData } from "./LayoutMenuData";
import "../assets/css/Sidebar.css";

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const location = useLocation();
    const menuData = useMemo(() => getLayoutMenuData(), []);

    // Track open state by item id
    const [openMap, setOpenMap] = useState({});

    const toggleOpen = (id) => {
        setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    // Auto-open parent groups based on current route
    useEffect(() => {
        const findParentIds = (items, path, parents = []) => {
            let result = [];

            for (const item of items) {
                if (item.link && path.startsWith(item.link)) {
                    // Found a matching leaf - return all its parents
                    result = [...parents];
                }

                if (item.children && item.children.length > 0) {
                    // Search in children, passing this item as a parent
                    const childResult = findParentIds(item.children, path, [...parents, item.id]);
                    if (childResult.length > 0) {
                        result = childResult;
                    }
                }
            }

            return result;
        };

        const parentIds = findParentIds(menuData, location.pathname);
        if (parentIds.length > 0) {
            setOpenMap((prev) => {
                const newMap = { ...prev };
                parentIds.forEach(id => {
                    newMap[id] = true;
                });
                return newMap;
            });
        }
    }, [location.pathname, menuData]);

    const isActivePath = (link) => {
        if (!link) return false;
        // Use exact match only to prevent parent routes from being active
        return location.pathname === link;
    };

    const closeOnMobile = () => {
        if (window.innerWidth <= 768) toggleSidebar();
    };

    const renderMenuItem = (item, level = 0) => {
        // Headers only exist at top-level
        if (item.isHeader) {
            return (
                <div key={`${item.label}-${level}`} className="menu-header">
                    {item.label}
                </div>
            );
        }

        const hasChildren = Array.isArray(item.children) && item.children.length > 0;
        const isOpenNode = !!openMap[item.id];
        const active = isActivePath(item.link);

        // Indent by level
        const paddingLeft = 16 + level * 14;

        if (hasChildren) {
            return (
                <div key={item.id} className="menu-node">
                    <button
                        type="button"
                        className={`menu-item menu-item-toggle ${isOpenNode ? "open" : ""} ${active ? "active" : ""}`}
                        style={{ paddingLeft }}
                        onClick={() => toggleOpen(item.id)}
                    >
                        <i className={item.icon}></i>
                        <span>{item.label}</span>
                        <i className={`ri-arrow-down-s-line menu-caret ${isOpenNode ? "rotated" : ""}`}></i>
                    </button>

                    {isOpenNode && (
                        <div className="submenu">
                            {item.children.map((child) => renderMenuItem(child, level + 1))}
                        </div>
                    )}
                </div>
            );
        }

        // Normal link item
        return (
            <Link
                key={item.id}
                to={item.link}
                className={`menu-item ${active ? "active" : ""}`}
                style={{ paddingLeft }}
                onClick={closeOnMobile}
            >
                <i className={item.icon}></i>
                <span>{item.label}</span>
            </Link>
        );
    };

    return (
        <>
            <aside className={`sidebar ${isOpen ? "open" : ""}`}>
                <div className="sidebar-header">
                    <div className="app-logo">
                        <i className="ri-building-line"></i>
                        <span>Smart App</span>
                    </div>
                </div>

                <nav className="sidebar-menu">
                    {menuData && Array.isArray(menuData) && menuData.map((item) => renderMenuItem(item, 0))}
                </nav>
            </aside>

            {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}
        </>
    );
};

export default Sidebar;