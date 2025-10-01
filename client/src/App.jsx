import React, { useState, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import UserList from './components/UserList/UserList';
import UserModal from './components/UserModal/UserModal';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;
console.log(API_BASE_URL);

function App() {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/users`);
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Error fetching users');
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setShowModal(true);
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setShowModal(true);
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await fetch(`${API_BASE_URL}/users/${userId}`, {
          method: 'DELETE'
        });
        fetchUsers(); // Refresh the list
        toast.success('User deleted successfully');
      } catch (error) {
        console.error('Error deleting user:', error);
        toast.error('Error deleting user');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const handleSaveUser = () => {
    fetchUsers(); // Refresh the list
    handleCloseModal();
    toast.success(`User ${editingUser ? 'updated' : 'created'} successfully`);
  };

  return (
    <div className="App">
      <div className="container">
        <div className="header">
          <h3>User Management System</h3>
          <button className="btn btn-primary" onClick={handleAddUser}>
            Add User
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading users...</div>
        ) : (
          <UserList 
            users={users} 
            onEdit={handleEditUser}
            onDelete={handleDeleteUser}
          />
        )}

        {showModal && (
          <UserModal
            user={editingUser}
            onClose={handleCloseModal}
            onSave={handleSaveUser}
            apiBaseUrl={API_BASE_URL}
          />
        )}

        {/* React Toastify Container */}
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </div>
    </div>
  );
}

export default App;