import React from 'react';
import { Modal, Form } from 'antd';
import StandardIncidentForm from './forms/StandardIncidentForm';
import AnimalCrossingForm from './forms/AnimalCrossingForm';
import DangerAreaForm from './forms/DangerAreaForm';
import RoadBlockForm from './forms/RoadBlockForm';

const IncidentModal = ({ visible, onClose, onSubmit, coordinates, type, activeIncident }) => {
    const [form] = Form.useForm();

    // Populate form when activeIncident changes
    React.useEffect(() => {
        if (visible) {
            if (activeIncident) {
                form.setFieldsValue(activeIncident);
            } else {
                form.resetFields();
                form.setFieldsValue({ severity: 'medium' }); // Default for new
            }
        }
    }, [visible, activeIncident, form]);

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
                key={type || 'default-form'} // Force re-render when type changes to ensure clean state
                form={form}
                layout="vertical"
                name="incident_form"
                initialValues={{ severity: 'medium' }}
                preserve={false}
                onValuesChange={(changed, all) => console.log('Form Changed:', changed, 'Current:', all)}
            >
                {type === 'animal' ? (
                    <AnimalCrossingForm />
                ) : type === 'danger_area' ? (
                    <DangerAreaForm />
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
