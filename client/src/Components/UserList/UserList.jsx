import React from 'react';

const UserList = ({ users, onEdit, onDelete }) => {
  const getFileUrl = (filePath) => {
    if (!filePath) return null;
    const parts = filePath.split('/');
    const fileName = parts[parts.length - 1];
    const fileType = parts[0]; // photos or documents
    return `${import.meta.env.VITE_BACKEND_URL}/files/${fileType}/${fileName}`;
  };

  return (
    <div className="user-list">
      <h2>All Users</h2>
      {users.length === 0 ? (
        <div className="no-users">No users found</div>
      ) : (
        <table className="users-table">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Username</th>
              <th>DOB</th>
              <th>Age</th>
              <th>Gender</th>
              <th>Languages</th>
              <th>Addresses</th>
              <th>Documents</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.userId}>
                <td>
                  {user.photoUrl && (
                    <img 
                      src={getFileUrl(user.photoUrl)} 
                      alt="User" 
                      className="user-photo"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  )}
                </td>
                <td>{user.username}</td>
                <td>{user.dob}</td>
                <td>{user.age}</td>
                <td>{user.gender}</td>
                <td>{user.communicationLanguage}</td>
                <td>
                  {user.addresses && user.addresses.length > 0 ? (
                    <div>
                      {user.addresses.map(addr => (
                        <div key={addr.addrId} className="address-item">
                          <strong>{addr.addressType}:</strong> {addr.addrLine}, {addr.city}
                        </div>
                      ))}
                    </div>
                  ) : 'No addresses'}
                </td>
                <td>
                  {user.documents && user.documents.length > 0 ? (
                    <div>
                      {user.documents.map(doc => (
                        <div key={doc.docId} className="document-item">
                          <a 
                            href={getFileUrl(doc.docUrl)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            {doc.docType}
                          </a>
                        </div>
                      ))}
                    </div>
                  ) : 'No documents'}
                </td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn btn-edit"
                      onClick={() => onEdit(user)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-delete"
                      onClick={() => onDelete(user.userId)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default UserList;