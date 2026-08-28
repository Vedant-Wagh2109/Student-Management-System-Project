import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/profile.css";

function Profile() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user")) || {};

  const goHome = () => {
    if (user.role === "Student") {
      navigate("/student-attendance");
    } else {
      navigate("/dashboard");
    }
  };

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: user.name || "",
    email: user.email || "",
    phone_number: user.phone_number || "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const firstLetter = user.name
    ? user.name.charAt(0).toUpperCase()
    : "A";

  const handleProfileChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || "",
      email: user.email || "",
      phone_number: user.phone_number || "",
    });

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setEditing(false);
  };

  const handleSave = async () => {
    const changingPassword =
      passwordData.currentPassword ||
      passwordData.newPassword ||
      passwordData.confirmPassword;

    if (changingPassword) {
      if (!passwordData.currentPassword) {
        alert("Please enter your current password.");
        return;
      }

      if (!passwordData.newPassword) {
        alert("Please enter a new password.");
        return;
      }

      if (!passwordData.confirmPassword) {
        alert("Please confirm your new password.");
        return;
      }

      if (passwordData.newPassword !== passwordData.confirmPassword) {
        alert("New passwords do not match.");
        return;
      }

      if (passwordData.newPassword.length < 6) {
        alert("New password must be at least 6 characters.");
        return;
      }
    }

    setSaving(true);

    try {
      if (changingPassword) {
        const response = await fetch(
          "http://127.0.0.1:8000/api/change-password/",
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              id: user.id,
              user_id: user.id,
              role: user.role,
              old_password: passwordData.currentPassword,
              current_password: passwordData.currentPassword,
              new_password: passwordData.newPassword,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          alert(data.error || "Failed to change password.");
          return;
        }

        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });

        alert("Password changed successfully.");
      }

      const profileResponse = await fetch(
        "http://127.0.0.1:8000/api/profile/",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: user.id,
            role: user.role,
            name: formData.name,
            email: formData.email,
            phone_number: formData.phone_number,
          }),
        }
      );

      const profileData = await profileResponse.json();

      if (!profileResponse.ok) {
        alert(profileData.error || "Failed to update profile details.");
        return;
      }

      const updatedUser = {
        ...user,
        ...profileData,
        name: profileData.name || formData.name,
        email: profileData.email || formData.email,
        phone_number: profileData.phone_number !== undefined ? profileData.phone_number : formData.phone_number,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
      alert("Profile updated successfully.");
      setEditing(false);
    } catch (error) {
      console.error(error);
      alert("Unable to connect to the backend.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-card">

        <button
          className="profile-back-button"
          onClick={goHome}
        >
          ← Back
        </button>

        <div className="profile-avatar-large">
          {firstLetter}
        </div>

        <h1>{user.name || "User"}</h1>

        <p className="profile-role">
          {user.role || "User"}
        </p>

        {!editing ? (
          <>
            <div className="profile-details">

              <div className="profile-detail">
                <label>Full Name</label>
                <p>{user.name || "Not available"}</p>
              </div>

              <div className="profile-detail">
                <label>Email</label>
                <p>{user.email || "Not available"}</p>
              </div>

              <div className="profile-detail">
                <label>Role</label>
                <p>{user.role || "Not available"}</p>
              </div>

              {(user.department_name || user.department_code) && (
                <div className="profile-detail">
                  <label>Department</label>
                  <p>{user.department_name || user.department_code}</p>
                </div>
              )}

              {user.phone_number && (
                <div className="profile-detail">
                  <label>Phone Number</label>
                  <p>{user.phone_number}</p>
                </div>
              )}

            </div>

            <button
              className="profile-edit-button"
              onClick={() => setEditing(true)}
            >
              ✏️ Edit Profile
            </button>
          </>
        ) : (
          <div className="edit-profile-section">

            <h2>Edit Profile</h2>

            <div className="profile-form">

              <div className="profile-form-group">
                <label>Full Name</label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleProfileChange}
                />
              </div>

              <div className="profile-form-group">
                <label>Email</label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleProfileChange}
                />
              </div>

              <div className="profile-form-group">
                <label>Phone Number</label>

                <input
                  type="text"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleProfileChange}
                />
              </div>

              <div className="profile-form-group">
                <label>Role</label>

                <input
                  type="text"
                  value={user.role || ""}
                  disabled
                />
              </div>

              {(user.department_name || user.department_code) && (
                <div className="profile-form-group">
                  <label>Department</label>

                  <input
                    type="text"
                    value={user.department_name || user.department_code}
                    disabled
                  />
                </div>
              )}

            </div>

            <div className="change-password-section">

              <h2>Change Password</h2>

              <div className="profile-form-group">
                <label>Current Password</label>

                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                />
              </div>

              <div className="profile-form-group">
                <label>New Password</label>

                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                />
              </div>

              <div className="profile-form-group">
                <label>Confirm New Password</label>

                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                />
              </div>

            </div>

            <div className="profile-actions">

              <button
                className="profile-cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                className="profile-save-button"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}

export default Profile;
