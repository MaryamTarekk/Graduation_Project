import React, { useEffect, useState } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

import { Bell, BarChart3, Landmark, FileText } from "lucide-react";
import checkImage from "../../../assets/check.png";
import "./DashBard_Admin.css";
const BASE_URL = "https://qualefai.runasp.net";
export default function DashBard_Admin() {
  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const [pieData, setPieData] = useState([]);

  const [pendingAccreditation, setPendingAccreditation] = useState(0);

  const [notificationsList, setNotificationsList] = useState([]);

  const [unreadCount, setUnreadCount] = useState(0);
  const [reportsCount, setReportsCount] = useState(0);
  const fetchReports = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/Reports/all`, { headers });

      const totalReports = res.data.reduce(
        (total, college) => total + college.reports.length,
        0,
      );

      setReportsCount(totalReports);
    } catch (err) {
      console.log("Error fetching reports", err);
    }
  };
  const PIE_COLORS = ["#0A2540", "#18C7E6"];
  useEffect(() => {
    fetchQualityData();

    fetchNotifications();

    fetchUnreadCount();

    fetchReports();
  }, []);

  const fetchQualityData = async () => {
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
      console.log(err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/Notification`, { headers });

      setNotificationsList(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/Notification/unread-count`, {
        headers,
      });

      setUnreadCount(res.data.unreadCount);
    } catch (err) {
      console.log(err);
    }
  };
  return (
    <div className="da-container">
      {/* ================= TOP SECTION ================= */}

      <div className="da-top-section">
        {/* Pie Chart */}

        <div className="da-card da-pie-card">
          <h3 className="da-card-title">نسبة الكليات المعتمدة</h3>

          <div className="da-pie-content">
            <div className="da-pie-legend">
              {pieData.map((item, index) => (
                <div key={index} className="da-legend-item">
                  <span
                    className="da-legend-color"
                    style={{
                      backgroundColor: PIE_COLORS[index],
                    }}
                  />

                  <span className="da-legend-text">{item.name}</span>
                </div>
              ))}
            </div>

            <ResponsiveContainer width="55%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={PIE_COLORS[index]} />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Blue Banner */}

        <div className="da-card da-blue-banner">
          <div className="da-banner-content">
            <h2>الجودة للجميع</h2>

            <ul className="da-features-list">
              <li>
                <span className="da-check">✓</span>
                رفع مستوى الأداء عبر كل مستوى
              </li>

              <li>
                <span className="da-check">✓</span>
                تعزيز ثقافة التحسين المستمر
              </li>

              <li>
                <span className="da-check">✓</span>
                تمكين الأفراد من تقديم التميز
              </li>

              <li>
                <span className="da-check">✓</span>
                بناء الثقة من خلال الوضوح والنزاهة
              </li>
            </ul>

            <button className="da-start-btn">ابدأ رحلتك الجيدة</button>
          </div>

          <div className="da-banner-image">
            <img src={checkImage} alt="check" className="da-check-img" />
          </div>
        </div>
      </div>

      {/* ================= STATS ================= */}

      <div className="da-stats-section">
        <div className="da-card da-stat-card">
          <div className="da-stat-header">
            <FileText size={20} color="#0A2540" />

            <span>تقارير جديدة</span>
          </div>

          <div className="da-stat-value">+{reportsCount}</div>
        </div>

        <div className="da-card da-stat-card">
          <div className="da-stat-header">
            <BarChart3 size={20} color="#0A2540" />

            <span>إشعارات جديدة</span>
          </div>
          <div className="da-stat-value">+{unreadCount}</div>{" "}
        </div>

        <div className="da-card da-stat-card">
          <div className="da-stat-header">
            <Landmark size={20} color="#0A2540" />

            <span>طلبات تقييم الاعتماد</span>
          </div>
          <div className="da-stat-value">+{pendingAccreditation}</div>{" "}
        </div>
      </div>

      {/* ================= BOTTOM ================= */}

      <div className="da-bottom-section">
        {/* Subscriptions */}

        <div className="da-card da-subscriptions-card">
          <h3 className="da-card-title">الاشتراكات</h3>

          <div className="da-progress-group">
            <div className="da-progress-item">
              <span>نسبة الاشتراكات النشطة</span>

              <div className="da-track">
                <div
                  className="da-fill da-fill-blue"
                  style={{
                    width: "55%",
                  }}
                />
              </div>
            </div>

            <div className="da-progress-item">
              <span>نسبة الاشتراكات قيد التجديد</span>

              <div className="da-track">
                <div
                  className="da-fill da-fill-lime"
                  style={{
                    width: "28%",
                  }}
                />
              </div>
            </div>

            <div className="da-progress-item">
              <span>نسبة الاشتراكات المنتهية</span>

              <div className="da-track">
                <div
                  className="da-fill da-fill-red"
                  style={{
                    width: "12%",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}

        <div className="ed-card ed-notifications-card">
          <h3 className="ed-card-title ed-align-center">
            الاشعارات
            {/* {unreadCount > 0 && (
              <span className="ed-unread-badge">{unreadCount}</span>
            )} */}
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
}
