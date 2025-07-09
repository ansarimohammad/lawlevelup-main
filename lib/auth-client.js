/**
 * Auth client utilities for the frontend
 */

// Role constants
export const ROLES = {
  STUDENT: 'student',
  EDUCATOR: 'educator',
  ADMIN: 'admin'
};

/**
 * Check if the user has the required role
 * @param {string} userRole - The user's role
 * @param {string} requiredRole - The required role to check against
 * @returns {boolean} - Whether the user has the required role
 */
export const hasRole = (userRole, requiredRole) => {
  if (!userRole || !requiredRole) return false;
  
  // Admin has access to everything
  if (userRole === ROLES.ADMIN) return true;
  
  // Educator has access to educator and student areas
  if (userRole === ROLES.EDUCATOR && 
      (requiredRole === ROLES.EDUCATOR || requiredRole === ROLES.STUDENT)) {
    return true;
  }
  
  // Student only has access to student areas
  if (userRole === ROLES.STUDENT && requiredRole === ROLES.STUDENT) {
    return true;
  }
  
  return false;
};

/**
 * Get user's highest role
 * @param {string[]} roles - Array of user roles
 * @returns {string} - The highest role
 */
export const getHighestRole = (roles = []) => {
  if (!roles || !Array.isArray(roles) || roles.length === 0) {
    return ROLES.STUDENT;
  }
  
  if (roles.includes(ROLES.ADMIN)) return ROLES.ADMIN;
  if (roles.includes(ROLES.EDUCATOR)) return ROLES.EDUCATOR;
  return ROLES.STUDENT;
}; 