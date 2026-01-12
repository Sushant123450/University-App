import React, { createContext, useState, useEffect, useContext } from 'react';
import { getMenuItems } from '../services/menu';

const MenuContext = createContext();

export const useMenu = () => useContext(MenuContext);

export const MenuProvider = ({ children }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        const items = await getMenuItems();
        const cached = sessionStorage.getItem('menuItems');
        const cachedItems = cached ? JSON.parse(cached) : [];

        const isDifferent = JSON.stringify(items) !== JSON.stringify(cachedItems);

        if (isDifferent) {
          sessionStorage.setItem('menuItems', JSON.stringify(items));
        }

        setMenuItems(items);
      } catch (err) {
        setMenuItems([]);
        console.error('Error fetching menu items:', err);
        setError('Failed to load menu.');
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, []);


  return (
    <MenuContext.Provider value={{ menuItems, loading, error }}>
      {children}
    </MenuContext.Provider>
  );
};
