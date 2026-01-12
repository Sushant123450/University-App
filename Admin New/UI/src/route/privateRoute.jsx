import { Navigate, Outlet } from "react-router-dom";
import Layout from "../layout/layout";
import { MenuProvider } from "../context/menuContext";
import { useEffect, useState } from "react";

const PrivateRoute = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkToken = () => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    checkToken();
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/404" />;
  }

  return (
    <MenuProvider>
      <Layout>
        <Outlet />
      </Layout>
    </MenuProvider>
  );
};

export default PrivateRoute;
