import React, { useState, useEffect } from 'react';
import MainLayout from './components/Layout/MainLayout';
import AuthorityMap from './components/Map/AuthorityMap';
import FloatingToolbar from './components/Tools/FloatingToolbar';
import IncidentModal from './components/Modals/IncidentModal';
import { addIncident, subscribeToIncidents, deleteIncident, updateIncident, addBusStop, subscribeToBusStops, deleteBusStop } from './services/firebase';
import { message } from 'antd';

function App() {
  const [incidents, setIncidents] = useState([]);
  const [busStops, setBusStops] = useState([]);
  const [activeTool, setActiveTool] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [focusLocation, setFocusLocation] = useState(null);
  const [editingIncident, setEditingIncident] = useState(null);

  // Subscribe to Firebase data
  useEffect(() => {
    const unsubscribeIncidents = subscribeToIncidents((data) => {
      setIncidents(data);
    });
    const unsubscribeBusStops = subscribeToBusStops((data) => {
      setBusStops(data);
    });
    return () => {
      unsubscribeIncidents();
      unsubscribeBusStops();
    };
  }, []);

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

  return (
    <>
      <MainLayout
        incidents={incidents}
        onDeleteIncident={handleDeleteIncident}
        onZoomToIncident={handleZoomToIncident}
        onEditIncident={handleEditIncident}
      >
        <FloatingToolbar activeTool={activeTool} onToolSelect={handleToolSelect} />
        <AuthorityMap
          activeTool={activeTool}
          incidents={incidents}
          busStops={busStops}
          onMapClick={handleMapClick}
          focusLocation={focusLocation}
          onIncidentUpdate={handleIncidentUpdate}
          onBusStopDelete={handleDeleteBusStop}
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
