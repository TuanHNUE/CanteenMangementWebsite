import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './store';
import { authProtectedRoutes, publicRoutes } from './routes/allRoutes';
import Layout from './layouts/Layout';
import { AuthProtected } from './components/AuthProtected';
import { RoleProtected } from './components/RoleProtected';
import './App.css';


function App() {
  return (
    <Provider store={store}>
      <Router>
        <Routes>
          {/* Public Routes */}
          {publicRoutes.map((route, idx) => (
            <Route
              key={idx}
              path={route.path}
              element={
                <React.Fragment>
                  {route.component}
                </React.Fragment>
              }
            />
          ))}

          {/* Protected Routes */}
          {authProtectedRoutes.map((route, idx) => (
            <Route
              key={idx}
              path={route.path}
              element={
                <AuthProtected>
                  <RoleProtected allowedRoles={route.roles}>
                    <Layout>
                      {route.component}
                    </Layout>
                  </RoleProtected>
                </AuthProtected>
              }
            />
          ))}
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;