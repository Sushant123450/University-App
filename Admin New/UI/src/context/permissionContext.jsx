import React, { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { getPermissions } from "../services/permission";

const PermissionContext = createContext();

export const PermissionProvider = ({ children }) => {
    const [permissions, setPermissions] = useState(null);
    const [loading, setLoading] = useState(true);
    const location = useLocation();

    const fetchPermissions = async (path) => {
        try {
            setLoading(true);

            const currentPath = !!path ? path : location.pathname;

            const permissionsData = await getPermissions(currentPath);

            if (permissionsData) {
                setPermissions(permissionsData || null);
            } else {
                setPermissions([]);
            }
        } catch (err) {
            setPermissions([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPermissions();
    }, [location.pathname]);

    return (
        <PermissionContext.Provider value={{ permissions, loading, fetchPermissions }}>
            {children}
        </PermissionContext.Provider>
    );
};

export const usePermissions = () => useContext(PermissionContext);
