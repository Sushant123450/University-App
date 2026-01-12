import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  const isAuthenticated = sessionStorage.getItem('authenticated') === 'true';

  return isAuthenticated ? children : <Navigate to="/view" />;
};

export default PrivateRoute;
