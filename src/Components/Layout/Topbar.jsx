import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faUser } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import NotificationBell from "../Notifications/NotificationBell";
import "./TopBar.css";

const TopBar = ({ user, data = [] }) => {
  const [search, setSearch] = useState("");

  const results = data.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="topbar">
      <div className="topbar-item">
        <Link to="/Profile" className="user-profile-link">
          <div className="user-info-text">
            <span className="username">{user.name || "المستخدم"}</span>
            {user.roleName && <span className="role">{user.roleName}</span>}
          </div>

          {user.avatar ? (
            <img src={user.avatar} alt="" className="avatar" />
          ) : (
            <FontAwesomeIcon icon={faUser} className="avatar-icon" />
          )}
        </Link>
      </div>

      <div className="search">
        <div className="search-input-wrapper">
          <span className="search-icon">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </span>

          <input
            type="text"
            placeholder="نص البحث"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {search && (
          <div className="search-results">
            {results.length > 0 ? (
              results.map((item) => (
                <div key={item.id} className="result-item">
                  {item.name}
                </div>
              ))
            ) : (
              <div className="no-results">لا توجد نتائج</div>
            )}
          </div>
        )}
      </div>

      <div className="topbar-item notifications">
        <NotificationBell />
      </div>
    </div>
  );
};

export default TopBar;
