import React, { useState, useEffect } from "react";
import axios from "axios";

function CompanyProfile() {
    const user = JSON.parse(localStorage.getItem("user"));
    const [company, setCompany] = useState(null);
    const [formData, setFormData] = useState({
        id: "",
        userId: "",
        address: "",
        city: "",
        stateId: "",
        countryId: "",
        pincode: "",
        mobile: "",
        email: "",
        contactPerson: "",
        website: "",
        logoUrl: "",
        detail: "",
        industryId: "",
        companySizeId: "",
        establishedDate: "",
        createdAt: "",
        updatedAt: "",
        isVerified: false,
    });
    const [showModal, setShowModal] = useState(false);
    const employeeId = user?.id?.toString();

    const fetchCompanyData = async () => {
        try {
            const res = await axios.get(
                `${process.env.REACT_APP_BASE_URL}/companyprofiles/by-employee/${employeeId}`
            );
            setCompany(res.data);
        } catch (err) {
            setCompany(null);
        }
    };

    useEffect(() => {
        fetchCompanyData();
    }, []);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const handleSave = async () => {
        if (!employeeId) {
            alert("Employee ID missing. Please login again.");
            return;
        }

        try {
            const companyId = company?.id; // ✅ lowercase id (backend यही भेज रहा है)

            const payload = {
                id: companyId || undefined, // ✅ PUT में भेजो
                userId: employeeId,
                address: formData.address,
                city: formData.city,
                stateId: formData.stateId,
                countryId: formData.countryId,
                pincode: formData.pincode,
                mobile: formData.mobile,
                email: formData.email,
                contactPerson: formData.contactPerson,
                website: formData.website,
                logoUrl: formData.logoUrl,
                detail: formData.detail,
                industryId: formData.industryId,
                companySizeId: formData.companySizeId,
                establishedDate: formData.establishedDate || null,
                createdAt: company ? company.createdAt : new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                isVerified: formData.isVerified,
            };

            if (company) {
                // ✅ Update
                console.log("PUT URL ID:", companyId);
                console.log("Payload:", payload);

                await axios.put(
                    `${process.env.REACT_APP_BASE_URL}/companyprofiles/${companyId}`,
                    payload
                );
                alert("Company profile updated successfully!");
            } else {
                // ✅ Create
                await axios.post(
                    `${process.env.REACT_APP_BASE_URL}/companyprofiles`,
                    payload
                );
                alert("Company profile saved successfully!");
            }

            setShowModal(false);
            fetchCompanyData();
        } catch (err) {
            console.error("Save failed:", err.response?.data || err.message);
            alert("Error: " + (err.response?.data?.message || "Save failed"));
        }
    };





    const handleExport = () => {
        const header =
            "ID,User ID,Address,City,State ID,Country ID,Pincode,Mobile,Email,Contact Person,Website,Logo URL,Detail,Industry ID,Company Size ID,Established Date,Created At,Updated At,Is Verified\n";
        const data = company
            ? `${company.id},${company.userId},${company.address},${company.city},${company.stateId},${company.countryId},${company.pincode},${company.mobile},${company.email},${company.contactPerson},${company.website},${company.logoUrl},${company.detail},${company.industryId},${company.companySizeId},${company.establishedDate},${company.createdAt},${company.updatedAt},${company.isVerified}`
            : "";
        const blob = new Blob([header + data], { type: "text/csv" });
        const link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.download = "company_details.csv";
        link.click();
    };

    return (
        <div
            className="container mt-4 p-4 rounded shadow"
            style={{ background: "linear-gradient(to right, #90bae7ff, #2a9ae9ff)" }}
        >
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>
                    <i className="bi bi-building text-success me-2"></i>Company Account
                </h3>
                <button className="btn btn-success" onClick={handleExport}>
                    <i className="bi bi-download me-1"></i> Export
                </button>
            </div>

            <div className="card p-4 shadow-lg rounded-4 border-0">
                {company ? (
                    <div className="row">
                        <div className="col-md-6"><strong>ID:</strong> {company.id}</div>
                        <div className="col-md-6"><strong>User ID:</strong> {company.userId}</div>
                        <div className="col-md-6"><strong>Address:</strong> {company.address}</div>
                        <div className="col-md-6"><strong>City:</strong> {company.city}</div>
                        <div className="col-md-6"><strong>State ID:</strong> {company.stateId}</div>
                        <div className="col-md-6"><strong>Country ID:</strong> {company.countryId}</div>
                        <div className="col-md-6"><strong>Pincode:</strong> {company.pincode}</div>
                        <div className="col-md-6"><strong>Mobile No.:</strong> {company.mobile}</div>
                        <div className="col-md-6"><strong>Email:</strong> {company.email}</div>
                        <div className="col-md-6"><strong>Contact Person:</strong> {company.contactPerson}</div>
                        <div className="col-md-6"><strong>Website:</strong> {company.website}</div>
                        <div className="col-md-6"><strong>Logo:</strong> {company.logoUrl}</div>
                        <div className="col-md-6"><strong>Industry ID:</strong> {company.industryId}</div>
                        <div className="col-md-6"><strong>Company Size ID:</strong> {company.companySizeId}</div>
                        <div className="col-md-6"><strong>Established:</strong> {company.establishedDate}</div>
                        <div className="col-md-6"><strong>Created At:</strong> {company.createdAt}</div>
                        <div className="col-md-6"><strong>Updated At:</strong> {company.updatedAt}</div>
                        <div className="col-md-6"><strong>Verified:</strong> {company.isVerified ? "Yes" : "No"}</div>
                        <div className="col-12 mt-2"><strong>Detail:</strong> {company.detail}</div>
                    </div>
                ) : (
                    <p>No company details found. Please add details.</p>
                )}

                <button
                    className="btn btn-primary mt-4"
                    onClick={() => {
                        if (company) {
                            setFormData({
                                ...company,
                                establishedDate: company.establishedDate
                                    ? company.establishedDate.split("T")[0]
                                    : "",
                            });
                        } else {
                            setFormData({
                                id: "",
                                userId: employeeId,
                                address: "",
                                city: "",
                                stateId: "",
                                countryId: "",
                                pincode: "",
                                mobile: "",
                                email: "",
                                contactPerson: "",
                                website: "",
                                logoUrl: "",
                                detail: "",
                                industryId: "",
                                companySizeId: "",
                                establishedDate: "",
                                createdAt: "",
                                updatedAt: "",
                                isVerified: false,
                            });
                        }
                        setShowModal(true);
                    }}
                >
                    {company ? "Update Details" : "Add Company Details"}
                </button>
            </div>

            {/* Modal */}
            {showModal && (
                <>
                    <div className="modal fade show d-block" tabIndex="-1">
                        <div className="modal-dialog">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">
                                        {company ? "Update Company Details" : "Add Company Details"}
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={() => setShowModal(false)}
                                    ></button>
                                </div>
                                <div className="modal-body">
                                    <form className="row g-3">
                                        {[
                                            { label: "Address", name: "address" },
                                            { label: "City", name: "city" },
                                            { label: "State ID", name: "stateId" },
                                            { label: "Country ID", name: "countryId" },
                                            { label: "Pincode", name: "pincode" },
                                            { label: "Mobile", name: "mobile" },
                                            { label: "Email", name: "email" },
                                            { label: "Contact Person", name: "contactPerson" },
                                            { label: "Website", name: "website" },
                                            { label: "Logo URL", name: "logoUrl" },
                                            { label: "Industry ID", name: "industryId" },
                                            { label: "Company Size ID", name: "companySizeId" },
                                            { label: "Established Date", name: "establishedDate", type: "date" },
                                        ].map(({ label, name, type }) => (
                                            <div className="col-12" key={name}>
                                                <label className="form-label">{label}</label>
                                                <input
                                                    type={type || "text"}
                                                    name={name}
                                                    className="form-control"
                                                    value={formData[name] || ""}
                                                    onChange={handleInputChange}
                                                />
                                            </div>
                                        ))}
                                        <div className="col-12">
                                            <label className="form-label">Detail</label>
                                            <textarea
                                                className="form-control"
                                                rows={3}
                                                name="detail"
                                                value={formData.detail}
                                                onChange={handleInputChange}
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label">Verified</label>
                                            <input
                                                type="checkbox"
                                                name="isVerified"
                                                checked={formData.isVerified}
                                                onChange={handleInputChange}
                                            />
                                        </div>
                                    </form>
                                </div>
                                <div className="modal-footer">
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button className="btn btn-primary" onClick={handleSave}>
                                        {company ? "Update" : "Add"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show"></div>
                </>
            )}
        </div>
    );
}

export default CompanyProfile;
