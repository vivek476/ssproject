import { useState, useEffect } from "react";
import axios from "axios";

function ProfileMatch() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const res = await axios.get(
          `${process.env.REACT_APP_BASE_URL}/JobSeekers`
        );
        setEmployees(res.data);
      } catch (err) {
        console.error("Error fetching profiles:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfiles();
  }, []);

  return (
    <div className="container mt-4">
      <h2 className="text-muted">
        <i className="bi bi-people-fill me-2 text-primary"></i>Employee Profiles
      </h2>

      {loading ? (
        <div className="text-center text-muted">Loading employee profiles...</div>
      ) : (
        <table className="table table-bordered table-striped mt-3">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>UserId</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id}>
                <td>{emp.id}</td>
                <td>{emp.userId}</td>
                <td>{emp.email}</td>
                <td>{emp.mobile}</td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-info"
                    onClick={() => {
                      setSelectedEmployee(emp);
                      setShowModal(true);
                    }}
                  >
                    <i className="bi bi-eye"></i> View
                  </button>
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center">
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {/* Modal for View */}
      {showModal && selectedEmployee && (
        <div
          className="modal show fade d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow-lg rounded-4 border-0">
              {/* Header */}
              <div
                className="modal-header text-white rounded-top-4"
                style={{
                  backgroundImage: "linear-gradient(to right, #0b97ce, #c2fafa)",
                }}
              >
                <h5 className="modal-title fw-semibold">
                  <i className="bi bi-person-circle me-2"></i>Employee Profile
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>

              {/* Body */}
              <div
                className="modal-body py-4 px-5"
                style={{
                  backgroundImage:
                    "linear-gradient(to bottom right, #c3eaf9, #94bfc0)",
                }}
              >
                <div className="row g-4 align-items-center">
                  {/* Profile Image */}
                  <div className="col-md-4 text-center">
                    <img
                      src={`${process.env.REACT_APP_BASE_URL}/${selectedEmployee.imageUrl}`}
                      alt="Profile"
                      className="img-fluid rounded-circle shadow border border-3 border-primary"
                      style={{
                        width: "180px",
                        height: "180px",
                        objectFit: "cover",
                      }}
                    />
                  </div>

                  {/* Profile Details */}
                  <div className="col-md-8">
                    <div className="row gy-2">
                      <div className="col-sm-6">
                        <strong>User ID:</strong>
                        <br />
                        {selectedEmployee.userId}
                      </div>
                      <div className="col-sm-6">
                        <strong>Email:</strong>
                        <br />
                        {selectedEmployee.email}
                      </div>
                      <div className="col-sm-6">
                        <strong>Mobile:</strong>
                        <br />
                        {selectedEmployee.mobile}
                      </div>
                      <div className="col-sm-12">
                        <strong>Address:</strong>
                        <br />
                        {selectedEmployee.address}, {selectedEmployee.city},{" "}
                        {selectedEmployee.state}, {selectedEmployee.country} -{" "}
                        {selectedEmployee.pincode}
                      </div>
                      <div className="col-sm-12">
                        <strong>Detail:</strong>
                        <br />
                        {selectedEmployee.detail}
                      </div>
                      <div className="col-sm-12">
                        <strong>Resume:</strong>
                        <br />
                        {selectedEmployee.resumeUrl ? (
                          <>
                            <a
                              href={`${process.env.REACT_APP_BASE_URL}/${selectedEmployee.resumeUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-sm btn-outline-success mt-1 me-2"
                            >
                              <i className="bi bi-file-earmark-text me-1"></i>{" "}
                              View
                            </a>
                            <a
                              href={`${process.env.REACT_APP_API_BASE_URL}/${selectedEmployee.resumeUrl}`}
                              download
                              className="btn btn-sm btn-outline-primary mt-1"
                            >
                              <i className="bi bi-download me-1"></i> Download
                            </a>
                          </>
                        ) : (
                          <span className="text-muted">
                            No Resume Uploaded
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="modal-footer bg-light rounded-bottom-4">
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => setShowModal(false)}
                >
                  <i className="bi bi-x-circle me-1"></i> Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfileMatch;
