import React from "react";
import "../assets/css/Footer.css";

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-left">
                    {new Date().getFullYear()} © Smart Office - Hệ thống quản lý thông minh
                </div>
                <div className="footer-right">
                    Phát triển bởi BKTeam
                </div>
            </div>
        </footer>
    );
};

export default Footer;
