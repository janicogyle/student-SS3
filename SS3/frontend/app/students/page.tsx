"use client";

import { useRef, useState } from "react";
import "./students.css";

/* ── Types & Data ──────────────────────────────────────── */

type AwardKey = "Cum Laude" | "Dean's List" | "Magna Cum Laude" | "Summa Cum Laude" | "None";
type StatusKey = "MATCHED" | "UNMATCHED" | "PENDING";

interface Department {
  code: string;
  name: string;
  studentCount: number;
}

interface Program {
  code: string;
  label: string;
}

interface Student {
  id: string;
  name: string;
  email: string;
  studentId: string;
  program: string;
  department: string;
  award: AwardKey;
  status: StatusKey;
}

const DEPARTMENTS: Department[] = [
  { code: "CCS",  name: "College of Computer Studies",                   studentCount: 48  },
  { code: "CAHS", name: "College of Allied Health Studies",              studentCount: 67  },
  { code: "CBA",  name: "College of Business and Accountancy",           studentCount: 143 },
  { code: "CEAS", name: "College of Education, Arts, and Sciences",      studentCount: 69  },
  { code: "CHTM", name: "College of Hospitality and Tourism Management", studentCount: 127 },
];

const PROGRAMS_BY_DEPT: Record<string, Program[]> = {
  CCS:  [{ code: "BSIT", label: "BSIT" }, { code: "BSCS", label: "BSCS" }, { code: "BSEMC", label: "BSEMC" }],
  CAHS: [{ code: "BSN",  label: "BSN"  }, { code: "BSMT", label: "BSMT" }],
  CBA:  [{ code: "BSBA", label: "BSBA" }, { code: "BSA",  label: "BSA"  }, { code: "BSEM", label: "BSEM" }],
  CEAS: [{ code: "BSEd", label: "BSEd" }, { code: "BSED", label: "BSED-Eng" }, { code: "BSMATH", label: "BS Math" }],
  CHTM: [{ code: "BSHM", label: "BSHM" }, { code: "BSTM", label: "BSTM" }],
};

const STUDENTS: Student[] = [
  { id: "1",  name: "Larissa Panganiban", email: "202311183@gordoncollege.edu.ph", studentId: "202311183", program: "BSIT",  department: "CCS",  award: "Cum Laude",       status: "MATCHED"   },
  { id: "2",  name: "Larissa Panganiban", email: "202311183@gordoncollege.edu.ph", studentId: "202311183", program: "BSIT",  department: "CCS",  award: "Dean's List",     status: "MATCHED"   },
  { id: "3",  name: "Larissa Panganiban", email: "202311183@gordoncollege.edu.ph", studentId: "202311183", program: "BSIT",  department: "CCS",  award: "Cum Laude",       status: "MATCHED"   },
  { id: "4",  name: "Larissa Panganiban", email: "202311183@gordoncollege.edu.ph", studentId: "202311183", program: "BSIT",  department: "CCS",  award: "Dean's List",     status: "MATCHED"   },
  { id: "5",  name: "Larissa Panganiban", email: "202311183@gordoncollege.edu.ph", studentId: "202311183", program: "BSIT",  department: "CCS",  award: "Cum Laude",       status: "MATCHED"   },
  { id: "6",  name: "Larissa Panganiban", email: "202311183@gordoncollege.edu.ph", studentId: "202311183", program: "BSIT",  department: "CCS",  award: "Dean's List",     status: "MATCHED"   },
  { id: "7",  name: "Larissa Panganiban", email: "202311183@gordoncollege.edu.ph", studentId: "202311183", program: "BSIT",  department: "CCS",  award: "Cum Laude",       status: "MATCHED"   },
  { id: "8",  name: "Larissa Panganiban", email: "202311183@gordoncollege.edu.ph", studentId: "202311183", program: "BSIT",  department: "CCS",  award: "Dean's List",     status: "MATCHED"   },
  { id: "9",  name: "Marco Reyes",        email: "202210045@gordoncollege.edu.ph", studentId: "202210045", program: "BSCS",  department: "CCS",  award: "Magna Cum Laude", status: "UNMATCHED" },
  { id: "10", name: "Sofia Dela Cruz",    email: "202109822@gordoncollege.edu.ph", studentId: "202109822", program: "BSN",   department: "CAHS", award: "Cum Laude",       status: "MATCHED"   },
  { id: "11", name: "James Villanueva",   email: "202308801@gordoncollege.edu.ph", studentId: "202308801", program: "BSHM",  department: "CHTM", award: "Dean's List",     status: "MATCHED"   },
  { id: "12", name: "Angela Santos",      email: "202207634@gordoncollege.edu.ph", studentId: "202207634", program: "BSEd",  department: "CEAS", award: "Summa Cum Laude", status: "PENDING"   },
  { id: "13", name: "Carlo Mendoza",      email: "202311290@gordoncollege.edu.ph", studentId: "202311290", program: "BSIT",  department: "CCS",  award: "Magna Cum Laude", status: "MATCHED"   },
  { id: "14", name: "Maria Garcia",       email: "202015500@gordoncollege.edu.ph", studentId: "202015500", program: "BSBA",  department: "CBA",  award: "Cum Laude",       status: "MATCHED"   },
  { id: "15", name: "Joshua Tolentino",   email: "202212900@gordoncollege.edu.ph", studentId: "202212900", program: "BSIT",  department: "CCS",  award: "Dean's List",     status: "UNMATCHED" },
  { id: "16", name: "Anne Castillo",      email: "202318400@gordoncollege.edu.ph", studentId: "202318400", program: "BSEMC", department: "CCS",  award: "Cum Laude",       status: "MATCHED"   },
  { id: "17", name: "Ryan Bautista",      email: "202214322@gordoncollege.edu.ph", studentId: "202214322", program: "BSCS",  department: "CCS",  award: "None",            status: "PENDING"   },
];

