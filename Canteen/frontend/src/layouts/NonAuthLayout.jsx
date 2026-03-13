import React, { useEffect } from "react";
import "../assets/css/NonAuthLayout.css";

const NonAuthLayout = ({ children }) => {
    useEffect(() => {
        document.body.classList.add("non-auth-page");

        return () => {
            document.body.classList.remove("non-auth-page");
        };
    }, []);

    return (
        <div className="non-auth-layout">
            <div className="non-auth-container">
                {children}
            </div>
        </div>
    );
};

export default NonAuthLayout;
