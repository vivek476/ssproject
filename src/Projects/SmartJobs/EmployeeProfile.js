import React, { useState, useEffect } from "react";
import axios from "axios";

const EmployeeProfile = () => {
    const [employee, setEmployee] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewImage, setPreviewImage] = useState(null);
    const [selectedResume, setSelectedResume] = useState(null);

    const [formData, setFormData] = useState({
        id: "",
        userId: "",
        gender: "",
        dateOfBirth: "",
        mobile: "",
        email: "",
        address: "",
        city: "",
        state: "",
        country: "",
        pincode: "",
        detail: "",
        resumeUrl: "",
        imageUrl: "",
        createdAt: "",
        updatedAt: "",
        isVerified: false,
    });

    // ✅ Safe way to extract employeeId from localStorage user object
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const employeeId = user?.id ? user.id.toString() : null;

    const baseURL = process.env.REACT_APP_BASE_URL;

    useEffect(() => {
        if (employeeId) fetchProfile();
    }, [employeeId]);

    const fetchProfile = async () => {
        try {
            if (!employeeId) return;
            const res = await axios.get(`${baseURL}/JobSeekers/${employeeId}`);
            setEmployee(res.data);
            setFormData(res.data);
            setIsEdit(true);

            if (res.data?.imageUrl) {
                const cleanUrl = res.data.imageUrl.startsWith("/")
                    ? res.data.imageUrl
                    : `/${res.data.imageUrl}`;

                setPreviewImage(`${baseURL}${cleanUrl}`);
            }

        } catch (err) {
            console.log("No profile found.");
        }
    };

    // CSV Export
    const handleDownload = () => {
        if (!employee) return;

        const headers = [
            "Id", "UserId", "Gender", "DateOfBirth", "Mobile", "Email", "Address",
            "City", "State", "Country", "Pincode", "Detail", "ResumeUrl",
            "ImageUrl", "CreatedAt", "UpdatedAt", "IsVerified"
        ];

        const csvRows = [headers.join(",")];

        const values = headers.map((header) => {
            const key = header.charAt(0).toLowerCase() + header.slice(1);
            return `"${employee[key] || ""}"`;
        });

        csvRows.push(values.join(","));

        const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "JobSeekerProfile.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Image Change
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setSelectedImage(file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setPreviewImage(reader.result);
            reader.readAsDataURL(file);
        }
    };

    // Resume Change
    const handleResumeChange = (e) => {
        const file = e.target.files[0];
        setSelectedResume(file);
    };

    // Save
    const handleSave = async (e) => {
        e.preventDefault();
        if (!employeeId) {
            console.error("No employeeId found. Cannot save.");
            return;
        }

        const form = new FormData();

        if (formData.id) form.append("id", formData.id);
        Object.entries(formData).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
                form.append(key, value);
            }
        });

        form.append("userId", employeeId);
        if (selectedImage) form.append("imageFile", selectedImage);
        if (selectedResume) form.append("resumeFile", selectedResume);

        try {
            if (isEdit) {
                await axios.put(`${baseURL}/JobSeekers/${employeeId}`, form);
            } else {
                await axios.post(`${baseURL}/JobSeekers`, form);
            }
            setShowModal(false);
            fetchProfile();
        } catch (err) {
            console.error("Save failed", err);
        }
    };

    const genderOptions = ["Male", "Female", "Other"];

    return (
        <>
            <div className="d-flex justify-content-end mb-3">
                <button className="btn btn-success" onClick={handleDownload} type="button">
                    <i className="bi bi-download me-1"></i> Export
                </button>
            </div>

            <div
                className="max-w-5xl mx-auto mt-10 p-6 bg-white rounded-2xl shadow-lg"
                style={{ background: "linear-gradient(to right, #8fcdd5ff, rgba(124, 240, 239, 1))" }}
            >
                <h2 className="text-2xl font-bold text-center mb-6">
                    <i className="bi bi-person-badge-fill me-2 text-primary"></i>Job Seeker Profile
                </h2>
                <div className="card shadow p-4" style={{ background: "linear-gradient(to right, #f8fafc, rgba(224, 242, 254, 1))" }}>
                    <div className="row">
                        <div className="col-md-4 text-center">
                            <div className="rounded-circle overflow-hidden mx-auto border" style={{ width: "160px", height: "160px" }}>
                                <img
                                    src={
                                        previewImage ||
                                        employee?.imageUrl ||
                                        "https://ui-avatars.com/api/?name=Profile&background=0D8ABC&color=fff&rounded=true&size=150"
                                    }
                                    alt="Profile"
                                    className="img-fluid"
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                    onError={(e) => {
                                        e.target.src =
                                            "https://ui-avatars.com/api/?name=Profile&background=0D8ABC&color=fff&rounded=true&size=150";
                                    }}
                                />
                            </div>
                            {/* ✅ Only one upload section */}
                            <input type="file" className="form-control mt-3" onChange={handleFileChange} accept="image/*" />
                            <input type="file" className="form-control mt-3" onChange={handleResumeChange} accept=".pdf,.doc,.docx" />
                        </div>

                        <div className="col-md-8">
                            <div className="row">
                                {["UserId", "Gender", "DateOfBirth", "Mobile", "Email", "Address", "City", "State", "Country", "Pincode", "Detail", "ResumeUrl", "CreatedAt", "UpdatedAt", "IsVerified"].map((label, idx) => (
                                    <div className="col-sm-6 mb-2" key={idx}>
                                        <strong>{label}:</strong>{" "}
                                        {formData[label.charAt(0).toLowerCase() + label.slice(1)]?.toString() || <span className="text-muted">--</span>}
                                    </div>
                                ))}
                            </div>
                            <button className="btn btn-primary mt-3" onClick={() => setShowModal(true)}>
                                {isEdit ? "Update" : "Add"} Details
                            </button>
                        </div>
                    </div>
                </div>

                {showModal && (
                    <>
                        <div className="modal fade show d-block" tabIndex="-1">
                            <div className="modal-dialog modal-lg">
                                <div className="modal-content">
                                    <form onSubmit={handleSave} className="p-3">
                                        <div className="modal-header">
                                            <h5 className="modal-title">{isEdit ? "Update" : "Add"} Profile</h5>
                                            <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                                        </div>
                                        <div className="modal-body">
                                            <div className="row g-3">
                                                {["userId", "mobile", "email", "address", "city", "state", "country", "pincode"].map((key) => (
                                                    <div className="col-md-6" key={key}>
                                                        <label className="form-label text-capitalize">{key}</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            value={formData[key] || ""}
                                                            onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                                                        />
                                                    </div>
                                                ))}

                                                {/* Gender Dropdown */}
                                                <div className="col-md-6">
                                                    <label className="form-label">Gender</label>
                                                    <select
                                                        className="form-select"
                                                        value={formData.gender}
                                                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                                    >
                                                        <option value="">Select Gender</option>
                                                        {genderOptions.map((g, i) => (
                                                            <option key={i} value={g}>
                                                                {g}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                {/* Date of Birth */}
                                                <div className="col-md-6">
                                                    <label className="form-label">Date of Birth</label>
                                                    <input
                                                        type="date"
                                                        className="form-control"
                                                        value={formData.dateOfBirth?.split("T")[0] || ""}
                                                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                                                    />
                                                </div>

                                                {/* Detail */}
                                                <div className="col-12">
                                                    <label className="form-label">Detail</label>
                                                    <textarea
                                                        className="form-control"
                                                        rows="3"
                                                        value={formData.detail}
                                                        onChange={(e) => setFormData({ ...formData, detail: e.target.value })}
                                                    ></textarea>
                                                </div>

                                                {/* CreatedAt & UpdatedAt (read-only) */}
                                                <div className="col-md-6">
                                                    <label className="form-label">Created At</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={formData.createdAt ? new Date(formData.createdAt).toLocaleString() : ""}
                                                        readOnly
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label">Updated At</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={formData.updatedAt ? new Date(formData.updatedAt).toLocaleString() : ""}
                                                        readOnly
                                                    />
                                                </div>

                                                {/* Is Verified */}
                                                <div className="col-12">
                                                    <label className="form-label me-2">Verified:</label>
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.isVerified}
                                                        onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="modal-footer">
                                            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                                Cancel
                                            </button>
                                            <button type="submit" className="btn btn-success">
                                                {isEdit ? "Update" : "Add"}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                        <div className="modal-backdrop fade show"></div>
                    </>
                )}
            </div>
        </>
    );
};

export default EmployeeProfile;
