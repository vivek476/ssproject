import { useEffect, useState } from "react";
import axios from "axios";

function CompanyReport() {
    const [companies, setCompanies] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const baseURL = process.env.REACT_APP_BASE_URL;

    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const response = await axios.get(`${baseURL}/companyprofiles`);
                const result = response.data;

                if (Array.isArray(result)) {
                    // ✅ जब API सीधे array return करे
                    setCompanies(result);
                } else if (result && Array.isArray(result.data)) {
                    // ✅ जब API { data: [...] } return करे
                    setCompanies(result.data);
                } else {
                    setCompanies([]);
                    console.warn("API returned invalid or empty data format:", result);
                }
            } catch (error) {
                console.error("❌ Error fetching company data:", error);
            }
        };

        fetchCompanies();
    }, [baseURL]);


    const filteredCompanies = companies.filter(cmp =>
        cmp.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cmp.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const startIndex = (currentPage - 1) * pageSize;
    const paginatedCompanies = filteredCompanies.slice(startIndex, startIndex + pageSize);
    const totalPages = Math.ceil(filteredCompanies.length / pageSize);

    const handleDownload = () => {
        const header = [
            "Id", "UserId", "Address", "City", "StateId", "CountryId", "Pincode",
            "Mobile", "Email", "ContactPerson", "Website", "LogoUrl", "Detail",
            "IndustryId", "CompanySizeId", "EstablishedDate", "CreatedAt", "UpdatedAt", "IsVerified"
        ].join(",") + "\n";

        const rows = filteredCompanies.map(cmp =>
            [
                cmp.id, cmp.userId, cmp.address, cmp.city, cmp.stateId, cmp.countryId, cmp.pincode,
                cmp.mobile, cmp.email, cmp.contactPerson, cmp.website, cmp.logoUrl, cmp.detail,
                cmp.industryId, cmp.companySizeId,
                cmp.establishedDate, cmp.createdAt, cmp.updatedAt, cmp.isVerified
            ].join(",")
        ).join("\n");

        const blob = new Blob([header + rows], { type: "text/csv" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "company_report.csv";
        link.click();
    };

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        return new Date(dateString).toLocaleDateString();
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return "-";
        return new Date(dateString).toLocaleString();
    };

    return (
        <div className="container mt-4">
            <h2 className="text-muted">
                <i className="bi bi-buildings me-2 text-info"></i>
                Company Report
            </h2>

            <div className="row g-2 mb-3 align-items-center">
                <div className="col-md-4">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search by email or contact person..."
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
                            <th>UserId</th>
                            <th>Address</th>
                            <th>City</th>
                            <th>StateId</th>
                            <th>CountryId</th>
                            <th>Pincode</th>
                            <th>Mobile</th>
                            <th>Email</th>
                            <th>Contact Person</th>
                            <th>Website</th>
                            <th>Logo</th>
                            <th>Detail</th>
                            <th>IndustryId</th>
                            <th>CompanySizeId</th>
                            <th>Established Date</th>
                            <th>Created At</th>
                            <th>Updated At</th>
                            <th>Verified</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedCompanies.length > 0 ? (
                            paginatedCompanies.map(cmp => (
                                <tr key={cmp.id}>
                                    <td>{cmp.id}</td>
                                    <td>{cmp.userId}</td>
                                    <td>{cmp.address}</td>
                                    <td>{cmp.city}</td>
                                    <td>{cmp.stateId || "-"}</td>
                                    <td>{cmp.countryId || "-"}</td>
                                    <td>{cmp.pincode}</td>
                                    <td>{cmp.mobile}</td>
                                    <td>{cmp.email}</td>
                                    <td>{cmp.contactPerson}</td>
                                    <td>
                                        {cmp.website ? (
                                            <a href={cmp.website} target="_blank" rel="noreferrer">{cmp.website}</a>
                                        ) : "-"}
                                    </td>
                                    <td>
                                        {cmp.logoUrl ? (
                                            <img
                                                src={`${baseURL}/${cmp.logoUrl}`}
                                                alt="Logo"
                                                style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "5px" }}
                                            />
                                        ) : "No Logo"}
                                    </td>
                                    <td>{cmp.detail}</td>
                                    <td>{cmp.industryId || "-"}</td>
                                    <td>{cmp.companySizeId || "-"}</td>
                                    <td>{formatDate(cmp.establishedDate)}</td>
                                    <td>{formatDateTime(cmp.createdAt)}</td>
                                    <td>{formatDateTime(cmp.updatedAt)}</td>
                                    <td>
                                        {cmp.isVerified ? (
                                            <span className="badge bg-success">Yes</span>
                                        ) : (
                                            <span className="badge bg-secondary">No</span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="19" className="text-center">No Company Found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <nav>
                <ul className="pagination justify-content-center">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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

export default CompanyReport;
