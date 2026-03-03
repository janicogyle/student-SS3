"use client";

import { useState } from "react";
import "./dashboard.css";

/* ── Static mock data ─────────────────────────────────── */

const collegeCards = [
  { value: 345, label: "CBA Students",  iconClass: "fa-solid fa-briefcase",       tone: "orange" },
  { value: 487, label: "CCS Students",  iconClass: "fa-solid fa-laptop-code",     tone: "pink"   },
  { value: 487, label: "CHTM Students", iconClass: "fa-solid fa-flag",            tone: "red"    },
  { value: 300, label: "CAHS Students", iconClass: "fa-solid fa-heart-pulse",     tone: "rose"   },
  { value: 345, label: "CEAS Students", iconClass: "fa-solid fa-atom",            tone: "purple" },
] as const;

type CollegeKey = "ALL" | "CBA" | "CCS" | "CHTM" | "CAHS" | "CEAS";

const collegeTabs: CollegeKey[] = ["ALL", "CBA", "CCS", "CHTM", "CAHS", "CEAS"];

const collegeNames: Record<CollegeKey, string> = {
  ALL:  "All Colleges",
  CBA:  "College of Business and Accountancy",
  CCS:  "College of Computer Studies",
  CHTM: "College of Hospitality and Tourism Management",
  CAHS: "College of Allied Health Studies",
  CEAS: "College of Education, Arts, and Sciences",
};

type AwardKey = "Cum Laude" | "Dean's List" | "Magna Cum Laude" | "Summa Cum Laude";
type StatusKey = "APPROVED" | "PENDING" | "INCOMPLETE";

interface Student {
  id: string;
  name: string;
  email: string;
  program: string;
  studentId: string;
  award: AwardKey;
  status: StatusKey;
  college: CollegeKey;
}

const STUDENTS: Student[] = [
  { id: "1",  name: "Larissa Panganiban",  email: "202311183@gordoncollege.edu.ph", program: "BSIT", studentId: "202311183", award: "Cum Laude",         status: "APPROVED",   college: "CCS"  },
  { id: "2",  name: "Larissa Panganiban",  email: "202311183@gordoncollege.edu.ph", program: "BSIT", studentId: "202311183", award: "Dean's List",       status: "APPROVED",   college: "CCS"  },
  { id: "3",  name: "Larissa Panganiban",  email: "202311183@gordoncollege.edu.ph", program: "BSIT", studentId: "202311183", award: "Cum Laude",         status: "APPROVED",   college: "CCS"  },
  { id: "4",  name: "Marco Reyes",         email: "202210045@gordoncollege.edu.ph", program: "BSBA", studentId: "202210045", award: "Magna Cum Laude",   status: "APPROVED",   college: "CBA"  },
  { id: "5",  name: "Sofia Dela Cruz",     email: "202109822@gordoncollege.edu.ph", program: "BSN",  studentId: "202109822", award: "Cum Laude",         status: "PENDING",    college: "CAHS" },
  { id: "6",  name: "James Villanueva",    email: "202308801@gordoncollege.edu.ph", program: "BSHM", studentId: "202308801", award: "Dean's List",       status: "APPROVED",   college: "CHTM" },
  { id: "7",  name: "Angela Santos",       email: "202207634@gordoncollege.edu.ph", program: "BSEd", studentId: "202207634", award: "Summa Cum Laude",   status: "APPROVED",   college: "CEAS" },
  { id: "8",  name: "Carlo Mendoza",       email: "202311290@gordoncollege.edu.ph", program: "BSCS", studentId: "202311290", award: "Magna Cum Laude",   status: "PENDING",    college: "CCS"  },
  { id: "9",  name: "Maria Garcia",        email: "202015500@gordoncollege.edu.ph", program: "BSBA", studentId: "202015500", award: "Cum Laude",         status: "APPROVED",   college: "CBA"  },
  { id: "10", name: "Joshua Tolentino",    email: "202212900@gordoncollege.edu.ph", program: "BSIT", studentId: "202212900", award: "Dean's List",       status: "INCOMPLETE", college: "CCS"  },
];

const awardClass: Record<AwardKey, string> = {
  "Cum Laude":       "cum-laude",
  "Dean's List":     "deans-list",
  "Magna Cum Laude": "magna",
  "Summa Cum Laude": "summa",
};

const APPROVED_COUNT = 2345;
const PENDING_COUNT  = 225;
const READINESS_PCT  = 90;

/* ── Component ────────────────────────────────────────── */

