import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  IoIosArrowDown,
  IoMdToday,
  IoIosCalendar,
} from "react-icons/io";
import { LuUsersRound, LuCalendarClock } from "react-icons/lu";
import { MdOutlineSpaceDashboard, MdOutlineDashboardCustomize } from "react-icons/md";
import { useMenu } from "../context/menuContext";

const Sidebar = ({ isOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { menuItems, loading, error } = useMenu();

  const [openGroups, setOpenGroups] = useState([]);
  const [openSubMenus, setOpenSubMenus] = useState([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const [activeSubIndex, setActiveSubIndex] = useState(null);
  const [activeSubSubIndex, setActiveSubSubIndex] = useState(null);
  const [groupedItems, setGroupedItems] = useState({});

  useEffect(() => {
    if (!menuItems.error && menuItems.length > 0) {
      const groups = {};
      menuItems.forEach(item => {
        const prefix = item.label.split(' - ')[0];
        if (!groups[prefix]) {
          groups[prefix] = {
            label: prefix,
            logo: item.logo,
            subItems: []
          };
        }
        groups[prefix].subItems.push({
          ...item,
          label: item.label
        });
      });
      setGroupedItems(groups);
    }
  }, [menuItems]);

  useEffect(() => {
    if (Object.keys(groupedItems).length > 0) {
      const groupKeys = Object.keys(groupedItems);

      groupKeys.forEach((groupKey, groupIndex) => {
        const group = groupedItems[groupKey];

        group.subItems.forEach((subItem, subIndex) => {
          if (subItem.path === location.pathname) {
            setActiveIndex(groupIndex);
            setActiveSubIndex(subIndex);
            setActiveSubSubIndex(null);
            setOpenGroups(prev => [...new Set([...prev, groupIndex])]);
            setOpenSubMenus(prev => [...new Set([...prev, `${groupIndex}-${subIndex}`])]);
          }

          subItem.subItems.forEach((subSubItem, subSubIndex) => {
            if (subSubItem.path === location.pathname) {
              setActiveIndex(groupIndex);
              setActiveSubIndex(subIndex);
              setActiveSubSubIndex(subSubIndex);
              setOpenGroups(prev => [...new Set([...prev, groupIndex])]);
              setOpenSubMenus(prev => [...new Set([...prev, `${groupIndex}-${subIndex}`])]);
            }
          });
        });
      });
    }
  }, [location, groupedItems]);

  const getIcon = (logo) => {
    if (typeof logo === 'string' && logo.startsWith('http')) {
      return <img src={logo} className="rounded-full h-full w-full" />;
    }

    const iconMap = {
      LuUsersRound: <LuUsersRound />,
      LuCalendarClock: <LuCalendarClock />,
      MdOutlineSpaceDashboard: <MdOutlineSpaceDashboard />,
      MdOutlineDashboardCustomize: <MdOutlineDashboardCustomize className="rounded-full" />
    };
    return iconMap[logo?.trim()] || <IoIosCalendar />;
  };

  const toggleGroup = (groupIndex) => {
    setOpenGroups(prev =>
      prev.includes(groupIndex)
        ? prev.filter(i => i !== groupIndex)
        : [...prev, groupIndex]
    );
  };

  const toggleSubMenu = (groupIndex, subIndex) => {
    const key = `${groupIndex}-${subIndex}`;
    setOpenSubMenus(prev =>
      prev.includes(key)
        ? prev.filter(i => i !== key)
        : [...prev, key]
    );
  };

  const sidebarClasses = `transition-all overflow-y-auto duration-300 ease-in-out h-full bg-white border-r shadow-sm z-[10] ${isOpen ? "w-80" : "w-20"}`;
  const labelClasses = `ml-3 whitespace-nowrap text-lg ${isOpen
    ? "opacity-100 w-auto max-w-full transition-all duration-300 ease-in-out delay-150"
    : "opacity-0 w-0 max-w-0 transition-all duration-200 ease-in-out"
    }`;

  // Animation classes
  const parentMenuAnimation = "transition-all duration-500 ease-[cubic-bezier(0.45,0,0.2,1)] overflow-hidden";
  const subMenuAnimation = "transition-all duration-500 ease-[cubic-bezier(0.45,0,0.2,1)] overflow-hidden";
  const subSubMenuAnimation = "transition-all duration-200 ease-in-out overflow-hidden";

  if (loading) return <div className="p-4 text-gray-500">Loading...</div>;
  if (error) return <div className="p-4 text-red-500">{error}</div>;

  return (
    <div className={sidebarClasses}>
      <ul className="py-4">
        {!menuItems.error && Object.keys(groupedItems).map((groupKey, groupIndex) => {
          const group = groupedItems[groupKey];
          const isGroupOpen = openGroups.includes(groupIndex);
          const hasSubItems = group.subItems && group.subItems.length > 0;

          return (
            <li key={groupIndex} className="mb-1">
              {/* Group header (BSBI, GISMA) */}
              <button
                onClick={() => toggleGroup(groupIndex)}
                className={`flex items-center w-full px-4 py-2 text-gray-800 hover:text-primaryColor hover:bg-gray-100 rounded-md
                  ${activeIndex === groupIndex ? "border-l-4 border-primaryColor bg-gray-100" : ""}
                  transition-colors duration-200 ease-in-out`}
              >
                <div className="text-2xl h-12 w-12 flex items-center justify-center">
                  {getIcon(group.logo)}
                </div>
                {isOpen &&
                  <span className="overflow-hidden">
                    <span className={labelClasses}>{group.label}</span>
                  </span>
                }
                {hasSubItems && isOpen && (
                  <span className={`ml-auto text-lg transition-transform duration-300 ease-in-out ${isGroupOpen ? "rotate-180" : ""}`}>
                    <IoIosArrowDown />
                  </span>
                )}
              </button>

              {/* First level sub-items (BSBI - Enrolments, Gisma - Interviews) */}
              <div className={`${parentMenuAnimation} ${isGroupOpen ? "max-h-[1000px] opacity-100" : "opacity-0 max-h-0"}`}>
                {hasSubItems && (
                  <ul className={`${isOpen ? "ml-8" : "ml-0"} mt-1 space-y-1`}>
                    {group.subItems.map((subItem, subIndex) => {
                      const subMenuKey = `${groupIndex}-${subIndex}`;
                      const isSubMenuOpen = openSubMenus.includes(subMenuKey);
                      const isSubActive = activeIndex === groupIndex && activeSubIndex === subIndex && activeSubSubIndex === null;
                      const hasSubSubItems = subItem.subItems && subItem.subItems.length > 0;

                      return (
                        <li key={subIndex} className="transition-all duration-300 ease-in-out">
                          {/* Sub-item row */}
                          <div className="flex flex-col">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (hasSubSubItems) {
                                  toggleSubMenu(groupIndex, subIndex);
                                } else if (subItem.path) {
                                  navigate(subItem.path);
                                  setActiveIndex(groupIndex);
                                  setActiveSubIndex(subIndex);
                                  setActiveSubSubIndex(null);
                                }
                              }}
                              className={`flex items-center w-full py-2 rounded-md transition-all duration-200 ease-in-out ${isSubActive
                                ? "bg-primaryColor text-white"
                                : "hover:bg-gray-200 hover:text-primaryColor"
                                } ${isOpen ? "px-4 justify-start" : "justify-center"}`}
                            >
                              <span className="text-2xl h-8 w-8">{getIcon(subItem.logo)}</span>
                              <span className="overflow-hidden">
                                {isOpen && (
                                  <span className={labelClasses}>{subItem.label}</span>
                                )}
                              </span>
                              {hasSubSubItems && isOpen && (
                                <span className={`ml-auto text-lg transition-transform duration-300 ease-in-out ${isSubMenuOpen ? "rotate-180" : ""}`}>
                                  <IoIosArrowDown />
                                </span>
                              )}
                            </button>

                            {/* Second level sub-items (Dashboard, Expected Enrolments, etc.) */}
                            <div className={`${subMenuAnimation} ${isSubMenuOpen ? "max-h-[1000px]" : "max-h-0"}`}>
                              {hasSubSubItems && (
                                <ul className={`${isOpen ? "ml-8" : "ml-0"} mt-1 space-y-1`}>
                                  {subItem.subItems.map((subSubItem, subSubIndex) => {
                                    const isSubSubActive =
                                      activeIndex === groupIndex &&
                                      activeSubIndex === subIndex &&
                                      activeSubSubIndex === subSubIndex;

                                    return (
                                      <li key={subSubIndex} className="transition-all duration-200 ease-in-out">
                                        <Link to={subSubItem.path}>
                                          <button
                                            onClick={() => {
                                              setActiveIndex(groupIndex);
                                              setActiveSubIndex(subIndex);
                                              setActiveSubSubIndex(subSubIndex);
                                            }}
                                            className={`flex items-center w-full py-2 rounded-md transition-all duration-200 ease-in-out ${isSubSubActive
                                              ? "bg-primaryColor text-white"
                                              : "hover:bg-gray-200 hover:text-primaryColor"
                                              } ${isOpen ? "px-4 justify-start" : "justify-center"}`}
                                          >
                                            <span className="text-2xl">{getIcon(subSubItem.logo)}</span>
                                            <span className="overflow-hidden">
                                              {isOpen && (
                                                <span className={labelClasses}>{subSubItem.label}</span>
                                              )}
                                            </span>
                                          </button>
                                        </Link>
                                      </li>
                                    );
                                  })}
                                </ul>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Sidebar;