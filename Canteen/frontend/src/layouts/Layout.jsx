import React, { useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import "../assets/css/Layout.css";

const Layout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    return (
        <div className="layout-wrapper">
            <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
            <div className="main-wrapper">
                <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />
                <main className="main-content">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;