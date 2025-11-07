import { useAuth } from '../context/AuthContext';

function RoleGuard({ children, allowedRoles }) {
    const { user } = useAuth();
    
    if (!user || !allowedRoles.includes(user.role)) {
        return null;
    }
    
    return children;
}

export default RoleGuard;