const TOTAL_LISTED   = 3000;
const TOTAL_AWARDS   = 1005;
const MATCHED_PHOTOS = 500;
const MISSING_PHOTOS = 500;

const awardClass: Record<AwardKey, string> = {
  "Cum Laude":       "cum-laude",
  "Dean's List":     "deans-list",
  "Magna Cum Laude": "magna",
  "Summa Cum Laude": "summa",
  "None":            "",
};

/* ── Component ─────────────────────────────────────────── */

export default function StudentsPage() {
  const [activeDept, setActiveDept]       = useState("CCS");
  const [activeProgram, setActiveProgram] = useState("BSIT");
  const [searchQuery, setSearchQuery]     = useState("");
  const [showImport, setShowImport]       = useState(false);
  const [isDragging, setIsDragging]       = useState(false);
  const [matchedFiles, setMatchedFiles]   = useState<{ file: string; match: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* Parse "Lastname_Firstname.png" → "Firstname Lastname (program)" */
  const parsePhotoFiles = (files: FileList | null) => {
    if (!files) return;
    const results: { file: string; match: string }[] = [];
    Array.from(files).forEach((f) => {
      const base = f.name.replace(/\.[^.]+$/, ""); // strip extension
      const parts = base.split("_");
      if (parts.length >= 2) {
        const last = parts[0];
        const first = parts[1];
        results.push({
          file: f.name,
          match: `${first} ${last} (${activeProgram})`,
        });
      } else {
        results.push({ file: f.name, match: "No match found" });
      }
    });
    setMatchedFiles(results);
  };

  const programs = PROGRAMS_BY_DEPT[activeDept] ?? [];

  const handleDeptChange = (code: string) => {
    setActiveDept(code);
    const deptPrograms = PROGRAMS_BY_DEPT[code];
    if (deptPrograms?.length) setActiveProgram(deptPrograms[0].code);
    setSearchQuery("");
  };

  const filtered = STUDENTS.filter((s) => {
    if (s.department !== activeDept) return false;
    if (s.program !== activeProgram) return false;
    const q = searchQuery.toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.studentId.includes(q) ||
      s.email.toLowerCase().includes(q)
    );
  });

  const activeDeptName = DEPARTMENTS.find((d) => d.code === activeDept)?.name ?? "";

  return (
    <main className="dashboard-main students-page">

      {/* ── Batch Photo Upload Modal ──────────────────── */}
      {showImport && (
        <div
          className="batch-upload-backdrop"
          onClick={(e) => { if (e.target === e.currentTarget) setShowImport(false); }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="batch-upload-title"
        >
          <div className="batch-upload-modal">
            {/* Header */}
            <div className="bum-header">
              <h2 id="batch-upload-title" className="bum-title">Batch Photo Upload</h2>
              <button
                className="bum-close"
                onClick={() => setShowImport(false)}
                aria-label="Close"
                type="button"
              >
                <i className="fa-solid fa-xmark" aria-hidden />
              </button>
            </div>

            {/* Drop zone */}
            <div
              className={`bum-dropzone ${isDragging ? "dragging" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                parsePhotoFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              aria-label="Drop zone for student photos"
              onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="bum-file-input"
                onChange={(e) => parsePhotoFiles(e.target.files)}
              />
              <div className="bum-dropzone-icon" aria-hidden>
                <i className="fa-regular fa-image" />
              </div>
              <p className="bum-dropzone-main">
                Drag &amp; Drop Student Photos here or{" "}
                <span className="bum-browse-link">[browse]</span>
              </p>
              <p className="bum-dropzone-hint">
                Ensure filenames match the format: Lastname_Firstname.png
              </p>
            </div>

            {/* Match Verification */}
            <div className="bum-verify-section">
              <h3 className="bum-verify-title">Match Verification</h3>
              <div className="bum-verify-table-wrap">
                <table className="bum-verify-table">
                  <thead>
                    <tr>
                      <th>File</th>
                      <th>Matches</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matchedFiles.length === 0 ? (
                      /* Demo rows shown before any files are dropped */
                      ["Panganiban_Larissa.png","Panganiban_Larissa.png","Panganiban_Larissa.png","Panganiban_Larissa.png"].map((f, i) => (
                        <tr key={i}>
                          <td className="bum-cell-file">{f}</td>
                          <td className="bum-cell-match">Larissa Panganiban (BSIT)</td>
                          <td className="bum-cell-status">
                            <span className="bum-status-ok" aria-label="Matched">
                              <i className="fa-solid fa-circle-check" />
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      matchedFiles.map((row, i) => (
                        <tr key={i}>
                          <td className="bum-cell-file">{row.file}</td>
                          <td className="bum-cell-match">{row.match}</td>
                          <td className="bum-cell-status">
                            {row.match !== "No match found" ? (
                              <span className="bum-status-ok" aria-label="Matched">
                                <i className="fa-solid fa-circle-check" />
                              </span>
                            ) : (
                              <span className="bum-status-err" aria-label="No match">
                                <i className="fa-solid fa-circle-xmark" />
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer */}
            <div className="bum-footer">
              <button
                className="bum-cancel-btn"
                type="button"
                onClick={() => { setShowImport(false); setMatchedFiles([]); }}
              >
                Cancel
              </button>
              <button
                className="bum-upload-btn"
                type="button"
                disabled={matchedFiles.length === 0}
              >
                <i className="fa-solid fa-upload" aria-hidden /> Upload Photos
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Top Stats Bar ─────────────────────────────── */}
      <section className="students-stats-bar" aria-label="Student statistics">
        <div className="stats-bar-label">
          <div className="stats-bar-icon" aria-hidden>
            <i className="fa-solid fa-graduation-cap" />
          </div>
          <p className="stats-bar-title">Total Students:</p>
        </div>

        <div className="stats-bar-divider" />

        <div className="stats-bar-pills">
          <div className="stat-pill dark">
            <div>
              <i className="fa-solid fa-user-graduate stat-pill-icon" aria-hidden />
            </div>
            <div>
              <p className="stat-pill-value">{TOTAL_LISTED.toLocaleString()}</p>
              <p className="stat-pill-label">Listed Students</p>
            </div>
          </div>

          <div className="stat-pill yellow">
            <div>
              <i className="fa-solid fa-trophy stat-pill-icon" aria-hidden />
            </div>
            <div>
              <p className="stat-pill-value">{TOTAL_AWARDS.toLocaleString()}</p>
              <p className="stat-pill-label">With Awards</p>
            </div>
          </div>

          <div className="stat-pill green">
            <div>
              <i className="fa-solid fa-circle-check stat-pill-icon" aria-hidden />
            </div>
            <div>
              <p className="stat-pill-value">{MATCHED_PHOTOS.toLocaleString()}</p>
              <p className="stat-pill-label">Matched Photos</p>
            </div>
          </div>

          <div className="stat-pill pink">
            <div>
              <i className="fa-solid fa-camera stat-pill-icon" aria-hidden />
            </div>
            <div>
              <p className="stat-pill-value">{MISSING_PHOTOS.toLocaleString()}</p>
              <p className="stat-pill-label">Missing Photos</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Body: Departments + Table ──────────────────── */}
      <div className="students-body">
        {/* Departments panel */}
        <aside className="departments-panel" aria-label="Departments">
          <div className="departments-header">
            <div className="departments-header-icon" aria-hidden>
              <i className="fa-solid fa-building-columns" />
            </div>
            <h2>Departments</h2>
          </div>

          <ul className="department-list" role="listbox" aria-label="Select department">
            {DEPARTMENTS.map((dept) => {
              const active = activeDept === dept.code;
              return (
                <li key={dept.code} role="option" aria-selected={active}>
                  <button
                    className={`department-item ${active ? "active" : ""}`}
                    onClick={() => handleDeptChange(dept.code)}
                    type="button"
                  >
                    <div className="department-item-icon" aria-hidden>
                      <i className="fa-solid fa-user-graduate" />
                    </div>
                    <div className="department-item-info">
                      <p className="department-item-name">{dept.name}</p>
                      <p className="department-item-count">
                        {dept.code} &ndash; {dept.studentCount} students
                      </p>
                    </div>
                    {active && (
                      <span className="department-item-arrow" aria-hidden>
                        <i className="fa-solid fa-angle-right" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Table panel */}
        <section className="students-table-panel" aria-label="Students table">
          {/* Programs row */}
          <div className="table-panel-top">
            <span className="programs-label">Programs:</span>
            <div className="program-tabs" role="tablist" aria-label="Filter by program">
              {programs.map((prog) => (
                <button
                  key={prog.code}
                  role="tab"
                  aria-selected={activeProgram === prog.code}
                  className={`program-tab ${activeProgram === prog.code ? "active" : ""}`}
                  onClick={() => setActiveProgram(prog.code)}
                  type="button"
                >
                  {prog.label}
                </button>
              ))}
            </div>
            <button className="import-photos-btn" type="button" onClick={() => { setMatchedFiles([]); setShowImport(true); }}>
              <i className="fa-solid fa-download" aria-hidden /> Import Photos
            </button>
          </div>

          {/* Subheader */}
          <div className="table-subheader">
            <span className="table-subheader-icon" aria-hidden>
              <i className="fa-solid fa-table-list" />
            </span>
            <p className="table-subheader-title">{activeDeptName}</p>

            <div className="table-search">
              <i className="fa-solid fa-magnifying-glass" aria-hidden />
              <input
                type="search"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search students"
              />
            </div>

            <button className="filter-btn" type="button" aria-label="Filter">
              Filter&nbsp;<i className="fa-solid fa-chevron-down" aria-hidden />
            </button>
          </div>

          {/* Table */}
          <div className="students-table-scroll">
            <table className="students-data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Name</th>
                  <th>ID</th>
                  <th>Award</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{ textAlign: "center", color: "#a0a0a5", padding: "28px" }}
                    >
                      No students found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((student) => {
                    const cls = awardClass[student.award];
                    return (
                      <tr key={student.id}>
                        <td>
                          <div className="sc-student">
                            <div className="sc-avatar" aria-hidden>
                              <i className="fa-solid fa-user" />
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="sc-name-block">
                            <p className="sc-name">{student.name}</p>
                            <p className="sc-email">{student.email}</p>
                          </div>
                        </td>
                        <td>{student.studentId}</td>
                        <td>
                          {student.award !== "None" ? (
                            <span className={`sc-award ${cls}`}>{student.award}</span>
                          ) : (
                            <span style={{ color: "#b0b0b5", fontSize: "12px" }}>—</span>
                          )}
                        </td>
                        <td>
                          <span className={`sc-status ${student.status.toLowerCase()}`}>
                            {student.status === "MATCHED" && (
                              <i className="fa-solid fa-check" aria-hidden />
                            )}
                            {student.status === "UNMATCHED" && (
                              <i className="fa-solid fa-xmark" aria-hidden />
                            )}
                            {student.status === "PENDING" && (
                              <i className="fa-solid fa-clock" aria-hidden />
                            )}
                            {student.status}
                          </span>
                        </td>
                        <td>
                          <button
                            className="sc-actions-btn"
                            type="button"
                            aria-label={`Actions for ${student.name}`}
                          >
                            <i className="fa-solid fa-ellipsis" aria-hidden />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
