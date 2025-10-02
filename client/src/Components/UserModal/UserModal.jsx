import React, { useState, useEffect, useRef } from "react";

const UserModal = ({ user, onClose, onSave, apiBaseUrl }) => {
  const isEditing = !!user;

  const [formData, setFormData] = useState({
    username: "",
    dob: "",
    age: "",
    gender: "",
    communicationLanguage: [],
    photo: null,
    addresses: [
      { addressType: "Home", addrLine: "", state: "", city: "", country: "" },
    ],
    documents: [],
    documentTypes: [],
  });

  const [newDocument, setNewDocument] = useState({ file: null, type: "" });
  const [existingDocuments, setExistingDocuments] = useState([]);
  const [existingPhoto, setExistingPhoto] = useState(null);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const languageDropdownRef = useRef(null);

  // Available language options
  const languageOptions = [
    "English",
    "Tamil",
    "Hindi",
    "Spanish",
    "French",
    "German",
    "Chinese",
    "Japanese",
    "Arabic",
    "Russian",
    "Portuguese",
    "Italian",
    "Korean",
    "Dutch",
    "Turkish",
    "Vietnamese",
  ];

  useEffect(() => {
    if (user) {
      // Convert comma-separated languages to array
      const languages = user.communicationLanguage
        ? user.communicationLanguage.split(",").map((lang) => lang.trim())
        : [];

      setFormData({
        username: user.username || "",
        dob: user.dob || "",
        age: user.age || "",
        gender: user.gender || "",
        communicationLanguage: languages,
        photo: null,
        addresses:
          user.addresses && user.addresses.length > 0
            ? user.addresses
            : [
                {
                  addressType: "Home",
                  addrLine: "",
                  state: "",
                  city: "",
                  country: "",
                },
              ],
        documents: [],
        documentTypes: [],
      });

      // Set existing documents and photo for display
      setExistingDocuments(user.documents || []);
      if (user.photoUrl) {
        setExistingPhoto(user.photoUrl);
      }
    } else {
      // Reset for new user
      setFormData({
        username: "",
        dob: "",
        age: "",
        gender: "",
        communicationLanguage: [],
        photo: null,
        addresses: [
          {
            addressType: "Home",
            addrLine: "",
            state: "",
            city: "",
            country: "",
          },
        ],
        documents: [],
        documentTypes: [],
      });
      setExistingDocuments([]);
      setExistingPhoto(null);
    }
  }, [user]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        languageDropdownRef.current &&
        !languageDropdownRef.current.contains(event.target)
      ) {
        setShowLanguageDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getFileUrl = (filePath) => {
    if (!filePath) return null;
    const parts = filePath.split("/");
    const fileName = parts[parts.length - 1];
    const fileType = parts[0]; // photos or documents
    return `${apiBaseUrl}/files/${fileType}/${fileName}`;
  };

  const calculateAge = (dob) => {
    if (!dob) return "";
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age.toString();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Auto-calculate age when DOB changes
    if (name === "dob" && !formData.age) {
      const calculatedAge = calculateAge(value);
      setFormData((prev) => ({
        ...prev,
        age: calculatedAge,
      }));
    }
  };

  const handleLanguageToggle = (language) => {
    setFormData((prev) => {
      const isSelected = prev.communicationLanguage.includes(language);
      if (isSelected) {
        return {
          ...prev,
          communicationLanguage: prev.communicationLanguage.filter(
            (lang) => lang !== language
          ),
        };
      } else {
        return {
          ...prev,
          communicationLanguage: [...prev.communicationLanguage, language],
        };
      }
    });
  };

  const handleSelectAllLanguages = () => {
    setFormData((prev) => ({
      ...prev,
      communicationLanguage: [...languageOptions],
    }));
  };

  const handleClearAllLanguages = () => {
    setFormData((prev) => ({
      ...prev,
      communicationLanguage: [],
    }));
  };

  const toggleLanguageDropdown = () => {
    setShowLanguageDropdown(!showLanguageDropdown);
  };

  const handleAddressChange = (index, field, value) => {
    const updatedAddresses = [...formData.addresses];
    updatedAddresses[index] = {
      ...updatedAddresses[index],
      [field]: value,
    };
    setFormData((prev) => ({
      ...prev,
      addresses: updatedAddresses,
    }));
  };

  const addAddress = () => {
    setFormData((prev) => ({
      ...prev,
      addresses: [
        ...prev.addresses,
        { addressType: "Home", addrLine: "", state: "", city: "", country: "" },
      ],
    }));
  };

  const removeAddress = (index) => {
    if (formData.addresses.length > 1) {
      const updatedAddresses = formData.addresses.filter((_, i) => i !== index);
      setFormData((prev) => ({
        ...prev,
        addresses: updatedAddresses,
      }));
    }
  };

  const handleDocumentFileChange = (e) => {
    setNewDocument((prev) => ({
      ...prev,
      file: e.target.files[0],
    }));
  };

  const handleDocumentTypeChange = (e) => {
    setNewDocument((prev) => ({
      ...prev,
      type: e.target.value,
    }));
  };

  const addDocument = () => {
    if (newDocument.file && newDocument.type) {
      setFormData((prev) => ({
        ...prev,
        documents: [...prev.documents, newDocument.file],
        documentTypes: [...prev.documentTypes, newDocument.type],
      }));
      setNewDocument({ file: null, type: "" });
      // Clear file input
      document.getElementById("document-file").value = "";
    } else {
      alert("Please select both a file and document type");
    }
  };

  const removeDocument = (index) => {
    const updatedDocuments = formData.documents.filter((_, i) => i !== index);
    const updatedDocumentTypes = formData.documentTypes.filter(
      (_, i) => i !== index
    );
    setFormData((prev) => ({
      ...prev,
      documents: updatedDocuments,
      documentTypes: updatedDocumentTypes,
    }));
  };

  const removeExistingDocument = async (docId) => {
    if (window.confirm("Are you sure you want to remove this document?")) {
      try {
        await fetch(`${apiBaseUrl}/users/${user.userId}/documents/${docId}`, {
          method: "DELETE",
        });
        // Remove from existing documents list
        setExistingDocuments((prev) =>
          prev.filter((doc) => doc.docId !== docId)
        );
        alert("Document removed successfully");
      } catch (error) {
        console.error("Error removing document:", error);
        alert("Error removing document");
      }
    }
  };

  const handlePhotoChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      photo: e.target.files[0],
    }));
    // Clear existing photo preview when new photo is selected
    if (e.target.files[0]) {
      setExistingPhoto(null);
    }
  };

  const removePhoto = () => {
    setFormData((prev) => ({
      ...prev,
      photo: null,
    }));
    setExistingPhoto(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const submitData = new FormData();
    submitData.append("username", formData.username);
    submitData.append("dob", formData.dob);
    submitData.append("age", formData.age);
    submitData.append("gender", formData.gender);

    // Convert language array to comma-separated string
    const languagesString = formData.communicationLanguage.join(", ");
    submitData.append("communicationLanguage", languagesString);

    if (formData.photo) {
      submitData.append("photo", formData.photo);
    }

    formData.addresses.forEach((address, index) => {
      submitData.append(`addresses[${index}].addressType`, address.addressType);
      submitData.append(`addresses[${index}].addrLine`, address.addrLine);
      submitData.append(`addresses[${index}].state`, address.state);
      submitData.append(`addresses[${index}].city`, address.city);
      submitData.append(`addresses[${index}].country`, address.country);
    });

    formData.documents.forEach((document, index) => {
      submitData.append("documents", document);
      submitData.append("documentTypes", formData.documentTypes[index]);
    });

    try {
      const url = isEditing
        ? `${apiBaseUrl}/users/${user.userId}`
        : `${apiBaseUrl}/users`;

      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        body: submitData,
      });

      if (response.ok) {
        alert(`User ${isEditing ? "updated" : "created"} successfully!`);
        onSave();
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.message || "Something went wrong"}`);
      }
    } catch (error) {
      console.error("Error saving user:", error);
      alert("Error saving user");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{isEditing ? "Edit User" : "Add New User"}</h2>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="user-form">
          <div className="form-row">
            <div className="form-group">
              <label>Username *</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Date of Birth *</label>
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Age</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleInputChange}
                readOnly
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Gender *</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Communication Language</label>
              <div className="custom-multi-select" ref={languageDropdownRef}>
                <div
                  className="select-trigger"
                  onClick={toggleLanguageDropdown}
                >
                  <span>
                    {formData.communicationLanguage.length > 0
                      ? `${formData.communicationLanguage.length} language(s) selected`
                      : "Select languages"}
                  </span>
                  <span className="dropdown-arrow">▼</span>
                </div>

                {showLanguageDropdown && (
                  <div className="dropdown-menu">
                    <div className="dropdown-header">
                      <span>Select Languages</span>
                      <div className="dropdown-actions">
                        <button
                          type="button"
                          className="btn-link"
                          onClick={handleSelectAllLanguages}
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          className="btn-link"
                          onClick={handleClearAllLanguages}
                        >
                          Clear All
                        </button>
                      </div>
                    </div>
                    <div className="dropdown-options">
                      {languageOptions.map((language) => (
                        <label key={language} className="checkbox-option">
                          <input
                            type="checkbox"
                            checked={formData.communicationLanguage.includes(
                              language
                            )}
                            onChange={() => handleLanguageToggle(language)}
                          />
                          <span className="checkmark"></span>
                          {language}
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {formData.communicationLanguage.length > 0 && (
                <div className="selected-languages">
                  <strong>Selected: </strong>
                  {formData.communicationLanguage.join(", ")}
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Photo</label>
              {existingPhoto && (
                <div className="existing-photo">
                  <img
                    src={getFileUrl(existingPhoto)}
                    alt="Current"
                    className="photo-preview"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={removePhoto}
                  >
                    Remove
                  </button>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
              />
              {formData.photo && (
                <div className="new-photo-preview">
                  <strong>New photo: </strong>
                  {formData.photo.name}
                </div>
              )}
            </div>
          </div>

          {/* Address Section */}
          <div className="form-section">
            <div className="section-header">
              <h3>Address Details</h3>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={addAddress}
              >
                + Add Address
              </button>
            </div>

            {formData.addresses.map((address, index) => (
              <div key={index} className="address-group">
                <div className="form-row">
                  <div className="form-group">
                    <label>Address Type</label>
                    <select
                      value={address.addressType}
                      onChange={(e) =>
                        handleAddressChange(
                          index,
                          "addressType",
                          e.target.value
                        )
                      }
                    >
                      <option value="Home">Home</option>
                      <option value="Office">Office</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Address</label>
                    <input
                      type="text"
                      value={address.addrLine}
                      onChange={(e) =>
                        handleAddressChange(index, "addrLine", e.target.value)
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      value={address.city}
                      onChange={(e) =>
                        handleAddressChange(index, "city", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>State</label>
                    <input
                      type="text"
                      value={address.state}
                      onChange={(e) =>
                        handleAddressChange(index, "state", e.target.value)
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Country</label>
                    <input
                      type="text"
                      value={address.country}
                      onChange={(e) =>
                        handleAddressChange(index, "country", e.target.value)
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>&nbsp;</label>
                    {formData.addresses.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => removeAddress(index)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                <hr />
              </div>
            ))}
          </div>

          {/* Documents Section */}
          <div className="form-section">
            <div className="section-header">
              <h3>Documents Upload</h3>
            </div>

            {/* Existing Documents (for editing) */}
            {isEditing && existingDocuments.length > 0 && (
              <div className="existing-documents">
                <h4>Existing Documents:</h4>
                {existingDocuments.map((doc) => (
                  <div key={doc.docId} className="document-item existing">
                    <div className="document-info">
                      <a
                        href={getFileUrl(doc.docUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="document-link"
                      >
                        {doc.docType}
                      </a>
                      <span className="document-date">
                        (Uploaded:{" "}
                        {new Date(doc.uploadedAt).toLocaleDateString()})
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeExistingDocument(doc.docId)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* New Documents Upload */}
            <div className="document-input">
              <div className="form-row">
                <div className="form-group">
                  <label>Document File</label>
                  <input
                    id="document-file"
                    type="file"
                    onChange={handleDocumentFileChange}
                  />
                  <small
                    style={{
                      display: "block",
                      fontSize: "12px",
                      color: "#666",
                    }}
                  >
                    Select file → click "Add Document"
                  </small>
                </div>

                <div className="form-group">
                  <label>Document Type</label>
                  <input
                    type="text"
                    value={newDocument.type}
                    onChange={handleDocumentTypeChange}
                    placeholder="Passport, License, etc."
                  />
                </div>

                <div className="form-group">
                  <label>&nbsp;</label>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={addDocument}
                  >
                    + Add Document
                  </button>
                </div>
              </div>
            </div>

            {/* New Documents List */}
            {formData.documents.length > 0 && (
              <div className="documents-list">
                <h4>New Documents to Upload:</h4>
                {formData.documents.map((doc, index) => (
                  <div key={index} className="document-item new">
                    <span>
                      {formData.documentTypes[index]} - {doc.name}
                    </span>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeDocument(index)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? "Update User" : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserModal;
