import React, { useState, useEffect } from 'react';
import './adminUsers.css';
import { Search, Trash2, Edit, UserX, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api/adminApi';
import AdminSidebar from './layout/AdminSidebar';
import PageHeader from './layout/PageHeader';

const AdminUsers = () => {
  const navigate = useNavigate();

  // State for user list
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for search functionality
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);

  // Load users on component mount
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await api.fetchUsers();
        setUsers(data);
        setFilteredUsers(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  // Filter users based on search term
  useEffect(() => {
    const searchUsers = async () => {
      if (searchTerm.trim() === '') {
        try {
          const data = await api.fetchUsers();
          setFilteredUsers(data);
        } catch (err) {
          setError(err.message);
        }
      } else {
        try {
          const data = await api.searchUsers(searchTerm);
          setFilteredUsers(data);
        } catch (err) {
          setError(err.message);
        }
      }
    };
    
    const timer = setTimeout(() => {
      searchUsers();
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Handle direct user deletion from list
  const handleListDelete = async (uid) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const result = await api.deleteUser(uid);
        
        if (result.status === 'success') {
          // Update the users list
          const updatedUsers = users.filter(user => user.uid !== uid);
          setUsers(updatedUsers);
          setFilteredUsers(filteredUsers.filter(user => user.uid !== uid));
          alert(result.message);
        }
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // Toggle user status
  const toggleUserStatus = async (uid) => {
    try {
      const result = await api.toggleUserStatus(uid);
      
      if (result.status === 'success') {
        // Update the users list
        const updatedUsers = users.map(user => {
          if (user.uid === uid) {
            return { ...user, status: result.newStatus };
          }
          return user;
        });
        
        setUsers(updatedUsers);
        setFilteredUsers(
          filteredUsers.map(user => {
            if (user.uid === uid) {
              return { ...user, status: result.newStatus };
            }
            return user;
          })
        );
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle user edit (to be implemented)
  const handleEditUser = (user) => {
    // Implement edit functionality
    console.log('Edit user:', user);
  };

  if (loading) return <div>Loading users...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="main-container">
      <AdminSidebar />

      <div className="main-content">
        <PageHeader
          title="User Management"
          subtitle="Search, edit, and manage registered users"
          showUser={false}
        />

        {/* Full width user list section */}
        <div className="users-list-container full-width">
          <div className="chart-header">
            <h2 className="chart-title">User List</h2>
            <div className="search-wrapper">
              <div className="search-bar">
                <Search className="search-icon" />
                <input 
                  type="text" 
                  placeholder="Search users..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="table-container">
            <table className="bookings-table users-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th></th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Join Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user.uid || user.id} className={user.status === 'Inactive' ? 'inactive-user' : ''}>
                    <td>#{user.uid || user.id}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`status-badge ${user.status ? user.status.toLowerCase() : ''}`}>
                        {user.status}
                      </span>
                    </td>
                    <td>{user.joinDate}</td>
                    <td className="action-buttons">
                      <button 
                        className="action-btn status-btn"
                        onClick={() => toggleUserStatus(user.uid || user.id)}
                        title={user.status === 'Active' ? "Deactivate User" : "Activate User"}
                      >
                        {user.status === 'Active' ? 
                          <UserX className="action-icon" /> : 
                          <UserCheck className="action-icon" />
                        }
                      </button>
                      <button 
                        className="action-btn edit-btn"
                        title="Edit User"
                        onClick={() => handleEditUser(user)}
                      >
                        <Edit className="action-icon" />
                      </button>
                      <button 
                        className="action-btn delete-btn"
                        onClick={() => handleListDelete(user.uid || user.id)}
                        title="Delete User"
                      >
                        <Trash2 className="action-icon" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;