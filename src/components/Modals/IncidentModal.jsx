import React from 'react';
import { Modal, Form } from 'antd';
import dayjs from 'dayjs';
import StandardIncidentForm from './forms/StandardIncidentForm';
import AnimalCrossingForm from './forms/AnimalCrossingForm';
import DangerAreaForm from './forms/DangerAreaForm';
import RoadBlockForm from './forms/RoadBlockForm';
import RailwayGateForm from './forms/RailwayGateForm';

const IncidentModal = ({ visible, onClose, onSubmit, coordinates, type, activeIncident }) => {
    const [form] = Form.useForm();

    const getInitialValues = () => {
        if (activeIncident) {
            const values = { ...activeIncident };
            
            // Convert string times to dayjs objects for TimePickers
            if (type === 'railway_gate' && values.arrivalTime && typeof values.arrivalTime === 'string') {
                const [hours, minutes] = values.arrivalTime.split(':');
                values.arrivalTime = dayjs().hour(parseInt(hours, 10)).minute(parseInt(minutes, 10));
            }
            
            if (type === 'animal' && values.startTime && values.endTime && typeof values.startTime === 'string') {
                const [startH, startM] = values.startTime.split(':');
                const [endH, endM] = values.endTime.split(':');
                values.timeRange = [
                    dayjs().hour(parseInt(startH, 10)).minute(parseInt(startM, 10)),
                    dayjs().hour(parseInt(endH, 10)).minute(parseInt(endM, 10))
                ];
            }
            return values;
        }
        return { severity: 'medium', gateStatus: 'open' }; // Default for new
    };

    const handleOk = () => {
        form
            .validateFields()
            .then((values) => {
                // Create a COPY of values for manipulation, do not mutate original values potentially used by Form
                const submissionData = { ...values, type, coordinates };

                // Format timeRange if exists (for Animal Crossing)
                if (values.timeRange && values.timeRange.length === 2 && values.timeRange[0] && values.timeRange[1]) {
                    // Safety check for format method to avoid crash if not moment object
                    const startRaw = values.timeRange[0];
                    const endRaw = values.timeRange[1];

                    submissionData.startTime = typeof startRaw.format === 'function' ? startRaw.format('HH:mm') : String(startRaw);
                    submissionData.endTime = typeof endRaw.format === 'function' ? endRaw.format('HH:mm') : String(endRaw);
                }

                if (values.arrivalTime && typeof values.arrivalTime.format === 'function') {
                    submissionData.arrivalTime = values.arrivalTime.format('HH:mm');
                }

                // IMPORTANT: Delete timeRange from submissionData, NOT values
                // Firebase cannot store Moment/Dayjs objects or arrays of them
                delete submissionData.timeRange;

                console.log("📝 SUBMITTING CLEAN DATA:", submissionData);

                form.resetFields();
                onSubmit(submissionData);
            })
            .catch((info) => {
                console.error('Validate Failed:', info);
                const errorMessages = info.errorFields.map(field => field.errors.join(', ')).join(' | ');
                alert(`Validation Failed: ${errorMessages}`);
                // Also log the current form values to see what's missing
                console.log('Current Form Values:', form.getFieldsValue());
            });
    };

    const getTitle = () => {
        const action = activeIncident ? 'Edit' : 'Report';
        switch (type) {
            case 'block': return `${action} Road Block`;
            case 'accident': return `${action} Accident`;
            case 'construction': return `${action} Construction`;
            case 'traffic': return `${action} Heavy Traffic`;
            case 'crossing': return activeIncident ? 'Edit Crossing Zone' : 'Add Crossing Zone';
            case 'animal': return `${action} Animal Road Crossing`;
            case 'danger_road': return activeIncident ? 'Edit Danger Road' : 'Add Danger Road';
            case 'danger_area': return `${action} Danger Area`;
            case 'railway_gate': return activeIncident ? 'Edit Railway Gate' : 'Add Railway Gate';
            default: return `${action} Incident`;
        }
    };

    return (
        <Modal
            open={visible}
            title={getTitle()}
            okText="Submit"
            cancelText="Cancel"
            onCancel={onClose}
            onOk={handleOk}
            destroyOnClose
        >
            <Form
                key={activeIncident ? `edit-${activeIncident.id}` : `new-${type}`} // Force re-render for clean state
                form={form}
                layout="vertical"
                name="incident_form"
                initialValues={getInitialValues()}
                preserve={false}
                onValuesChange={(changed, all) => console.log('Form Changed:', changed, 'Current:', all)}
            >
                {type === 'animal' ? (
                    <AnimalCrossingForm />
                ) : type === 'danger_area' ? (
                    <DangerAreaForm />
                ) : type === 'railway_gate' ? (
                    <RailwayGateForm />
                ) : type === 'block' ? (
                    <RoadBlockForm />
                ) : (
                    <StandardIncidentForm />
                )}
            </Form>
        </Modal>
    );
};

export default IncidentModal;
