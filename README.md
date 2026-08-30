# RouteAdmin - Authority Dashboard

RouteAdmin is the web-based command center for the **RouteMe** ecosystem. It allows authorities (Road Development Authority, Police, Railway Dept, etc.) to manage road incidents, monitor traffic conditions, and update safety data in real-time.

## 🔄 The RouteMe Ecosystem

RouteAdmin serves as the central control unit for the RouteMe platform.
*   **Web Dashboard (This Repo):** Used by authorities to monitor and update road conditions.
*   **Mobile App (`routeMe`):** The end-user application for drivers and pedestrians. Modifications made here (e.g., closing a road, updating a railway gate) are immediately pushed to all mobile app users to update their routes and alerts.

## 🔐 Demo Credentials (For Recruiters)

To test the Admin Portal, please log in with the following test account:
*   **Email:** `routetestadmin@gmail.com`
*   **Password:** `2026authadmin1`

## 🖥️ Key Features

### 🚦 Incident Management
*   **Real-time Map:** Interactive map view of all active road incidents.
*   **Report Incidents:** Quickly add markers for:
    *   ⛔ Road Blocks / Closures
    *   ⚠️ Accidents
    *   🐘 Animal Crossing Zones
    *   🚧 Railway Gates (with Open/Closed status and Estimated Train Arrival Times)
    *   🚧 Construction Sites
    *   🌊 Floods / Landslides
*   **One-Click Updates:** Efficient tools to mark "Danger Roads" or "Safe Crossing Zones" instantly.

### 🚌 Infrastructure Management
*   **Bus Stops:** Add and remove bus stops directly on the map to help public transport users.
*   **Edit & Delete:** Modify existing reports if situations change (e.g., clearing an accident, or opening a railway gate).
*   **Incident Drawer:** A quick-access side panel to view all active incidents, zoom to their locations, edit their data, or delete them, complete with visual color-coded tags for severity and gate status.

### 📡 Live Synchronization
*   All updates made in this dashboard are **instantly pushed** to all mobile users via Firebase.
*   Example: If an admin marks a road as "Closed", all drivers using `routeMe` will immediately be rerouted. If a Railway Gate is marked "Closed", approaching drivers will receive an immediate voice alert to stop for the train.

## 🛠 Tech Stack
*   **Frontend:** React.js (Vite)
*   **UI Library:** Ant Design (AntD)
*   **Maps:** Leaflet / React-Leaflet
*   **Backend:** Firebase Realtime Database

## 🏗 Map Architecture
The interactive map is built with modularity and performance in mind. The main map logic is split into focused components under `src/components/Map/`:
*   **`AuthorityMap.jsx`**: The core map container that orchestrates the layers and markers.
*   **`MapBehaviors.jsx`**: Custom React-Leaflet hooks (`MapEvents`, `MapEffect`, `MapStateTracker`) extracted to manage click handling, auto-focusing, and saving map bounds to Firebase without re-rendering the entire map.
*   **`ResizableIncident.jsx`**: Encapsulates the complex logic for draggable markers, resizable polygonal zones, and rotational handles for incidents like animal zones or blockades.
*   **`utils/iconUtils.js` & `utils/cursorUtils.js`**: Pure JavaScript helpers to manage dynamic Leaflet icons, custom SVG cursors, and incident color themes without cluttering the React component tree.


