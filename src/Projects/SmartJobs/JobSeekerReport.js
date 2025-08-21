import { useState, useEffect } from "react";
import axios from "axios";

function JobSeekerReport() {
    const [profiles, setProfiles] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const baseURL = process.env.REACT_APP_BASE_URL;

    useEffect(() => {
        const fetchProfiles = async () => {
            try {
                const response = await axios.get(`${baseURL}/JobSeekers`);
                const result = response.data;

                if (Array.isArray(result)) {
                    // ✅ Jab API directly array return kare
                    setProfiles(result);
                } else if (result && Array.isArray(result.data)) {
                    // ✅ Jab API { data: [...] } return kare
                    setProfiles(result.data);
                } else {
                    setProfiles([]);
                    console.warn("⚠️ API returned invalid or empty data format:", result);
                }
            } catch (err) {
                console.error("❌ Error fetching job seeker profiles", err);
            }
        };

        fetchProfiles();
    }, [baseURL]);


    const filteredProfiles = profiles.filter(profile =>
        `${profile.email} ${profile.mobile}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    const startIndex = (currentPage - 1) * pageSize;
    const paginatedProfiles = filteredProfiles.slice(startIndex, startIndex + pageSize);
    const totalPages = Math.ceil(filteredProfiles.length / pageSize);

    const handleDownload = () => {
        const header = [
            "Id", "UserId", "Gender", "DateOfBirth", "Mobile", "Email",
            "Address", "City", "State", "Country", "Pincode", "Detail",
            "ResumeUrl", "ImageUrl", "CreatedAt", "UpdatedAt", "IsVerified"
        ].join(",") + "\n";

        const rows = filteredProfiles.map(p =>
            [
                p.id, p.userId, p.gender, p.dateOfBirth, p.mobile, p.email,
                p.address, p.city, p.state, p.country, p.pincode, p.detail,
                p.resumeUrl, p.imageUrl, p.createdAt, p.updatedAt, p.isVerified
            ].join(",")
        ).join("\n");

        const blob = new Blob([header + rows], { type: "text/csv" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "jobseeker_profiles.csv";
        link.click();
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return "-";
        const d = new Date(dateString);
        return d.toLocaleString(); // local date + time
    };

    return (
        <div className="container mt-4">
            <h2 className="text-muted">
                <i className="bi bi-people-fill me-2 text-primary"></i>
                Job Seeker Profiles
            </h2>

            <div className="row g-2 mb-3 align-items-center">
                <div className="col-md-4">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search by email or mobile..."
                        value={searchTerm}
                        onChange={e => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                    />
                </div>

                <div className="col-md-4">
                    <button className="btn btn-success" onClick={handleDownload}>
                        <i className="bi bi-download me-1"></i>Export
                    </button>
                </div>

                <div className="col-md-4 text-md-end">
                    <label className="form-label me-2 mb-0">Items per page:</label>
                    <select
                        className="form-select d-inline-block w-auto"
                        value={pageSize}
                        onChange={e => {
                            setPageSize(parseInt(e.target.value));
                            setCurrentPage(1);
                        }}
                    >
                        <option value={3}>3</option>
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={15}>15</option>
                        <option value={20}>20</option>
                    </select>
                </div>
            </div>

            <div className="table-responsive">
                <table className="table table-bordered table-striped">
                    <thead className="table-light">
                        <tr>
                            <th>ID</th>
                            <th>User ID</th>
                            <th>Email</th>
                            <th>Mobile</th>
                            <th>Gender</th>
                            <th>DOB</th>
                            <th>Address</th>
                            <th>City</th>
                            <th>State</th>
                            <th>Country</th>
                            <th>Pincode</th>
                            <th>Detail</th>
                            <th>Resume</th>
                            <th>Image</th>
                            <th>Verified</th>
                            <th>Created At</th>
                            <th>Updated At</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedProfiles.length > 0 ? (
                            paginatedProfiles.map(p => (
                                <tr key={p.id}>
                                    <td>{p.id}</td>
                                    <td>{p.userId}</td>
                                    <td>{p.email}</td>
                                    <td>{p.mobile}</td>
                                    <td>{p.gender}</td>
                                    <td>{new Date(p.dateOfBirth).toLocaleDateString()}</td>
                                    <td>{p.address}</td>
                                    <td>{p.city}</td>
                                    <td>{p.state}</td>
                                    <td>{p.country}</td>
                                    <td>{p.pincode}</td>
                                    <td>{p.detail}</td>
                                    <td>
                                        {p.resumeUrl ? (
                                            <a href={`${baseURL}/${p.resumeUrl}`} target="_blank" rel="noreferrer">View</a>
                                        ) : "No Resume"}
                                    </td>
                                    <td>
                                        {p.imageUrl ? (
                                            <img
                                                src={`${baseURL}/${p.imageUrl}`}
                                                alt="Profile"
                                                style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "5px" }}
                                            />
                                        ) : "No Image"}
                                    </td>
                                    <td>
                                        {p.isVerified ? (
                                            <span className="badge bg-success">Yes</span>
                                        ) : (
                                            <span className="badge bg-secondary">No</span>
                                        )}
                                    </td>
                                    <td>{formatDateTime(p.createdAt)}</td>
                                    <td>{formatDateTime(p.updatedAt)}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="16" className="text-center">No Profiles Found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <nav>
                <ul className="pagination justify-content-center">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                        <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage(page)}>
                                {page}
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
}

export default JobSeekerReport;
