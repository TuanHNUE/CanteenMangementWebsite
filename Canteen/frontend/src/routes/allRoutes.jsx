import React from 'react';
import { Navigate } from 'react-router-dom';

// Dashboard
import Dashboard from '../pages/Dashboard';

// Authentication
import Login from '../pages/Login';
import Logout from '../pages/Logout';
import Profile from '../pages/User/Profile';
import Settings from '../pages/User/Settings';

// Canteen
import CanteenConfig from '../pages/Canteen/Config';
import IngredientsManagement from '../pages/Canteen/IngredientsManagement/IngredientsManagement';
import CanteenDishes from '../pages/Canteen/Dishes';
import CanteenMenu from '../pages/Canteen/Menu';
import CanteenInventory from '../pages/Canteen/Inventory';
import CanteenPurchasing from '../pages/Canteen/Purchasing';
import CanteenRegistration from '../pages/Canteen/Registration';
import CanteenRating from '../pages/Canteen/Rating';
import CanteenPayment from '../pages/Canteen/Payment';

// Booking
import BookingRooms from '../pages/Booking/Rooms';
import BookingVehicles from '../pages/Booking/Vehicles';
import BookingDispatch from '../pages/Booking/Dispatch';
import BookingDrivers from '../pages/Booking/Drivers';

// System
import SystemReports from '../pages/System/Reports';
import SystemAdmin from '../pages/System/Admin';
import PaymentManagement from '../pages/System/PaymentManagement/PaymentManagement';
import UomManagement from '../pages/System/UomManagement/UomManagement';

// Errors
import Page404 from '../pages/Errors/404';
import Page403 from '../pages/Errors/403';

// Routes
const authProtectedRoutes = [
    // Dashboard
    { path: "/dashboard", component: <Dashboard /> },
    { path: "/", component: <Navigate to="/dashboard" /> },

    // Canteen
    { path: "/canteen/config", component: <CanteenConfig />, permissionCode: "CONFIG" },
    { path: "/canteen/ingredients", component: <IngredientsManagement />, permissionCode: "INGREDIENTS" },
    { path: "/canteen/dishes", component: <CanteenDishes />, permissionCode: "DISHES" },
    { path: "/canteen/menu", component: <CanteenMenu />, permissionCode: "MENU" },
    { path: "/canteen/inventory", component: <CanteenInventory />, permissionCode: "INVENTORY" },
    { path: "/canteen/purchasing", component: <CanteenPurchasing />, permissionCode: "PURCHASING" },
    { path: "/canteen/registration", component: <CanteenRegistration />, permissionCode: "REGISTRATION" },
    { path: "/canteen/rating", component: <CanteenRating />, permissionCode: "RATING" },
    { path: "/canteen/payment", component: <CanteenPayment />, permissionCode: "PAYMENT" },

    // Booking
    { path: "/booking/rooms", component: <BookingRooms />, permissionCode: "BOOKING_ROOM" },
    { path: "/booking/vehicles", component: <BookingVehicles />, permissionCode: "BOOKING_CAR" },
    { path: "/booking/dispatch", component: <BookingDispatch />, permissionCode: "DISPATCH" },
    { path: "/booking/drivers", component: <BookingDrivers />, permissionCode: "DRIVER" },

    // System
    { path: "/system/reports", component: <SystemReports />, permissionCode: "REPORT" },
    { path: "/system/admin", component: <SystemAdmin />, permissionCode: "SYSTEM_ADMIN" },
    { path: "/system/payment-management", component: <PaymentManagement />, permissionCode: "PAYMENT_ADMIN" },
    { path: "/system/admin/uom", component: <UomManagement />, permissionCode: "SYSTEM_ADMIN" },

    // User - Tất cả auth user
    { path: "/profile", component: <Profile /> },
    { path: "/settings", component: <Settings /> },

    { path: "/403", component: <Page403 /> },
    { path: "*", component: <Page404 /> },
];

const publicRoutes = [
    { path: "/login", component: <Login /> },
    { path: "/logout", component: <Logout /> },
];

export { authProtectedRoutes, publicRoutes, };