export default function DashboardPage() {
  const [activeTab, setActiveTab]   = useState<CollegeKey>("CCS");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredStudents = STUDENTS.filter((s) => {
    const matchesCollege = activeTab === "ALL" || s.college === activeTab;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.studentId.includes(q) ||
      s.email.toLowerCase().includes(q);
    return matchesCollege && matchesSearch;
  });

  const panelTitle = activeTab === "ALL" ? "All Colleges" : collegeNames[activeTab];

  return (
    <main className="dashboard-main dashboard-page">
      {/* ── Heading ───────────────────────────────────── */}
      <div className="dashboard-top-row">
        <h1 className="dashboard-heading">Dashboard</h1>
      </div>

      {/* ── College Stat Cards ────────────────────────── */}
      <section className="college-cards-grid" aria-label="College enrollment summary">
        {collegeCards.map((card) => (
          <article key={card.label} className="college-card">
            <div className="college-card-left">
              <p className="college-card-value">{card.value}</p>
              <p className="college-card-label">{card.label}</p>
            </div>
            <div className={`college-card-icon ${card.tone}`} aria-hidden>
              <i className={card.iconClass} />
            </div>
          </article>
        ))}
      </section>

      {/* ── Presentation Preview + Graduation Readiness ─ */}
      <div className="dashboard-mid-row">
        {/* Presentation Preview */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-mark" aria-hidden><i className="fa-solid fa-display" /></span>
            <h2>Presentation Preview</h2>
          </div>
          <div className="presentation-body">
            {/* PPT banner card */}
            <div className="ppt-card">
              <div className="ppt-card-info">
                <p className="ppt-card-college">
                  <span className="ppt-college-dot" />
                  Gordon College &mdash; College of Computer Studies
                </p>
                <p className="ppt-card-name">Larissa Panganiban</p>
                <p className="ppt-card-program">Bachelor of Science in Information Technology</p>
                <span className="ppt-award-badge">
                  <i className="fa-solid fa-medal" aria-hidden /> Cum Laude
                </span>
              </div>
              <div className="ppt-avatar" aria-hidden>
                <i className="fa-solid fa-user-graduate" />
              </div>
            </div>

            {/* Action buttons */}
            <div className="ppt-actions">
              <button className="ppt-btn download" type="button">
                <i className="fa-solid fa-download" aria-hidden /> Download PPT
              </button>
              <button className="ppt-btn edit" type="button">
                <i className="fa-solid fa-pen" aria-hidden /> Edit PPT
              </button>
            </div>
          </div>
        </div>

        {/* Graduation Readiness */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-mark" aria-hidden><i className="fa-solid fa-graduation-cap" /></span>
            <h2>Graduation Readiness</h2>
          </div>
          <div className="readiness-body">
            {/* Donut chart */}
            <div className="donut-wrapper" role="img" aria-label={`${READINESS_PCT}% graduation readiness`}>
              <div className="donut-ring">
                <div className="donut-inner">
                  <p className="donut-pct">{READINESS_PCT}%</p>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="readiness-stats">
              <div className="readiness-stat-row">
                <span className="readiness-stat-label">Approved Students</span>
                <span className="readiness-stat-value approved">
                  {APPROVED_COUNT.toLocaleString()}
                </span>
              </div>
              <div className="readiness-stat-row">
                <span className="readiness-stat-label">Pending Students</span>
                <span className="readiness-stat-value pending">
                  {PENDING_COUNT}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Graduating Students ───────────────────────── */}
      <section className="students-section" aria-label="Graduating students">
        <div className="students-section-header">
          <h2 className="students-section-title">Graduating Students</h2>
          <div className="college-tabs" role="tablist" aria-label="Filter by college">
            {collegeTabs.map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                className={`college-tab ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
                type="button"
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="students-panel" role="tabpanel">
          {/* Panel header */}
          <div className="students-panel-header">
            <span className="students-panel-icon" aria-hidden>
              <i className="fa-solid fa-table-list" />
            </span>
            <p className="students-panel-title">{panelTitle}</p>

            <div className="students-search">
              <i className="fa-solid fa-magnifying-glass" aria-hidden />
              <input
                type="search"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search students"
              />
            </div>

            <button className="view-all-btn" type="button">
              View All &nbsp;<i className="fa-solid fa-arrow-right" aria-hidden />
            </button>
          </div>

          {/* Table */}
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Name</th>
                  <th>Program</th>
                  <th>ID</th>
                  <th>Award</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "#a0a0a5", padding: "24px" }}>
                      No students found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="student-cell">
                          <div className="student-avatar-sm" aria-hidden>
                            <i className="fa-solid fa-user" />
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="student-name-cell">
                          <p className="student-name">{student.name}</p>
                          <p className="student-email">{student.email}</p>
                        </div>
                      </td>
                      <td>{student.program}</td>
                      <td>{student.studentId}</td>
                      <td>
                        <span className={`award-badge ${awardClass[student.award]}`}>
                          {student.award}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${student.status.toLowerCase()}`}>
                          {student.status === "APPROVED" && (
                            <i className="fa-solid fa-check" aria-hidden />
                          )}
                          {student.status}
                        </span>
                      </td>
                      <td>
                        <button className="row-actions-btn" type="button" aria-label={`Actions for ${student.name}`}>
                          <i className="fa-solid fa-ellipsis" aria-hidden />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
