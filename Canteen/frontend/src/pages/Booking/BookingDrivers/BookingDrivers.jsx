import React from "react";
import DriverManagement from "../../../components/DriverManagement/DriverManagement";
import "./BookingDrivers.scss";

const BookingDrivers = () => {
    return (
        <div className="booking-drivers-page">
            <h2 className="page-title">Quản lý tài xế</h2>

            <DriverManagement />
        </div>
    );
};

export default BookingDrivers;
