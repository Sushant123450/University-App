import { jwtDecode } from "jwt-decode";

export const getUserId = () => {
  const token = localStorage.getItem("token");
  if (!token) return {};
  const decodedToken = jwtDecode(token);
  const user_id = decodedToken.userId;
  return user_id;
};


export const getEmail = () => {
  const token = localStorage.getItem("token");
  if (!token) return {};
  const decodedToken = jwtDecode(token);
  const email = decodedToken.email;
  return email;
};

export const getName = () => {
  const token = localStorage.getItem("token");
  if (!token) return {};
  const decodedToken = jwtDecode(token);
  const name = decodedToken.name;
  return name;
};

export const getRoleId = () => {
  const token = localStorage.getItem("token");
  if (!token) return {};
  const decodedToken = jwtDecode(token);
  const RoleId = decodedToken.roleId;
  return RoleId;
};


export const isValidToken = () => {
  const token = localStorage.getItem("token");
  if (!token) return false;

  try {
    const decodedToken = jwtDecode(token);
    const currentTime = Date.now() / 1000;

    return decodedToken.exp > currentTime;
  } catch (error) {
    console.log(error);
    
    return false;
  };
}
