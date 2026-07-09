import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { CheckCircle, Bell, FileText, Landmark } from "lucide-react";
import checkImage from "../../../assets/check.png";
import "./Employee_DashBoard.css";
const BASE_URL = "https://qualefai.runasp.net";

const Employee_DashBoard = () => {
  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // ---------------- Charts ----------------

  const PIE_COLORS = ["#0b2559", "#00d2ff"];

  // ---------------- Notifications ----------------
  const [notificationsList, setNotificationsList] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [complianceData, setComplianceData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [pendingAccreditation, setPendingAccreditation] = useState(0);
  const fetchAccreditationStatistics = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/Quality/colleges`, {
        headers,
      });

      const colleges = res.data;

      const accredited = colleges.filter(
        (c) => c.accreditationStatus === "معتمدة",
      ).length;

      const notAccredited = colleges.filter(
        (c) => c.accreditationStatus !== "معتمدة",
      ).length;

      const pending = colleges.filter(
        (c) => c.accreditationStatus === "قيد المراجعة",
      ).length;

      setPieData([
        {
          name: "الكليات المعتمدة",
          value: accredited,
        },
        {
          name: "الكليات غير المعتمدة",
          value: notAccredited,
        },
      ]);

      setPendingAccreditation(pending);
    } catch (err) {
      console.error(err);
    }
  };
  const fetchColleges = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/Colleges`, {
        headers,
      });

      const chartData = res.data.map((college) => ({
        name: college.name,
        value: college.readinessPercentage,
      }));

      setComplianceData(chartData);
    } catch (err) {
      console.error("Error fetching colleges", err);
    }
  };
  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
    fetchColleges();
    fetchAccreditationStatistics();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/Notification`, { headers });

      setNotificationsList(res.data || []);
    } catch (err) {
      console.error("Error fetching notifications", err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/Notification/unread-count`, {
        headers,
      });

      setUnreadCount(res.data.unreadCount);
    } catch (err) {
      console.error("Error fetching unread count", err);
    }
  };

  const markAllRead = async () => {
    try {
      await axios.put(
        `${BASE_URL}/api/Notification/mark-all-read`,
        {},
        { headers },
      );

      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };
  const [reports, setReports] = useState([]);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/Reports/all`, { headers });

        // تحويل كل التقارير من كل الكليات إلى Array واحدة
        const allReports = res.data.flatMap((college) =>
          college.reports.map((report) => ({
            ...report,
            collegeName: college.collegeName,
          })),
        );

        // ترتيب من الأحدث للأقدم
        allReports.sort(
          (a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt),
        );

        setReports(allReports);
      } catch (err) {
        console.error(err);
      }
    };

    fetchReports();
  }, []);
  return (
    <div className="ed-container" dir="rtl">
      {/* --- Top Section --- */}
      <div className="ed-top-section">
        {/* Right: Pie Chart (First in DOM = Right in RTL) */}
        <div className="ed-card ed-pie-card">
          <h3 className="ed-card-title">نسبة الكليات المعتمدة</h3>
          <div className="ed-pie-content">
            <div className="ed-pie-legend">
              {pieData.map((entry, index) => (
                <div key={index} className="ed-legend-item">
                  <span
                    className="ed-legend-color"
                    style={{ backgroundColor: PIE_COLORS[index] }}
                  ></span>
                  <span className="ed-legend-text">{entry.name}</span>
                </div>
              ))}
            </div>
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={0}
                  outerRadius={80}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Left: Blue Banner (Second in DOM = Left in RTL) */}
        <div className="ed-card ed-blue-banner">
          <div className="ed-banner-content">
            <h2>الجودة للجميع</h2>
            <ul className="ed-features-list">
              <li>
                <CheckCircle
                  size={16}
                  color="#00ff00"
                  className="ed-check-icon"
                />{" "}
                رفع مستوى الأداء عبر كل مستوى
              </li>
              <li>
                <CheckCircle
                  size={16}
                  color="#00ff00"
                  className="ed-check-icon"
                />{" "}
                تعزيز ثقافة التحسين
              </li>
              <li>
                <CheckCircle
                  size={16}
                  color="#00ff00"
                  className="ed-check-icon"
                />{" "}
                المستمر لتمكين الأفراد من تقديم التميز
              </li>
              <li>
                <CheckCircle
                  size={16}
                  color="#00ff00"
                  className="ed-check-icon"
                />{" "}
                بناء الثقة من خلال الوضوح والنزاهة
              </li>
            </ul>
            <button className="ed-start-btn">ابدأ رحلتك الجيدة</button>
          </div>
          <div className="ed-banner-image">
            <img src={checkImage} alt="check" className="ed-check-img" />
          </div>
        </div>
      </div>

      {/* --- Middle Section: Stats Cards --- */}
      <div className="ed-stats-section">
        <div className="ed-card ed-stat-card">
          <div className="ed-stat-header">
            <FileText size={20} color="#0b2559" />
            <span>تقارير جديدة</span>
          </div>
          <div className="ed-stat-value">+{reports.length}</div>{" "}
        </div>

        <div className="ed-card ed-stat-card">
          <div className="ed-stat-header">
            <Bell size={20} color="#0b2559" />
            <span>اشعارات جديدة</span>
          </div>
          <div className="ed-stat-value">+{unreadCount}</div>
        </div>

        <div className="ed-card ed-stat-card">
          <div className="ed-stat-header">
            <Landmark size={20} color="#0b2559" />
            <span>طلبات تقييم الاعتماد</span>
          </div>
          <div className="ed-stat-value">+{pendingAccreditation}</div>
        </div>
      </div>

      {/* --- Bottom Section --- */}
      <div className="ed-bottom-section">
        {/* Right: Bar Chart */}
        <div className="ed-card ed-bar-card">
          <h3 className="ed-card-title">الامتثال للجودة</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={complianceData}
              barSize={35}
              margin={{ top: 20, right: 0, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "#666" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                orientation="right"
                tick={{ fontSize: 12, fill: "#666" }}
                axisLine={false}
                tickLine={false}
                domain={[0, 100]}
              />
              <Tooltip cursor={{ fill: "#f4f6fb" }} />
              <Bar dataKey="value" fill="#0b2559" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Left: Notifications List */}
        <div className="ed-card ed-notifications-card">
          <h3 className="ed-card-title ed-align-center">
            الاشعارات
            {unreadCount > 0 && (
              <span className="ed-unread-badge">{unreadCount}</span>
            )}
          </h3>

          <div className="ed-notifications-list">
            {notificationsList.length === 0 ? (
              <p className="ed-no-notifications">لا توجد إشعارات</p>
            ) : (
              notificationsList
                .sort((a, b) => b.id - a.id)
                .slice(0, 5)
                .map((item) => (
                  <div
                    key={item.id}
                    className={`ed-notification-item ${
                      !item.isRead ? "ed-unread" : ""
                    }`}
                  >
                    <div className="ed-notif-dot"></div>

                    <div className="ed-notif-content">
                      <h4>{item.title}</h4>
                      <p>{item.message}</p>
                    </div>

                    <div className="ed-notif-date">{item.createdAt}</div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Employee_DashBoard;
