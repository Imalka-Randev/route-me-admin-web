import React, { useState, useEffect } from 'react';
import MainLayout from './components/Layout/MainLayout';
import AuthorityMap from './components/Map/AuthorityMap';
import FloatingToolbar from './components/Tools/FloatingToolbar';
import LocationSearch from './components/LocationSearch/LocationSearch';
import IncidentModal from './components/Modals/IncidentModal';
import { 
  addIncident, subscribeToIncidents, deleteIncident, updateIncident, 
  addBusStop, subscribeToBusStops, deleteBusStop,
  getAdminLayout, saveAdminLayout, getAdminMapState,
  subscribeToHelpRequests, cancelHelpRequest,
  subscribeToAuthChanges
} from './services/firebase';
import Login from './components/Auth/Login';
import { message } from 'antd';

function App() {
  const [incidents, setIncidents] = useState([]);
  const [busStops, setBusStops] = useState([]);
  const [helpRequests, setHelpRequests] = useState([]);
  const [activeTool, setActiveTool] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [focusLocation, setFocusLocation] = useState(null);
  const [editingIncident, setEditingIncident] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [layoutEditMode, setLayoutEditMode] = useState(false);

  // Layout Persistence State
  const [toolbarLayout, setToolbarLayout] = useState(null);
  const [searchLayout, setSearchLayout] = useState(null);
  const [initialMapState, setInitialMapState] = useState(null);
  const [layoutLoaded, setLayoutLoaded] = useState(false);

  // Auth State
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = subscribeToAuthChanges((user) => {
      setUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    // Load admin layout and map state on mount
    Promise.all([getAdminLayout(), getAdminMapState()]).then(([layoutData, mapData]) => {
      if (layoutData) {
        if (layoutData.toolbar) setToolbarLayout(layoutData.toolbar);
        if (layoutData.search) setSearchLayout(layoutData.search);
      }
      if (mapData) {
        setInitialMapState(mapData);
      }
      setLayoutLoaded(true);
    }).catch(err => {
      console.error("Failed to load layout/map state", err);
      setLayoutLoaded(true); // proceed anyway
    });
  }, []);

  // Subscribe to Firebase data
  useEffect(() => {
    const unsubscribeIncidents = subscribeToIncidents((data) => {
      setIncidents(data);
    });
    const unsubscribeBusStops = subscribeToBusStops((data) => {
      setBusStops(data);
    });
    const unsubscribeHelpRequests = subscribeToHelpRequests((data) => {
      setHelpRequests(data);
    });
    return () => {
      unsubscribeIncidents();
      unsubscribeBusStops();
      unsubscribeHelpRequests();
    };
  }, []);

  // Handle ESC key to cancel tool
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '`') {
        setActiveTool(null);
        message.info('Selection Cleared');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleToggleEditMode = (newMode) => {
    setLayoutEditMode(newMode);
    if (!newMode) {
      // Save layout when turning edit mode off
      saveAdminLayout({
        toolbar: toolbarLayout,
        search: searchLayout
      }).then(() => {
        message.success("Layout saved!");
      }).catch((err) => {
        message.error("Failed to save layout.");
      });
    }
  };

  const handleToolSelect = (tool) => {
    setActiveTool(tool);
    message.info(tool ? `Selected: ${tool}` : 'Selection Cleared');
  };

  const handleMapClick = (latlng) => {
    if (activeTool) {
      if (activeTool === 'busstop') {
        // Add bus stop immediately (no modal)
        addBusStop({
          lat: latlng.lat,
          lng: latlng.lng
        })
          .then(() => {
            message.success('Bus stop added successfully');
            setActiveTool(null);
          })
          .catch((error) => {
            console.error('Error adding bus stop: ', error);
            message.error('Failed to add bus stop');
          });
      } else if (activeTool === 'crossing') {
        // Immediate Add (Skip Modal)
        const defaultValues = {
          coordinates: latlng,
          reason: 'Safe Crossing Zone',
          severity: 'high',
          duration: 'Permanent'
        };
        handleIncidentSubmit({ ...defaultValues, type: activeTool });
      } else if (activeTool === 'danger_road') {
        const defaultValues = {
          coordinates: latlng,
          reason: 'Danger Road',
          severity: 'high',
          duration: 'Permanent',
          warningMessage: 'Danger road ahead. Please slow down and be careful.'
        };
        handleIncidentSubmit({ ...defaultValues, type: activeTool });
      } else {
        setSelectedLocation(latlng);
        setModalVisible(true);
      }
    }
  };

  const handleModalClose = () => {
    setModalVisible(false);
    setSelectedLocation(null);
    setEditingIncident(null);
  };

  const handleEditIncident = (incident) => {
    setEditingIncident(incident);
    setActiveTool(incident.type);
    setSelectedLocation({ lat: incident.lat, lng: incident.lng });
    setModalVisible(true);
  };

  const handleIncidentSubmit = (values) => {
    console.log('Submitting incident:', values);

    if (editingIncident) {
      // Update Existing
      updateIncident(editingIncident.id, {
        ...values,
        lat: values.coordinates ? values.coordinates.lat : editingIncident.lat,
        lng: values.coordinates ? values.coordinates.lng : editingIncident.lng
      })
        .then(() => {
          message.success('Incident updated successfully');
          setModalVisible(false);
          setEditingIncident(null);
          setActiveTool(null);
        })
        .catch((error) => {
          console.error('Error updating incident: ', error);
          message.error('Failed to update incident');
        });
    } else {
      // Create New
      addIncident({
        ...values,
        lat: values.coordinates.lat,
        lng: values.coordinates.lng
      })
        .then(() => {
          message.success('Incident reported successfully');
          setModalVisible(false);
          setActiveTool(null);
        })
        .catch((error) => {
          console.error('Error adding incident: ', error);
          message.error('Failed to report incident');
        });
    }
  };

  const handleDeleteIncident = (id) => {
    deleteIncident(id)
      .then(() => message.success('Incident removed'))
      .catch(() => message.error('Failed to remove incident'));
  };

  const handleIncidentUpdate = (id, newData) => {
    console.log("📝 Updating Incident:", id, newData);
    updateIncident(id, newData)
      .then(() => {
        message.success('Incident moved');
      })
      .catch((err) => {
        console.error("❌ Update Failed:", err);
        message.error('Failed to move incident: ' + err.message);
      });
  };

  const handleDeleteBusStop = (id) => {
    deleteBusStop(id)
      .then(() => message.success('Bus stop removed'))
      .catch(() => message.error('Failed to remove bus stop'));
  };

  const handleZoomToIncident = (incident) => {
    setFocusLocation({ lat: incident.lat, lng: incident.lng });
  };

  if (!layoutLoaded || authLoading) return null; // Wait for layout/auth to load to prevent UI jumping

  if (!user) {
    return <Login />;
  }

  return (
    <>
      <MainLayout
        incidents={incidents}
        onDeleteIncident={handleDeleteIncident}
        onZoomToIncident={handleZoomToIncident}
        onEditIncident={handleEditIncident}
        drawerOpen={drawerOpen}
        setDrawerOpen={setDrawerOpen}
        layoutEditMode={layoutEditMode}
        setLayoutEditMode={handleToggleEditMode}
      >
        <FloatingToolbar 
          activeTool={activeTool} 
          onToolSelect={handleToolSelect} 
          layoutEditMode={layoutEditMode} 
          layoutState={toolbarLayout}
          onLayoutUpdate={setToolbarLayout}
        />
        <LocationSearch 
          onSearch={setFocusLocation} 
          layoutEditMode={layoutEditMode} 
          layoutState={searchLayout}
          onLayoutUpdate={setSearchLayout}
        />
        <AuthorityMap 
          activeTool={activeTool} 
          incidents={incidents} 
          busStops={busStops}
          helpRequests={helpRequests}
          onMapClick={handleMapClick} 
          focusLocation={focusLocation}
          onIncidentUpdate={(id, newData) => updateIncident(id, newData)}
          onBusStopDelete={deleteBusStop}
          onHelpRequestCancel={cancelHelpRequest}
          initialMapState={initialMapState}
        />
        <IncidentModal
          visible={modalVisible}
          onClose={handleModalClose}
          onSubmit={handleIncidentSubmit}
          coordinates={selectedLocation}
          type={activeTool}
          activeIncident={editingIncident}
        />
      </MainLayout>
    </>
  );
}

export default App;
